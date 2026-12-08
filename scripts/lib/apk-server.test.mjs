import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  resolveQrHost,
  sanitizeDownloadFilename,
  startApkServer,
} from './apk-server.mjs';

test('sanitizeDownloadFilename strips unsafe characters and path traversal', () => {
  assert.equal(
    sanitizeDownloadFilename('../../evil\r\n"name.apk'),
    'evilname.apk',
  );
  assert.equal(sanitizeDownloadFilename('@knitto/app - v1.0'), 'app-v1.0.apk');
  assert.equal(sanitizeDownloadFilename(''), 'app.apk');
});

test('resolveQrHost resolves verified nip.io domain and falls back cleanly', async () => {
  const matched = await resolveQrHost('192.168.22.42', {
    lookup: async host => {
      assert.equal(host, '192-168-22-42.nip.io');
      return {address: '192.168.22.42', family: 4};
    },
  });
  assert.deepEqual(matched, {qrHost: '192-168-22-42.nip.io', mode: 'nip.io'});

  const mismatched = await resolveQrHost('192.168.22.42', {
    lookup: async () => ({address: '10.0.0.1', family: 4}),
  });
  assert.deepEqual(mismatched, {qrHost: '192.168.22.42', mode: 'ip'});

  const offline = await resolveQrHost('192.168.22.42', {
    lookup: async () => {
      throw new Error('ENOTFOUND');
    },
  });
  assert.deepEqual(offline, {qrHost: '192.168.22.42', mode: 'ip'});

  const raw = await resolveQrHost('192.168.22.42', {rawIp: true});
  assert.deepEqual(raw, {qrHost: '192.168.22.42', mode: 'ip'});

  const custom = await resolveQrHost('192.168.22.42', {qrHost: 'drop.lan.local'});
  assert.deepEqual(custom, {qrHost: 'drop.lan.local', mode: 'custom'});

  await assert.rejects(
    () => resolveQrHost('192.168.22.42', {qrHost: 'bad host/evil'}),
    /tidak valid/i,
  );
});

test('startApkServer streams APK on valid token and rejects invalid paths/methods', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'apk-server-test-'));
  const apkPath = path.join(tmpDir, 'sample.apk');
  const payload = Buffer.from('PK\x03\x04dummy-apk-payload-bytes-1234567890');
  fs.writeFileSync(apkPath, payload);

  let completedEvents = 0;
  let resolveDownload;
  const downloadDone = new Promise(resolve => {
    resolveDownload = resolve;
  });
  const server = await startApkServer({
    apkPath,
    downloadName: 'quality-check-v0.1.0.apk',
    host: '127.0.0.1',
    port: 0,
    timeoutMs: 0,
    onDownloadComplete: () => {
      completedEvents += 1;
      resolveDownload();
    },
  });

  try {
    // Valid GET download
    const res = await fetch(server.url);
    assert.equal(res.status, 200);
    assert.equal(
      res.headers.get('content-type'),
      'application/vnd.android.package-archive',
    );
    assert.equal(res.headers.get('content-length'), String(payload.length));
    assert.match(
      res.headers.get('content-disposition') ?? '',
      /attachment; filename="quality-check-v0\.1\.0\.apk"/,
    );
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const body = Buffer.from(await res.arrayBuffer());
    assert.deepEqual(body, payload);
    await downloadDone;
    assert.equal(server.getDownloadsCompleted(), 1);
    assert.equal(completedEvents, 1);

    // Valid HEAD request
    const headRes = await fetch(server.url, {method: 'HEAD'});
    assert.equal(headRes.status, 200);
    assert.equal(headRes.headers.get('content-length'), String(payload.length));
    assert.equal((await headRes.arrayBuffer()).byteLength, 0);

    // Wrong token -> 404
    const badToken = await fetch(`http://127.0.0.1:${server.port}/d/wrongtoken`);
    assert.equal(badToken.status, 404);

    // Path traversal / root -> 404
    const rootRes = await fetch(`http://127.0.0.1:${server.port}/`);
    assert.equal(rootRes.status, 404);
    const travRes = await fetch(
      `http://127.0.0.1:${server.port}/d/${server.token}/../sample.apk`,
    );
    assert.equal(travRes.status, 404);

    // Disallowed method -> 405
    const postRes = await fetch(server.url, {method: 'POST'});
    assert.equal(postRes.status, 405);
    assert.equal(postRes.headers.get('allow'), 'GET, HEAD');

    // Deleted APK while server is running -> 404 cleanly without crashing
    fs.unlinkSync(apkPath);
    const missingRes = await fetch(server.url);
    assert.equal(missingRes.status, 404);
  } finally {
    await server.stop();
    fs.rmSync(tmpDir, {recursive: true, force: true});
  }
});
