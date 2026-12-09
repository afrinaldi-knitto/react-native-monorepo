/**
 * Pure-JS ISO/IEC 18004 QR Code encoder (UTF-8 Byte mode, Versions 1-10, ECC L/M)
 * + compact UTF-8 half-block terminal renderer.
 */

// GF(256) with primitive polynomial 0x11d (x^8 + x^4 + x^3 + x^2 + 1)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

const gfMul = (a, b) => {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
};

const rsGeneratorPoly = degree => {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
};

const rsComputeRemainder = (data, ecCount) => {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecCount - 1; j += 1) {
      rem[j] = rem[j + 1];
    }
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j += 1) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
};

// Alignment pattern center coordinates (ISO/IEC 18004 Table E.1, Versions 1-10)
const ALIGNMENT_CENTERS = [
  null,
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

// ISO/IEC 18004 Table 9: [ecPerBlock, [[numBlocks, dataCodewords], ...]]
const VERSION_SPEC = {
  L: [
    null,
    [7, [[1, 19]]],
    [10, [[1, 34]]],
    [15, [[1, 55]]],
    [20, [[1, 80]]],
    [26, [[1, 108]]],
    [18, [[2, 68]]],
    [20, [[2, 78]]],
    [24, [[2, 97]]],
    [30, [[2, 116]]],
    [18, [[2, 68], [2, 69]]],
  ],
  M: [
    null,
    [10, [[1, 16]]],
    [16, [[1, 28]]],
    [26, [[1, 44]]],
    [18, [[2, 32]]],
    [24, [[2, 43]]],
    [16, [[4, 27]]],
    [18, [[4, 31]]],
    [22, [[2, 38], [2, 39]]],
    [22, [[3, 36], [2, 37]]],
    [26, [[4, 43], [1, 44]]],
  ],
};

const EC_FORMAT_BITS = {
  L: 0b01,
  M: 0b00,
};

const totalDataCodewords = (version, ecLevel) => {
  const [, groups] = VERSION_SPEC[ecLevel][version];
  return groups.reduce((sum, [count, dataCw]) => sum + count * dataCw, 0);
};

const chooseVersion = (byteLen, ecLevel) => {
  for (let v = 1; v <= 10; v += 1) {
    const countBits = v <= 9 ? 8 : 16;
    const capacityBits = totalDataCodewords(v, ecLevel) * 8;
    const neededBits = 4 + countBits + byteLen * 8;
    if (neededBits <= capacityBits) {
      return v;
    }
  }
  throw new Error(
    `QR payload terlalu panjang (${byteLen} byte) untuk level ECC ${ecLevel} (maks versi 10).`,
  );
};

const encodeDataCodewords = (bytes, version, ecLevel) => {
  const dataCap = totalDataCodewords(version, ecLevel);
  const countBits = version <= 9 ? 8 : 16;
  const bits = [];

  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >>> i) & 1);
    }
  };

  // Byte mode indicator (0100)
  pushBits(0b0100, 4);
  pushBits(bytes.length, countBits);
  for (const b of bytes) {
    pushBits(b, 8);
  }

  // Terminator (up to 4 zero bits)
  const capBits = dataCap * 8;
  const termLen = Math.min(4, capBits - bits.length);
  pushBits(0, termLen);

  // Pad to byte boundary
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) {
      byte = (byte << 1) | bits[i + j];
    }
    codewords.push(byte);
  }

  // Pad codewords alternating 0xEC, 0x11
  let toggle = true;
  while (codewords.length < dataCap) {
    codewords.push(toggle ? 0xec : 0x11);
    toggle = !toggle;
  }

  return codewords;
};

const interleaveCodewords = (dataCodewords, version, ecLevel) => {
  const [ecPerBlock, groups] = VERSION_SPEC[ecLevel][version];
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (const [blockCount, dataLen] of groups) {
    for (let b = 0; b < blockCount; b += 1) {
      const slice = dataCodewords.slice(offset, offset + dataLen);
      offset += dataLen;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, ecPerBlock));
    }
  }

  const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
  const result = [];

  for (let i = 0; i < maxDataLen; i += 1) {
    for (const block of dataBlocks) {
      if (i < block.length) result.push(block[i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i += 1) {
    for (const block of ecBlocks) {
      result.push(block[i]);
    }
  }
  return result;
};

const createMatrix = size =>
  Array.from({length: size}, () => new Uint8Array(size));

const placeFinder = (modules, isFunc, top, left) => {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = top + dr;
      const c = left + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const isBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const isCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      modules[r][c] = inBox && (isBorder || isCenter) ? 1 : 0;
      isFunc[r][c] = 1;
    }
  }
};

const placeAlignment = (modules, isFunc, centerR, centerC) => {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      modules[centerR + dr][centerC + dc] = dist === 2 || dist === 0 ? 1 : 0;
      isFunc[centerR + dr][centerC + dc] = 1;
    }
  }
};

const bchFormatBits = (ecLevel, maskPattern) => {
  const data = (EC_FORMAT_BITS[ecLevel] << 3) | maskPattern;
  let rem = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) {
      rem ^= 0x537 << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
};

const bchVersionBits = version => {
  let rem = version << 12;
  for (let i = 17; i >= 12; i -= 1) {
    if ((rem >>> i) & 1) {
      rem ^= 0x1f25 << (i - 12);
    }
  }
  return (version << 12) | rem;
};

const drawFormatBits = (modules, isFunc, ecLevel, maskPattern) => {
  const size = modules.length;
  const bits = bchFormatBits(ecLevel, maskPattern);

  const set = (r, c, bitIndex) => {
    modules[r][c] = (bits >>> bitIndex) & 1;
    isFunc[r][c] = 1;
  };

  // Top-left copy: row 8 (bits 14..7), col 8 (bits 6..0)
  const topLeftRowCols = [0, 1, 2, 3, 4, 5, 7, 8];
  for (let i = 0; i < topLeftRowCols.length; i += 1) {
    set(8, topLeftRowCols[i], 14 - i);
  }
  const topLeftColRows = [7, 5, 4, 3, 2, 1, 0];
  for (let i = 0; i < topLeftColRows.length; i += 1) {
    set(topLeftColRows[i], 8, 6 - i);
  }

  // Bottom-left (bits 14..8) & top-right (bits 7..0)
  for (let i = 0; i < 7; i += 1) {
    set(size - 1 - i, 8, 14 - i);
  }
  for (let i = 0; i < 8; i += 1) {
    set(8, size - 8 + i, 7 - i);
  }

  // Fixed dark module
  modules[size - 8][8] = 1;
  isFunc[size - 8][8] = 1;
};

const drawVersionBits = (modules, isFunc, version) => {
  if (version < 7) return;
  const size = modules.length;
  const bits = bchVersionBits(version);
  for (let i = 0; i < 18; i += 1) {
    const bit = (bits >>> i) & 1;
    const r = Math.floor(i / 3);
    const c = size - 11 + (i % 3);
    modules[r][c] = bit;
    isFunc[r][c] = 1;
    modules[c][r] = bit;
    isFunc[c][r] = 1;
  }
};

const drawFunctionPatterns = (modules, isFunc, version) => {
  const size = modules.length;

  placeFinder(modules, isFunc, 0, 0);
  placeFinder(modules, isFunc, 0, size - 7);
  placeFinder(modules, isFunc, size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const bit = i % 2 === 0 ? 1 : 0;
    modules[6][i] = bit;
    isFunc[6][i] = 1;
    modules[i][6] = bit;
    isFunc[i][6] = 1;
  }

  // Alignment patterns
  const centers = ALIGNMENT_CENTERS[version];
  for (let i = 0; i < centers.length; i += 1) {
    for (let j = 0; j < centers.length; j += 1) {
      const isCorner =
        (i === 0 && j === 0) ||
        (i === 0 && j === centers.length - 1) ||
        (i === centers.length - 1 && j === 0);
      if (isCorner) continue;
      placeAlignment(modules, isFunc, centers[i], centers[j]);
    }
  }

  // Reserve format & version areas before placing data
  drawFormatBits(modules, isFunc, 'M', 0);
  drawVersionBits(modules, isFunc, version);
};

const placeDataBits = (modules, isFunc, codewords) => {
  const size = modules.length;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5; // Skip vertical timing column
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx += 1) {
        const c = rightCol - dx;
        if (isFunc[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          bitIdx += 1;
        }
        modules[r][c] = bit;
      }
    }
    upward = !upward;
  }
};

const MASK_PREDICATES = [
  (r, c) => (r + c) % 2 === 0,
  (r, _c) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

const applyMask = (baseModules, isFunc, maskPattern) => {
  const size = baseModules.length;
  const masked = baseModules.map(row => Uint8Array.from(row));
  const pred = MASK_PREDICATES[maskPattern];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!isFunc[r][c] && pred(r, c)) {
        masked[r][c] ^= 1;
      }
    }
  }
  return masked;
};

const scoreLineRuns = line => {
  let penalty = 0;
  let runColor = line[0];
  let runLen = 1;
  for (let i = 1; i < line.length; i += 1) {
    if (line[i] === runColor) {
      runLen += 1;
    } else {
      if (runLen >= 5) penalty += 3 + (runLen - 5);
      runColor = line[i];
      runLen = 1;
    }
  }
  if (runLen >= 5) penalty += 3 + (runLen - 5);
  return penalty;
};

const scoreFinderLike = line => {
  let penalty = 0;
  const len = line.length;
  for (let i = 0; i <= len - 11; i += 1) {
    // 10111010000 or 00001011101
    const p1 =
      line[i] === 1 &&
      line[i + 1] === 0 &&
      line[i + 2] === 1 &&
      line[i + 3] === 1 &&
      line[i + 4] === 1 &&
      line[i + 5] === 0 &&
      line[i + 6] === 1 &&
      line[i + 7] === 0 &&
      line[i + 8] === 0 &&
      line[i + 9] === 0 &&
      line[i + 10] === 0;
    const p2 =
      line[i] === 0 &&
      line[i + 1] === 0 &&
      line[i + 2] === 0 &&
      line[i + 3] === 0 &&
      line[i + 4] === 1 &&
      line[i + 5] === 0 &&
      line[i + 6] === 1 &&
      line[i + 7] === 1 &&
      line[i + 8] === 1 &&
      line[i + 9] === 0 &&
      line[i + 10] === 1;
    if (p1 || p2) penalty += 40;
  }
  return penalty;
};

const calculatePenalty = modules => {
  const size = modules.length;
  let penalty = 0;

  // N1 + N3 on rows and columns
  const colBuf = new Uint8Array(size);
  for (let i = 0; i < size; i += 1) {
    penalty += scoreLineRuns(modules[i]);
    penalty += scoreFinderLike(modules[i]);
    for (let r = 0; r < size; r += 1) {
      colBuf[r] = modules[r][i];
    }
    penalty += scoreLineRuns(colBuf);
    penalty += scoreFinderLike(colBuf);
  }

  // N2: 2x2 blocks of same color
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = modules[r][c];
      if (
        v === modules[r][c + 1] &&
        v === modules[r + 1][c] &&
        v === modules[r + 1][c + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // N4: dark/light balance
  let dark = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) dark += 1;
    }
  }
  const total = size * size;
  const k = Math.floor(Math.abs(dark * 20 - total * 10) / total);
  penalty += k * 10;

  return penalty;
};

export const generateQrMatrix = (text, options = {}) => {
  const ecLevel = options.ecLevel ?? 'M';
  if (!VERSION_SPEC[ecLevel]) {
    throw new Error(`Unsupported QR ECC level: ${ecLevel}`);
  }
  const bytes = Buffer.from(String(text), 'utf8');
  const version = chooseVersion(bytes.length, ecLevel);
  const size = version * 4 + 17;

  const dataCw = encodeDataCodewords(bytes, version, ecLevel);
  const finalCw = interleaveCodewords(dataCw, version, ecLevel);

  const baseModules = createMatrix(size);
  const isFunc = createMatrix(size);
  drawFunctionPatterns(baseModules, isFunc, version);
  placeDataBits(baseModules, isFunc, finalCw);

  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestModules = null;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = applyMask(baseModules, isFunc, mask);
    drawFormatBits(candidate, isFunc, ecLevel, mask);
    const penalty = calculatePenalty(candidate);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  return {
    version,
    size,
    ecLevel,
    mask: bestMask,
    modules: bestModules,
  };
};

export const renderQrToTerminal = (text, options = {}) => {
  const {
    ecLevel = 'L',
    quietZone = 2,
    invert = false,
    compact = false,
    indent = '  ',
  } = options;
  const {modules, size} = generateQrMatrix(text, {ecLevel});
  const total = size + quietZone * 2;

  const isDark = (r, c) => {
    const mr = r - quietZone;
    const mc = c - quietZone;
    if (mr < 0 || mr >= size || mc < 0 || mc >= size) return false;
    return modules[mr][mc] === 1;
  };

  const styleReset = '\x1b[0m';
  const lines = [];

  if (compact) {
    const stylePrefix = invert ? '\x1b[97;40m' : '\x1b[30;107m';
    for (let r = 0; r < total; r += 2) {
      let row = '';
      for (let c = 0; c < total; c += 1) {
        const top = isDark(r, c);
        const bottom = r + 1 < total ? isDark(r + 1, c) : false;
        if (top && bottom) row += '█';
        else if (top && !bottom) row += '▀';
        else if (!top && bottom) row += '▄';
        else row += ' ';
      }
      lines.push(`${indent}${stylePrefix}${row}${styleReset}`);
    }
    return lines.join('\n');
  }

  // Solid full-block mode (when compact: false): 2 spaces per module.
  const darkBg = invert ? '\x1b[107m' : '\x1b[40m';
  const lightBg = invert ? '\x1b[40m' : '\x1b[107m';

  for (let r = 0; r < total; r += 1) {
    let row = '';
    let prevDark = null;
    for (let c = 0; c < total; c += 1) {
      const dark = isDark(r, c);
      if (dark !== prevDark) {
        row += dark ? darkBg : lightBg;
        prevDark = dark;
      }
      row += '  ';
    }
    lines.push(`${indent}${row}${styleReset}`);
  }

  return lines.join('\n');
};

export const renderQrToSvg = (text, options = {}) => {
  const {ecLevel = 'L', quietZone = 4} = options;
  const {modules, size} = generateQrMatrix(text, {ecLevel});
  const total = size + quietZone * 2;

  const segments = [];
  for (let r = 0; r < size; r += 1) {
    let runStart = -1;
    for (let c = 0; c <= size; c += 1) {
      const dark = c < size && modules[r][c] === 1;
      if (dark && runStart === -1) {
        runStart = c;
      } else if (!dark && runStart !== -1) {
        const x = runStart + quietZone;
        const y = r + quietZone;
        const w = c - runStart;
        segments.push(`M${x} ${y}h${w}v1h-${w}z`);
        runStart = -1;
      }
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" ` +
    `shape-rendering="crispEdges" role="img" aria-label="QR Code sesi LAN Drop">` +
    `<rect width="${total}" height="${total}" fill="#ffffff"/>` +
    `<path fill="#000000" d="${segments.join('')}"/>` +
    `</svg>`
  );
};
