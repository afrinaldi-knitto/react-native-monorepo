import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {isValidHostname, safeTokenEquals} from './apk-server.mjs';
import {renderLanDropHtml} from './lan-drop-ui.mjs';
import {renderQrToSvg} from './qrcode.mjs';

const SESSION_PREFIX = 'lan-drop-';
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

export const sweepStaleSessionDirs = (
  tmpRoot = os.tmpdir(),
  maxAgeMs = 24 * 60 * 60 * 1000,
) => {
  let removed = 0;
  let entries;
  try {
    entries = fs.readdirSync(tmpRoot);
  } catch {
    return 0;
  }

  const cutoff = Date.now() - maxAgeMs;
  for (const name of entries) {
    if (!name.startsWith(SESSION_PREFIX)) continue;
    const fullPath = path.join(tmpRoot, name);
    try {
      const stat = fs.lstatSync(fullPath);
      if (stat.isSymbolicLink() || !stat.isDirectory()) continue;
      if (stat.mtimeMs < cutoff) {
        fs.rmSync(fullPath, {recursive: true, force: true});
        removed += 1;
      }
    } catch {
      // Ignore dirs we cannot inspect or remove
    }
  }
  return removed;
};

export const sanitizeDisplayFileName = rawName => {
  let decoded = String(rawName || '');
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep original if percent-encoding is malformed
  }
  const base = decoded
    .replace(/\\/g, '/')
    .split('/')
    .pop()
    ?.replace(/[\x00-\x1f\x7f-\x9f"\u202a-\u202e\u2066-\u2069]/g, '')
    .trim();

  if (!base || base === '.' || base === '..') {
    return 'file.bin';
  }
  if (base.length <= 180) {
    return base;
  }
  const ext = path.extname(base).slice(0, 20);
  const stem = base.slice(0, 180 - ext.length);
  return `${stem}${ext}`;
};

const toAsciiFilename = name => {
  const cleaned = String(name || 'file.bin')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'file.bin';
};

const sendJson = (res, statusCode, payload, extraHeaders = {}) => {
  if (res.headersSent || res.destroyed) return;
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': String(Buffer.byteLength(body)),
    'Content-Security-Policy': "default-src 'none'",
    ...SECURITY_HEADERS,
    ...extraHeaders,
  });
  res.end(body);
};

const sendPlain = (res, statusCode, message, extraHeaders = {}) => {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'",
    ...SECURITY_HEADERS,
    ...extraHeaders,
  });
  res.end(message);
};

const readBodyLimited = (req, maxBytes) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    const fail = err => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    req.on('data', chunk => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBytes) {
        const err = new Error('PAYLOAD_TOO_LARGE');
        err.code = 'PAYLOAD_TOO_LARGE';
        req.pause();
        fail(err);
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });

    req.on('close', () => {
      if (!req.complete) {
        fail(new Error('REQUEST_ABORTED'));
      }
    });
    req.on('error', err => fail(err));
  });

export const startLanDropServer = async options => {
  const {
    host,
    publicHost = null,
    port = 0,
    timeoutMs = 30 * 60 * 1000,
    maxFileBytes = 500 * 1024 * 1024,
    maxTotalBytes = 2 * 1024 * 1024 * 1024,
    maxFiles = 200,
    maxNotes = 200,
    maxNoteBytes = 64 * 1024,
    maxConcurrentUploads = 4,
    maxConcurrentDownloads = 8,
    maxSseClients = 16,
    tmpRoot = os.tmpdir(),
    onEvent,
    onTimeout,
    onSessionEnd,
  } = options;

  if (!host || !net.isIPv4(host) || host === '0.0.0.0') {
    throw new Error(`Host tidak valid (harus IPv4 spesifik, bukan 0.0.0.0): ${host}`);
  }
  if (publicHost && !isValidHostname(publicHost)) {
    throw new Error(`publicHost tidak valid: ${publicHost}`);
  }

  const sessionDir = fs.mkdtempSync(path.join(tmpRoot, SESSION_PREFIX));
  try {
    fs.chmodSync(sessionDir, 0o700);
  } catch {
    // Ignore on filesystems without POSIX chmod support
  }

  const token = crypto.randomBytes(12).toString('base64url');
  const basePath = `/s/${token}`;

  const files = new Map();
  const notes = new Map();
  const sseClients = new Set();
  const sockets = new Set();
  const activeStreams = new Set();

  let usedBytes = 0;
  let inFlightBytes = 0;
  let activeUploads = 0;
  let activeDownloads = 0;
  let pendingNotes = 0;
  let closed = false;
  let cleanedUp = false;
  let idleTimer = null;
  let sseKeepAliveTimer = null;
  let activeQrUrl = '';
  let activeQrSvg = '';
  const allowedOrigins = new Set();

  const limits = {
    maxFileBytes,
    maxTotalBytes,
    maxFiles,
    maxNotes,
    maxNoteBytes,
  };

  const cleanupSync = () => {
    if (cleanedUp) return;
    try {
      fs.rmSync(sessionDir, {recursive: true, force: true});
      if (!fs.existsSync(sessionDir)) {
        cleanedUp = true;
      }
    } catch {
      // Best-effort cleanup; keep cleanedUp false so stop()/exit can retry
    }
  };

  const broadcast = (eventName, payload = {}) => {
    const frame = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const client of sseClients) {
      if (client.writableEnded || client.destroyed) {
        sseClients.delete(client);
        continue;
      }
      client.write(frame);
    }
  };

  const getPublicState = () => ({
    files: Array.from(files.values())
      .map(({diskPath: _diskPath, ...pub}) => pub)
      .sort((a, b) => b.uploadedAt - a.uploadedAt),
    notes: Array.from(notes.values()).sort((a, b) => b.createdAt - a.createdAt),
    usedBytes,
    limits,
  });

  const resetIdleTimer = () => {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    if (timeoutMs > 0 && !closed) {
      idleTimer = setTimeout(() => {
        if (activeUploads > 0 || activeDownloads > 0) {
          resetIdleTimer();
          return;
        }
        stop('timeout').then(() => {
          onTimeout?.();
        });
      }, timeoutMs);
      idleTimer.unref?.();
    }
  };

  const isValidMutatingRequest = req => {
    if (req.headers['x-requested-with'] !== 'lan-drop') {
      return false;
    }
    const origin = req.headers.origin;
    if (origin && !allowedOrigins.has(origin)) {
      return false;
    }
    return true;
  };

  const handleUpload = async (req, res) => {
    if (!isValidMutatingRequest(req)) {
      sendJson(res, 403, {error: 'Header atau origin request tidak valid'});
      return;
    }
    if (activeUploads >= maxConcurrentUploads) {
      sendJson(res, 503, {error: 'Terlalu banyak upload bersamaan, coba sebentar lagi'});
      return;
    }
    if (files.size >= maxFiles) {
      sendJson(res, 409, {error: `Batas maksimum ${maxFiles} file per sesi tercapai`});
      return;
    }

    const declaredLen = Number(req.headers['content-length']);
    if (Number.isFinite(declaredLen) && declaredLen >= 0) {
      if (declaredLen > maxFileBytes) {
        sendJson(res, 413, {error: 'Ukuran file melebihi batas maksimum per file'});
        return;
      }
      if (usedBytes + inFlightBytes + declaredLen > maxTotalBytes) {
        sendJson(res, 413, {error: 'Kuota total penyimpanan sesi tidak mencukupi'});
        return;
      }
    }

    const displayName = sanitizeDisplayFileName(req.headers['x-file-name']);
    const id = crypto.randomUUID();
    const diskPath = path.join(sessionDir, id);
    const remoteAddress = req.socket?.remoteAddress || 'unknown';

    activeUploads += 1;
    resetIdleTimer();

    const writeStream = fs.createWriteStream(diskPath, {mode: 0o600});
    activeStreams.add(writeStream);
    writeStream.once('close', () => activeStreams.delete(writeStream));
    let writtenBytes = 0;
    let settled = false;

    const releaseInFlight = () => {
      if (writtenBytes > 0) {
        inFlightBytes = Math.max(0, inFlightBytes - writtenBytes);
      }
    };

    const unlinkPartial = () => {
      fs.promises.unlink(diskPath).catch(() => {});
    };

    await new Promise(resolve => {
      const finishFailure = (statusCode, errorMsg) => {
        if (settled) return;
        settled = true;
        activeUploads = Math.max(0, activeUploads - 1);
        releaseInFlight();
        req.pause();
        if (writeStream.closed) {
          unlinkPartial();
        } else {
          writeStream.once('close', unlinkPartial);
          writeStream.destroy();
        }
        if (statusCode) {
          sendJson(res, statusCode, {error: errorMsg});
        }
        resolve();
      };

      req.on('data', chunk => {
        if (settled || closed) return;
        const nextWritten = writtenBytes + chunk.length;
        if (nextWritten > maxFileBytes) {
          finishFailure(413, 'Ukuran file melebihi batas maksimum per file');
          return;
        }
        if (usedBytes + inFlightBytes + chunk.length > maxTotalBytes) {
          finishFailure(413, 'Kuota total penyimpanan sesi tercapai');
          return;
        }
        writtenBytes = nextWritten;
        inFlightBytes += chunk.length;

        if (!writeStream.write(chunk)) {
          req.pause();
          writeStream.once('drain', () => {
            if (!settled) req.resume();
          });
        }
      });

      req.on('close', () => {
        if (!req.complete) {
          finishFailure(null, null);
        }
      });

      req.on('error', () => {
        finishFailure(400, 'Upload terputus');
      });

      writeStream.on('error', () => {
        finishFailure(500, 'Gagal menyimpan file sementara');
      });

      req.on('end', () => {
        if (settled || closed) return;
        if (req.complete === false) {
          finishFailure(null, null);
          return;
        }
        writeStream.end();
      });

      writeStream.on('finish', () => {
        if (settled) return;
        if (closed) {
          finishFailure(503, 'Sesi sudah berakhir');
          return;
        }
        settled = true;
        activeUploads = Math.max(0, activeUploads - 1);
        releaseInFlight();

        const entry = {
          id,
          name: displayName,
          sizeBytes: writtenBytes,
          uploadedAt: Date.now(),
          diskPath,
        };
        files.set(id, entry);
        usedBytes += writtenBytes;
        resetIdleTimer();

        const {diskPath: _dp, ...publicEntry} = entry;
        broadcast('file-added', publicEntry);
        onEvent?.({
          type: 'file-added',
          file: publicEntry,
          remoteAddress,
        });
        sendJson(res, 201, {file: publicEntry});
        resolve();
      });
    });
  };

  const handleDownloadFile = async (req, res, fileId, method) => {
    if (!UUID_PATTERN.test(fileId)) {
      sendPlain(res, 404, 'Not Found');
      return;
    }
    const entry = files.get(fileId);
    if (!entry) {
      sendPlain(res, 404, 'File tidak ditemukan');
      return;
    }
    if (activeDownloads >= maxConcurrentDownloads) {
      sendPlain(res, 503, 'Terlalu banyak unduhan bersamaan');
      return;
    }

    // Reserve download slot synchronously before awaiting open/stat to avoid TOCTOU
    activeDownloads += 1;
    let decremented = false;
    const doneDownload = () => {
      if (decremented) return;
      decremented = true;
      activeDownloads = Math.max(0, activeDownloads - 1);
      resetIdleTimer();
    };

    const openFlags = fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0);
    let fh;
    let stat;
    try {
      fh = await fs.promises.open(entry.diskPath, openFlags);
      stat = await fh.stat();
      if (!stat.isFile()) {
        await fh.close().catch(() => {});
        doneDownload();
        sendPlain(res, 404, 'File tidak tersedia');
        return;
      }
    } catch {
      await fh?.close().catch(() => {});
      doneDownload();
      sendPlain(res, 404, 'File tidak tersedia');
      return;
    }

    const asciiName = toAsciiFilename(entry.name);
    const encodedName = encodeURIComponent(entry.name);
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(stat.size),
      'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
      'Content-Security-Policy': "default-src 'none'",
      ...SECURITY_HEADERS,
    });

    if (method === 'HEAD') {
      await fh.close().catch(() => {});
      doneDownload();
      res.end();
      return;
    }

    resetIdleTimer();
    const remoteAddress = req.socket?.remoteAddress || 'unknown';

    let finished = false;
    const stream = fh.createReadStream({autoClose: true});
    activeStreams.add(stream);
    stream.once('close', () => activeStreams.delete(stream));

    res.on('finish', () => {
      finished = true;
      doneDownload();
      onEvent?.({
        type: 'file-downloaded',
        file: {id: entry.id, name: entry.name, sizeBytes: entry.sizeBytes},
        remoteAddress,
      });
    });

    res.on('close', () => {
      if (!finished) {
        stream.destroy();
        doneDownload();
      }
    });

    stream.on('error', () => {
      doneDownload();
      if (!res.headersSent) {
        sendPlain(res, 500, 'Gagal membaca file');
      } else {
        res.destroy();
      }
    });

    stream.pipe(res);
  };

  const handleDeleteFile = async (req, res, fileId) => {
    if (!isValidMutatingRequest(req)) {
      sendJson(res, 403, {error: 'Header atau origin request tidak valid'});
      return;
    }
    if (!UUID_PATTERN.test(fileId)) {
      sendJson(res, 404, {error: 'File tidak ditemukan'});
      return;
    }
    const entry = files.get(fileId);
    if (!entry) {
      sendJson(res, 404, {error: 'File tidak ditemukan'});
      return;
    }

    files.delete(fileId);
    usedBytes = Math.max(0, usedBytes - entry.sizeBytes);
    await fs.promises.unlink(entry.diskPath).catch(() => {});
    resetIdleTimer();
    broadcast('file-deleted', {id: fileId});
    onEvent?.({
      type: 'file-deleted',
      file: {id: entry.id, name: entry.name},
      remoteAddress: req.socket?.remoteAddress || 'unknown',
    });
    sendJson(res, 200, {ok: true});
  };

  const handleAddNote = async (req, res) => {
    if (!isValidMutatingRequest(req)) {
      sendJson(res, 403, {error: 'Header atau origin request tidak valid'});
      return;
    }
    if (notes.size + pendingNotes >= maxNotes) {
      sendJson(res, 409, {error: `Batas maksimum ${maxNotes} catatan per sesi tercapai`});
      return;
    }

    pendingNotes += 1;
    try {
      let raw;
      try {
        raw = await readBodyLimited(req, maxNoteBytes);
      } catch (err) {
        if (err.code === 'PAYLOAD_TOO_LARGE') {
          sendJson(res, 413, {error: 'Ukuran teks terlalu besar (maks 64 KB)'});
          return;
        }
        sendJson(res, 400, {error: 'Request tidak valid'});
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(raw.toString('utf8'));
      } catch {
        sendJson(res, 400, {error: 'JSON tidak valid'});
        return;
      }

      const text = typeof parsed?.text === 'string' ? parsed.text.trim() : '';
      if (!text) {
        sendJson(res, 400, {error: 'Teks tidak boleh kosong'});
        return;
      }

      const note = {
        id: crypto.randomUUID(),
        text,
        createdAt: Date.now(),
      };
      notes.set(note.id, note);
      resetIdleTimer();
      broadcast('note-added', note);
      onEvent?.({
        type: 'note-added',
        note,
        remoteAddress: req.socket?.remoteAddress || 'unknown',
      });
      sendJson(res, 201, {note});
    } finally {
      pendingNotes = Math.max(0, pendingNotes - 1);
    }
  };

  const handleDeleteNote = (req, res, noteId) => {
    if (!isValidMutatingRequest(req)) {
      sendJson(res, 403, {error: 'Header atau origin request tidak valid'});
      return;
    }
    if (!UUID_PATTERN.test(noteId) || !notes.has(noteId)) {
      sendJson(res, 404, {error: 'Catatan tidak ditemukan'});
      return;
    }
    notes.delete(noteId);
    resetIdleTimer();
    broadcast('note-deleted', {id: noteId});
    onEvent?.({
      type: 'note-deleted',
      id: noteId,
      remoteAddress: req.socket?.remoteAddress || 'unknown',
    });
    sendJson(res, 200, {ok: true});
  };

  const handleSse = (req, res) => {
    if (sseClients.size >= maxSseClients) {
      sendPlain(res, 503, 'Terlalu banyak koneksi aktif');
      return;
    }
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      Connection: 'keep-alive',
      ...SECURITY_HEADERS,
    });
    res.write(': connected\n\n');
    sseClients.add(res);

    req.on('close', () => {
      sseClients.delete(res);
    });
  };

  const handleRequest = async (req, res) => {
    if (closed) {
      sendPlain(res, 503, 'Session Ended');
      return;
    }

    const method = (req.method || 'GET').toUpperCase();
    let pathname;
    try {
      pathname = new URL(req.url || '/', 'http://localhost').pathname;
    } catch {
      sendPlain(res, 400, 'Bad Request');
      return;
    }

    if (!pathname.startsWith('/s/')) {
      sendPlain(res, 404, 'Not Found');
      return;
    }

    const rest = pathname.slice('/s/'.length);
    const slashIdx = rest.indexOf('/');
    const reqToken = slashIdx === -1 ? rest : rest.slice(0, slashIdx);
    const subPath = slashIdx === -1 ? '' : rest.slice(slashIdx);

    if (!reqToken || !safeTokenEquals(reqToken, token)) {
      sendPlain(res, 404, 'Not Found');
      return;
    }

    // HTML entry page
    if (subPath === '' || subPath === '/') {
      if (method !== 'GET' && method !== 'HEAD') {
        sendPlain(res, 405, 'Method Not Allowed', {Allow: 'GET, HEAD'});
        return;
      }
      resetIdleTimer();
      const nonce = crypto.randomBytes(16).toString('base64');
      const html = renderLanDropHtml({
        nonce,
        basePath,
        limits,
        qrSvg: activeQrSvg,
        qrUrl: activeQrUrl,
      });
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': String(Buffer.byteLength(html)),
        'Content-Security-Policy':
          `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'`,
        ...SECURITY_HEADERS,
      });
      res.end(method === 'HEAD' ? undefined : html);
      return;
    }

    if (subPath === '/api/state') {
      if (method !== 'GET') {
        sendPlain(res, 405, 'Method Not Allowed', {Allow: 'GET'});
        return;
      }
      sendJson(res, 200, getPublicState());
      return;
    }

    if (subPath === '/api/events') {
      if (method !== 'GET') {
        sendPlain(res, 405, 'Method Not Allowed', {Allow: 'GET'});
        return;
      }
      handleSse(req, res);
      return;
    }

    if (subPath === '/api/upload') {
      if (method !== 'POST') {
        sendPlain(res, 405, 'Method Not Allowed', {Allow: 'POST'});
        return;
      }
      await handleUpload(req, res);
      return;
    }

    if (subPath.startsWith('/api/files/')) {
      const fileId = subPath.slice('/api/files/'.length);
      if (fileId.includes('/')) {
        sendPlain(res, 404, 'Not Found');
        return;
      }
      if (method === 'GET' || method === 'HEAD') {
        await handleDownloadFile(req, res, fileId, method);
        return;
      }
      if (method === 'DELETE') {
        await handleDeleteFile(req, res, fileId);
        return;
      }
      sendPlain(res, 405, 'Method Not Allowed', {Allow: 'GET, HEAD, DELETE'});
      return;
    }

    if (subPath === '/api/notes') {
      if (method !== 'POST') {
        sendPlain(res, 405, 'Method Not Allowed', {Allow: 'POST'});
        return;
      }
      await handleAddNote(req, res);
      return;
    }

    if (subPath.startsWith('/api/notes/')) {
      const noteId = subPath.slice('/api/notes/'.length);
      if (noteId.includes('/')) {
        sendPlain(res, 404, 'Not Found');
        return;
      }
      if (method !== 'DELETE') {
        sendPlain(res, 405, 'Method Not Allowed', {Allow: 'DELETE'});
        return;
      }
      handleDeleteNote(req, res, noteId);
      return;
    }

    if (subPath === '/api/session/end') {
      if (method !== 'POST') {
        sendPlain(res, 405, 'Method Not Allowed', {Allow: 'POST'});
        return;
      }
      if (!isValidMutatingRequest(req)) {
        sendJson(res, 403, {error: 'Header atau origin request tidak valid'});
        return;
      }
      sendJson(res, 200, {ok: true});
      setImmediate(() => {
        stop('web').then(() => {
          onSessionEnd?.('web');
        });
      });
      return;
    }

    sendPlain(res, 404, 'Not Found');
  };

  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch(() => {
      if (!res.headersSent) {
        sendPlain(res, 500, 'Internal Server Error');
      } else if (!res.destroyed) {
        res.destroy();
      }
    });
  });

  server.maxConnections = 64;
  server.headersTimeout = 15_000;
  server.requestTimeout = 0;

  server.on('connection', socket => {
    sockets.add(socket);
    socket.on('close', () => {
      sockets.delete(socket);
    });
  });

  try {
    await new Promise((resolve, reject) => {
      const onError = err => {
        server.off('listening', onListening);
        reject(err);
      };
      const onListening = () => {
        server.off('error', onError);
        resolve();
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(port, host);
    });
  } catch (err) {
    cleanupSync();
    throw err;
  }

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  const ipOrigin = `http://${host}:${actualPort}`;
  allowedOrigins.add(ipOrigin);
  if (publicHost && publicHost !== host) {
    allowedOrigins.add(`http://${publicHost}:${actualPort}`);
  }
  const url = `${ipOrigin}${basePath}`;
  const qrUrl = `http://${publicHost || host}:${actualPort}${basePath}`;
  activeQrUrl = qrUrl;
  activeQrSvg = renderQrToSvg(qrUrl, {ecLevel: 'L', quietZone: 4});

  sseKeepAliveTimer = setInterval(() => {
    for (const client of sseClients) {
      if (client.writableEnded || client.destroyed) {
        sseClients.delete(client);
      } else {
        client.write(': ping\n\n');
      }
    }
  }, 20_000);
  sseKeepAliveTimer.unref?.();

  const stop = async (reason = 'manual') => {
    if (closed) return;
    closed = true;

    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    if (sseKeepAliveTimer) {
      clearInterval(sseKeepAliveTimer);
      sseKeepAliveTimer = null;
    }

    broadcast('session-ended', {reason});
    for (const client of sseClients) {
      try {
        client.end();
      } catch {
        // Ignore already-closed SSE response
      }
    }
    sseClients.clear();

    for (const stream of activeStreams) {
      try {
        stream.destroy();
      } catch {
        // Ignore already-destroyed stream
      }
    }
    activeStreams.clear();

    for (const socket of sockets) {
      socket.destroy();
    }
    sockets.clear();

    await new Promise(resolve => {
      server.close(() => resolve());
    });

    files.clear();
    notes.clear();
    usedBytes = 0;
    cleanupSync();
  };

  resetIdleTimer();

  return {
    url,
    qrUrl,
    host,
    publicHost: publicHost || host,
    port: actualPort,
    token,
    sessionDir,
    limits,
    getStats: () => ({
      fileCount: files.size,
      noteCount: notes.size,
      usedBytes,
      sseClients: sseClients.size,
    }),
    cleanupSync,
    stop,
  };
};
