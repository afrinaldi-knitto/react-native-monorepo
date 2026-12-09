import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  sanitizeDisplayFileName,
  startLanDropServer,
  sweepStaleSessionDirs,
} from './lan-drop-server.mjs';

test('sanitizeDisplayFileName strips paths, C0/C1 control chars, and BiDi overrides safely', () => {
  assert.equal(sanitizeDisplayFileName('../../evil\r\n"doc.pdf'), 'evildoc.pdf');
  assert.equal(sanitizeDisplayFileName('file\u009b\u202egpj.exe'), 'filegpj.exe');
  assert.equal(sanitizeDisplayFileName(encodeURIComponent('Laporan Kain 01.jpg')), 'Laporan Kain 01.jpg');
  assert.equal(sanitizeDisplayFileName(''), 'file.bin');
  assert.equal(sanitizeDisplayFileName('..'), 'file.bin');
});

test('sweepStaleSessionDirs removes stale dirs only and ignores symlinks & fresh dirs', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lan-drop-sweep-test-'));
  try {
    const staleDir = path.join(tmpRoot, 'lan-drop-old');
    fs.mkdirSync(staleDir);
    const oldDate = new Date(Date.now() - 48 * 60 * 60 * 1000);
    fs.utimesSync(staleDir, oldDate, oldDate);

    const freshDir = path.join(tmpRoot, 'lan-drop-fresh');
    fs.mkdirSync(freshDir);

    const unrelatedDir = path.join(tmpRoot, 'other-dir');
    fs.mkdirSync(unrelatedDir);
    fs.utimesSync(unrelatedDir, oldDate, oldDate);

    const targetDir = path.join(tmpRoot, 'keep-target');
    fs.mkdirSync(targetDir);
    const symlinkPath = path.join(tmpRoot, 'lan-drop-symlink');
    fs.symlinkSync(targetDir, symlinkPath);

    const removed = sweepStaleSessionDirs(tmpRoot, 24 * 60 * 60 * 1000);
    assert.equal(removed, 1);
    assert.equal(fs.existsSync(staleDir), false);
    assert.equal(fs.existsSync(freshDir), true);
    assert.equal(fs.existsSync(unrelatedDir), true);
    assert.equal(fs.existsSync(targetDir), true);
  } finally {
    fs.rmSync(tmpRoot, {recursive: true, force: true});
  }
});

test('startLanDropServer supports 2-way upload/download/notes/SSE and removes temp dir on stop', async () => {
  const server = await startLanDropServer({
    host: '127.0.0.1',
    publicHost: '127-0-0-1.nip.io',
    port: 0,
    timeoutMs: 0,
    maxFileBytes: 1024,
    maxTotalBytes: 1500,
    maxNoteBytes: 128,
  });

  const base = server.url;
  assert.equal(server.qrUrl, `http://127-0-0-1.nip.io:${server.port}/s/${server.token}`);
  const reqHeaders = {'X-Requested-With': 'lan-drop'};
  const sessionDir = server.sessionDir;

  try {
    assert.equal(fs.existsSync(sessionDir), true);

    // 1. HTML entry page with strict CSP nonce & zero innerHTML
    const pageRes = await fetch(base);
    assert.equal(pageRes.status, 200);
    assert.match(pageRes.headers.get('content-type') ?? '', /text\/html/);
    assert.match(pageRes.headers.get('content-security-policy') ?? '', /script-src 'nonce-/);
    assert.equal(pageRes.headers.get('x-content-type-options'), 'nosniff');
    const html = await pageRes.text();
    assert.ok(html.includes('LAN Drop'));

    // 2. Wrong token -> 404
    const badRes = await fetch(`http://127.0.0.1:${server.port}/s/invalid-token`);
    assert.equal(badRes.status, 404);

    // 3. Mutating without X-Requested-With or wrong Origin -> 403; publicHost Origin -> allowed
    const noHeaderUpload = await fetch(`${base}/api/upload`, {
      method: 'POST',
      body: Buffer.from('abc'),
    });
    assert.equal(noHeaderUpload.status, 403);

    const badOriginNote = await fetch(`${base}/api/notes`, {
      method: 'POST',
      headers: {
        ...reqHeaders,
        Origin: 'http://evil.local',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({text: 'hi'}),
    });
    assert.equal(badOriginNote.status, 403);

    const domainOriginNote = await fetch(`${base}/api/notes`, {
      method: 'POST',
      headers: {
        ...reqHeaders,
        Origin: `http://127-0-0-1.nip.io:${server.port}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({text: 'from domain QR'}),
    });
    assert.equal(domainOriginNote.status, 201);
    const {note: domainNote} = await domainOriginNote.json();
    await fetch(`${base}/api/notes/${domainNote.id}`, {
      method: 'DELETE',
      headers: reqHeaders,
    });

    // 4. Upload file streaming & verify stored under UUID name
    const payload = Buffer.from('hello from android photo bytes 12345');
    const uploadRes = await fetch(`${base}/api/upload`, {
      method: 'POST',
      headers: {
        ...reqHeaders,
        'X-File-Name': encodeURIComponent('../foto gudang.jpg'),
        'Content-Type': 'application/octet-stream',
      },
      body: payload,
    });
    assert.equal(uploadRes.status, 201);
    const {file} = await uploadRes.json();
    assert.equal(file.name, 'foto gudang.jpg');
    assert.equal(file.sizeBytes, payload.length);

    // 5. Download file (GET & HEAD) with safe headers
    const headRes = await fetch(`${base}/api/files/${file.id}`, {method: 'HEAD'});
    assert.equal(headRes.status, 200);
    assert.equal(headRes.headers.get('content-length'), String(payload.length));

    const dlRes = await fetch(`${base}/api/files/${file.id}`);
    assert.equal(dlRes.status, 200);
    assert.equal(dlRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(dlRes.headers.get('content-security-policy'), "default-src 'none'");
    assert.match(dlRes.headers.get('content-disposition') ?? '', /^attachment; filename="foto-gudang\.jpg"/);
    assert.deepEqual(Buffer.from(await dlRes.arrayBuffer()), payload);

    // 6. Enforce per-file limit (413) & clean up partial file
    const bigRes = await fetch(`${base}/api/upload`, {
      method: 'POST',
      headers: {...reqHeaders, 'X-File-Name': 'too-big.bin'},
      body: Buffer.alloc(1200, 7),
    });
    assert.equal(bigRes.status, 413);
    assert.equal(fs.readdirSync(sessionDir).length, 1);

    // 7. Enforce total quota (413)
    const okSecond = await fetch(`${base}/api/upload`, {
      method: 'POST',
      headers: {...reqHeaders, 'X-File-Name': 'second.bin'},
      body: Buffer.alloc(900, 1),
    });
    assert.equal(okSecond.status, 201);

    const quotaExceeded = await fetch(`${base}/api/upload`, {
      method: 'POST',
      headers: {...reqHeaders, 'X-File-Name': 'third.bin'},
      body: Buffer.alloc(700, 2),
    });
    assert.equal(quotaExceeded.status, 413);

    // 8. Notes CRUD + 64KB (128B in test) limit
    const noteRes = await fetch(`${base}/api/notes`, {
      method: 'POST',
      headers: {...reqHeaders, 'Content-Type': 'application/json'},
      body: JSON.stringify({text: 'Kode roll #42'}),
    });
    assert.equal(noteRes.status, 201);
    const {note} = await noteRes.json();
    assert.equal(note.text, 'Kode roll #42');

    const bigNoteRes = await fetch(`${base}/api/notes`, {
      method: 'POST',
      headers: {...reqHeaders, 'Content-Type': 'application/json'},
      body: JSON.stringify({text: 'x'.repeat(200)}),
    });
    assert.equal(bigNoteRes.status, 413);

    // 9. Delete file & note
    const delFileRes = await fetch(`${base}/api/files/${file.id}`, {
      method: 'DELETE',
      headers: reqHeaders,
    });
    assert.equal(delFileRes.status, 200);
    const missingDl = await fetch(`${base}/api/files/${file.id}`);
    assert.equal(missingDl.status, 404);

    const delNoteRes = await fetch(`${base}/api/notes/${note.id}`, {
      method: 'DELETE',
      headers: reqHeaders,
    });
    assert.equal(delNoteRes.status, 200);

    // 10. SSE stream receives live event
    const sseAbort = new AbortController();
    const sseRes = await fetch(`${base}/api/events`, {signal: sseAbort.signal});
    assert.equal(sseRes.status, 200);
    assert.match(sseRes.headers.get('content-type') ?? '', /text\/event-stream/);
    const reader = sseRes.body.getReader();
    const dec = new TextDecoder();

    // Read initial connected comment
    const firstChunk = dec.decode((await reader.read()).value);
    assert.ok(firstChunk.includes(': connected'));

    // Trigger note event and confirm SSE frame arrives
    await fetch(`${base}/api/notes`, {
      method: 'POST',
      headers: {...reqHeaders, 'Content-Type': 'application/json'},
      body: JSON.stringify({text: 'Realtime SSE check'}),
    });
    const eventChunk = dec.decode((await reader.read()).value);
    assert.ok(eventChunk.includes('event: note-added'));
    sseAbort.abort();
    await reader.cancel().catch(() => {});

    // 11. End session via API removes entire temp directory
    const endRes = await fetch(`${base}/api/session/end`, {
      method: 'POST',
      headers: reqHeaders,
    });
    assert.equal(endRes.status, 200);

    // Wait briefly for setImmediate stop() to finish cleanup
    for (let i = 0; i < 30 && fs.existsSync(sessionDir); i += 1) {
      await new Promise(r => setTimeout(r, 20));
    }
    assert.equal(fs.existsSync(sessionDir), false);
  } finally {
    await server.stop();
  }
});

test('startLanDropServer rejects 0.0.0.0 and non-IPv4 host', async () => {
  await assert.rejects(
    () => startLanDropServer({host: '0.0.0.0'}),
    /IPv4 spesifik/i,
  );
  await assert.rejects(
    () => startLanDropServer({host: 'not-an-ip'}),
    /IPv4 spesifik/i,
  );
});
