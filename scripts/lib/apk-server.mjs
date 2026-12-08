import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import http from 'node:http';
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
  const {qrHost = null, rawIp = false, timeoutMs = 1500, lookup = dns.lookup} = options;

  if (qrHost) {
    if (!isValidHostname(qrHost)) {
      throw new Error(`Hostname --qr-host tidak valid: ${qrHost}`);
    }
    return {qrHost, mode: 'custom'};
  }

  if (rawIp || !isPrivateLanIpv4(host)) {
    return {qrHost: host, mode: 'ip'};
  }

  const nipHost = `${host.replace(/\./g, '-')}.nip.io`;
  let timer = null;
  try {
    const resolved = await Promise.race([
      lookup(nipHost, {family: 4}),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('DNS_TIMEOUT')), timeoutMs);
        timer.unref?.();
      }),
    ]);
    if (resolved?.address === host) {
      return {qrHost: nipHost, mode: 'nip.io'};
    }
  } catch {
    // Offline or DNS rebinding protection active — fall back cleanly to raw IP
  } finally {
    if (timer) clearTimeout(timer);
  }

  return {qrHost: host, mode: 'ip'};
};

const VIRTUAL_IFACE_PATTERN =
  /^(lo|utun|tun|tap|awdl|llw|bridge|docker|br-|veth|vmnet|vboxnet|virbr|tailscale|wg|zt|anpi)/i;

export const isPrivateLanIpv4 = ip => {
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
  if (!host) {
    throw new Error('host wajib diisi.');
  }
  if (publicHost && !isValidHostname(publicHost)) {
    throw new Error(`publicHost tidak valid: ${publicHost}`);
  }

  const resolvedApkPath = path.resolve(apkPath);
  const initialStat = await fs.promises.stat(resolvedApkPath);
  if (!initialStat.isFile()) {
    throw new Error(`Target bukan file regular: ${resolvedApkPath}`);
  }

  const token = crypto.randomBytes(16).toString('base64url');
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

    let stat;
    try {
      stat = await fs.promises.stat(resolvedApkPath);
      if (!stat.isFile()) {
        sendPlain(res, 404, 'APK file unavailable');
        return;
      }
    } catch {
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
      res.end();
      return;
    }

    resetIdleTimer();
    const remoteAddress = req.socket?.remoteAddress || 'unknown';
    onDownloadStart?.({remoteAddress, sizeBytes: stat.size});

    const stream = fs.createReadStream(resolvedApkPath);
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
