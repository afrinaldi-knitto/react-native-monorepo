import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const HOSTNAME_PATTERN =
  /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

export const isValidHostname = value =>
  typeof value === 'string' &&
  value.length > 0 &&
  value.length <= 253 &&
  HOSTNAME_PATTERN.test(value);

export const resolveQrHost = async (host, options = {}) => {
  const {qrHost = null} = options;

  if (qrHost) {
    if (!isValidHostname(qrHost)) {
      throw new Error(`Hostname --qr-host tidak valid: ${qrHost}`);
    }
    return {qrHost, mode: 'custom'};
  }

  return {qrHost: host, mode: 'ip'};
};

const VIRTUAL_IFACE_PATTERN =
  /^(lo|utun|tun|tap|awdl|llw|bridge|docker|br-|veth|vmnet|vboxnet|virbr|tailscale|wg|zt|anpi)/i;

export const isPrivateLanIpv4 = ip => {
  if (typeof ip !== 'string' || !net.isIPv4(ip)) return false;
  if (ip.startsWith('192.168.')) return true;
  if (ip.startsWith('10.')) return true;
  const parts = ip.split('.').map(Number);
  return parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31;
};

const isLinkLocalIpv4 = ip => ip.startsWith('169.254.');

const scoreInterface = (name, address) => {
  let score = 0;
  if (isPrivateLanIpv4(address)) score += 100;
  if (isLinkLocalIpv4(address)) score -= 200;
  if (VIRTUAL_IFACE_PATTERN.test(name)) score -= 80;
  if (/^(en0|wlan0|wi-?fi|eth0)$/i.test(name)) score += 30;
  if (/^(en\d+|eth\d+|wlan\d+|ethernet)/i.test(name)) score += 15;
  return score;
};

export const detectLanInterfaces = () => {
  const nets = os.networkInterfaces();
  const candidates = [];

  for (const [name, list] of Object.entries(nets)) {
    if (!Array.isArray(list)) continue;
    for (const info of list) {
      const isV4 = info.family === 'IPv4' || info.family === 4;
      if (!isV4 || info.internal || !info.address) continue;
      if (isLinkLocalIpv4(info.address)) continue;
      candidates.push({
        name,
        address: info.address,
        isPrivate: isPrivateLanIpv4(info.address),
        isVirtual: VIRTUAL_IFACE_PATTERN.test(name),
        score: scoreInterface(name, info.address),
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return candidates;
};

export const sanitizeDownloadFilename = rawName => {
  const base = path.basename(String(rawName || 'app.apk'));
  const cleaned = base
    .replace(/[\r\n"\\]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned || cleaned === '.apk') return 'app.apk';
  return cleaned.toLowerCase().endsWith('.apk') ? cleaned : `${cleaned}.apk`;
};

export const safeTokenEquals = (provided, expected) => {
  const a = Buffer.from(String(provided), 'utf8');
  const b = Buffer.from(String(expected), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
};

const sendPlain = (res, statusCode, message, extraHeaders = {}) => {
  if (res.headersSent) return;
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'",
    ...extraHeaders,
  });
  res.end(message);
};

export const startApkServer = async options => {
  const {
    apkPath,
    downloadName,
    host,
    publicHost = null,
    port = 0,
    timeoutMs = 30 * 60 * 1000,
    onDownloadStart,
    onDownloadComplete,
    onDownloadAbort,
    onTimeout,
  } = options;

  if (!apkPath) {
    throw new Error('apkPath wajib diisi.');
  }
  if (!host || !net.isIPv4(host) || host === '0.0.0.0') {
    throw new Error(`host tidak valid (harus IPv4 spesifik, bukan 0.0.0.0): ${host}`);
  }
  if (publicHost && !isValidHostname(publicHost)) {
    throw new Error(`publicHost tidak valid: ${publicHost}`);
  }

  const resolvedApkPath = path.resolve(apkPath);
  const openFlags = fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0);
  const initialFh = await fs.promises.open(resolvedApkPath, openFlags);
  try {
    const initialStat = await initialFh.stat();
    if (!initialStat.isFile()) {
      throw new Error(`Target bukan file regular: ${resolvedApkPath}`);
    }
  } finally {
    await initialFh.close().catch(() => {});
  }

  const token = crypto.randomBytes(12).toString('base64url');
  const safeFilename = sanitizeDownloadFilename(
    downloadName || path.basename(resolvedApkPath),
  );
  const sockets = new Set();
  let downloadsCompleted = 0;
  let idleTimer = null;
  let closed = false;

  const resetIdleTimer = () => {
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    if (timeoutMs > 0 && !closed) {
      idleTimer = setTimeout(() => {
        stop().then(() => {
          onTimeout?.();
        });
      }, timeoutMs);
      idleTimer.unref?.();
    }
  };

  const server = http.createServer(async (req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      sendPlain(res, 405, 'Method Not Allowed', {Allow: 'GET, HEAD'});
      return;
    }

    let pathname;
    try {
      const parsed = new URL(req.url || '/', 'http://localhost');
      pathname = parsed.pathname;
    } catch {
      sendPlain(res, 400, 'Bad Request');
      return;
    }

    const prefix = '/d/';
    if (!pathname.startsWith(prefix)) {
      sendPlain(res, 404, 'Not Found');
      return;
    }

    const reqToken = pathname.slice(prefix.length);
    if (!reqToken || reqToken.includes('/') || !safeTokenEquals(reqToken, token)) {
      sendPlain(res, 404, 'Not Found');
      return;
    }

    let fh;
    let stat;
    try {
      fh = await fs.promises.open(resolvedApkPath, openFlags);
      stat = await fh.stat();
      if (!stat.isFile()) {
        await fh.close().catch(() => {});
        sendPlain(res, 404, 'APK file unavailable');
        return;
      }
    } catch {
      await fh?.close().catch(() => {});
      sendPlain(res, 404, 'APK file no longer exists');
      return;
    }

    const encodedFilename = encodeURIComponent(safeFilename);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Length': String(stat.size),
      'Content-Disposition': `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodedFilename}`,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'",
    });

    if (method === 'HEAD') {
      await fh.close().catch(() => {});
      res.end();
      return;
    }

    resetIdleTimer();
    const remoteAddress = req.socket?.remoteAddress || 'unknown';
    onDownloadStart?.({remoteAddress, sizeBytes: stat.size});

    const stream = fh.createReadStream({autoClose: true});
    let finished = false;

    res.on('finish', () => {
      finished = true;
      downloadsCompleted += 1;
      resetIdleTimer();
      onDownloadComplete?.({
        remoteAddress,
        sizeBytes: stat.size,
        count: downloadsCompleted,
      });
    });

    res.on('close', () => {
      if (!finished) {
        stream.destroy();
        onDownloadAbort?.({remoteAddress});
      }
    });

    stream.on('error', () => {
      if (!res.headersSent) {
        sendPlain(res, 500, 'Failed to read APK');
      } else {
        res.destroy();
      }
    });

    stream.pipe(res);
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

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  const url = `http://${host}:${actualPort}/d/${token}`;
  const qrUrl = `http://${publicHost || host}:${actualPort}/d/${token}`;

  const stop = async () => {
    if (closed) return;
    closed = true;
    if (idleTimer) {
      clearTimeout(idleTimer);
      idleTimer = null;
    }
    for (const socket of sockets) {
      socket.destroy();
    }
    sockets.clear();
    await new Promise(resolve => {
      server.close(() => resolve());
    });
  };

  resetIdleTimer();

  return {
    url,
    qrUrl,
    host,
    publicHost: publicHost || host,
    port: actualPort,
    token,
    downloadName: safeFilename,
    getDownloadsCompleted: () => downloadsCompleted,
    stop,
  };
};
