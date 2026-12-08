import assert from 'node:assert/strict';
import test from 'node:test';
import {generateQrMatrix, renderQrToTerminal} from './qrcode.mjs';

test('generateQrMatrix produces valid Version 1..10 dimensions and finder patterns', () => {
  const cases = [
    {text: 'hi', expectedVersion: 1, expectedSize: 21},
    {text: 'http://192.168.1.20:8787/d/abcDEF1234567890-_1234', expectedVersion: 4, expectedSize: 33},
    {text: 'https://internal.knitto.local/download/' + 'a'.repeat(130), expectedVersion: 9, expectedSize: 53},
  ];

  for (const {text, expectedVersion, expectedSize} of cases) {
    const qr = generateQrMatrix(text, {ecLevel: 'M'});
    assert.equal(qr.version, expectedVersion);
    assert.equal(qr.size, expectedSize);
    assert.equal(qr.modules.length, expectedSize);
    assert.equal(qr.modules[0].length, expectedSize);

    // Top-left 7x7 finder corners and 3x3 center must be dark
    assert.equal(qr.modules[0][0], 1);
    assert.equal(qr.modules[0][6], 1);
    assert.equal(qr.modules[6][0], 1);
    assert.equal(qr.modules[6][6], 1);
    assert.equal(qr.modules[3][3], 1);
    assert.equal(qr.modules[1][1], 0);

    // Top-right and bottom-left finder centers
    assert.equal(qr.modules[3][expectedSize - 4], 1);
    assert.equal(qr.modules[expectedSize - 4][3], 1);

    // Fixed dark module at (size - 8, 8)
    assert.equal(qr.modules[expectedSize - 8][8], 1);

    // Timing pattern alternates
    for (let i = 8; i < expectedSize - 8; i += 1) {
      assert.equal(qr.modules[6][i], i % 2 === 0 ? 1 : 0);
      assert.equal(qr.modules[i][6], i % 2 === 0 ? 1 : 0);
    }
  }
});

test('generateQrMatrix throws for oversized payload', () => {
  assert.throws(
    () => generateQrMatrix('x'.repeat(300), {ecLevel: 'M'}),
    /terlalu panjang/i,
  );
});

test('renderQrToTerminal renders compact half-block rows with ANSI reset', () => {
  const output = renderQrToTerminal('http://192.168.1.10:8080/d/testtoken', {
    quietZone: 2,
  });
  const lines = output.split('\n');
  // Version 3 (29x29) + 4 quiet = 33 -> ceil(33/2) = 17 lines
  assert.equal(lines.length, 17);
  for (const line of lines) {
    assert.ok(line.includes('\x1b[30;107m'));
    assert.ok(line.endsWith('\x1b[0m'));
  }

  const inverted = renderQrToTerminal('http://192.168.1.10:8080/d/testtoken', {
    invert: true,
  });
  assert.ok(inverted.includes('\x1b[97;40m'));
});
