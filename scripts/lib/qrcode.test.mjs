import assert from 'node:assert/strict';
import test from 'node:test';
import {generateQrMatrix, renderQrToSvg, renderQrToTerminal} from './qrcode.mjs';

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

test('renderQrToTerminal renders smaller solid full-block by default and supports compact/invert', () => {
  const url = 'http://192-168-22-42.nip.io:8080/d/testtoken1234567';

  // Default: solid full-block, ECC L (Version 3 = 29x29) + quietZone 2 -> 33 lines
  const full = renderQrToTerminal(url);
  const fullLines = full.split('\n');
  assert.equal(fullLines.length, 33);
  for (const line of fullLines) {
    assert.ok(line.includes('\x1b[107m'));
    assert.ok(line.endsWith('\x1b[0m'));
  }

  // Compact half-block mode with quietZone 2 -> ceil(33/2) = 17 lines
  const compact = renderQrToTerminal(url, {
    compact: true,
  });
  const compactLines = compact.split('\n');
  assert.equal(compactLines.length, 17);
  for (const line of compactLines) {
    assert.ok(line.includes('\x1b[30;107m'));
    assert.ok(line.endsWith('\x1b[0m'));
  }

  const inverted = renderQrToTerminal(url, {
    compact: true,
    invert: true,
  });
  assert.ok(inverted.includes('\x1b[97;40m'));
});

test('renderQrToSvg outputs crisp vector SVG with 4-module quiet zone', () => {
  const svg = renderQrToSvg('http://192-168-22-42.nip.io:8080/s/testtoken');
  assert.ok(svg.startsWith('<svg '));
  assert.ok(svg.includes('viewBox="0 0 37 37"'));
  assert.ok(svg.includes('shape-rendering="crispEdges"'));
  assert.ok(svg.includes('<path fill="#000000" d="M'));
  assert.ok(svg.endsWith('</svg>'));
});
