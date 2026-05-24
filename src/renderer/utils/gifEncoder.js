/**
 * Minimal GIF89a encoder - no external dependencies
 * Implements LZW compression for animated GIF creation
 */

const GRID_ROWS = 7;
const GRID_COLS = 52;

// GitHub contribution colors (RGB)
const COLORS = [
  [22, 27, 34],    // level 0 - empty
  [14, 68, 41],    // level 1
  [0, 109, 50],    // level 2
  [38, 166, 65],   // level 3
  [57, 211, 83],   // level 4
  [10, 10, 10],    // background
];

// Color table: 8 entries (minimum power of 2 >= 6)
const COLOR_TABLE_SIZE = 8;
const MIN_CODE_SIZE = 3; // log2(8) = 3

function buildColorTable() {
  const table = new Uint8Array(COLOR_TABLE_SIZE * 3);
  for (let i = 0; i < COLORS.length; i++) {
    table[i * 3] = COLORS[i][0];
    table[i * 3 + 1] = COLORS[i][1];
    table[i * 3 + 2] = COLORS[i][2];
  }
  // Fill remaining with black
  for (let i = COLORS.length; i < COLOR_TABLE_SIZE; i++) {
    table[i * 3] = 0;
    table[i * 3 + 1] = 0;
    table[i * 3 + 2] = 0;
  }
  return table;
}

/**
 * LZW compress pixel indices
 */
function lzwEncode(pixels, minCodeSize) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  const maxCodeSize = 12;

  // Initialize code table
  let codeTable = {};
  for (let i = 0; i < clearCode; i++) {
    codeTable[String(i)] = i;
  }

  const output = [];
  let bitBuffer = 0;
  let bitCount = 0;

  function emitCode(code) {
    bitBuffer |= (code << bitCount);
    bitCount += codeSize;
    while (bitCount >= 8) {
      output.push(bitBuffer & 0xFF);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  }

  // Start with clear code
  emitCode(clearCode);

  let indexBuffer = String(pixels[0]);

  for (let i = 1; i < pixels.length; i++) {
    const k = String(pixels[i]);
    const combined = indexBuffer + ',' + k;

    if (codeTable[combined] !== undefined) {
      indexBuffer = combined;
    } else {
      emitCode(codeTable[indexBuffer]);

      if (nextCode < 4096) {
        codeTable[combined] = nextCode++;
        if (nextCode > (1 << codeSize) && codeSize < maxCodeSize) {
          codeSize++;
        }
      } else {
        // Reset
        emitCode(clearCode);
        codeTable = {};
        for (let j = 0; j < clearCode; j++) {
          codeTable[String(j)] = j;
        }
        nextCode = eoiCode + 1;
        codeSize = minCodeSize + 1;
      }

      indexBuffer = k;
    }
  }

  // Emit remaining
  emitCode(codeTable[indexBuffer]);
  emitCode(eoiCode);

  // Flush remaining bits
  if (bitCount > 0) {
    output.push(bitBuffer & 0xFF);
  }

  return new Uint8Array(output);
}

/**
 * Pack LZW data into sub-blocks (max 255 bytes each)
 */
function packSubBlocks(data) {
  const blocks = [];
  let offset = 0;
  while (offset < data.length) {
    const chunkSize = Math.min(255, data.length - offset);
    blocks.push(chunkSize);
    for (let i = 0; i < chunkSize; i++) {
      blocks.push(data[offset + i]);
    }
    offset += chunkSize;
  }
  blocks.push(0); // Block terminator
  return new Uint8Array(blocks);
}

/**
 * Render a single frame: grid with columns 0..colCount visible
 */
function renderFrame(grid, colCount, cellSize, gap) {
  const width = GRID_COLS * (cellSize + gap) - gap;
  const height = GRID_ROWS * (cellSize + gap) - gap;
  const pixels = new Uint8Array(width * height);

  // Fill with background color index (5)
  pixels.fill(5);

  for (let col = 0; col < GRID_COLS; col++) {
    for (let row = 0; row < GRID_ROWS; row++) {
      let colorIndex;
      if (col < colCount) {
        colorIndex = grid[row]?.[col] || 0;
      } else {
        colorIndex = 0; // empty
      }

      const x = col * (cellSize + gap);
      const y = row * (cellSize + gap);

      for (let dy = 0; dy < cellSize; dy++) {
        for (let dx = 0; dx < cellSize; dx++) {
          const px = x + dx;
          const py = y + dy;
          if (px < width && py < height) {
            pixels[py * width + px] = colorIndex;
          }
        }
      }
    }
  }

  return pixels;
}

/**
 * Create an animated GIF from the grid, building up column by column
 * @param {number[][]} grid - 7x52 grid
 * @param {number} frameDelay - delay in centiseconds (e.g., 10 = 100ms)
 * @returns {Uint8Array} - GIF file bytes
 */
export function createAnimatedGif(grid, frameDelay = 10) {
  const cellSize = 6;
  const gap = 2;
  const width = GRID_COLS * (cellSize + gap) - gap;
  const height = GRID_ROWS * (cellSize + gap) - gap;

  const colorTable = buildColorTable();
  const parts = [];

  // --- GIF Header ---
  // Signature + Version
  parts.push(new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])); // GIF89a

  // Logical Screen Descriptor
  const lsd = new Uint8Array(7);
  lsd[0] = width & 0xFF;
  lsd[1] = (width >> 8) & 0xFF;
  lsd[2] = height & 0xFF;
  lsd[3] = (height >> 8) & 0xFF;
  // Packed: Global Color Table Flag=1, Color Resolution=2 (3 bits), Sort=0, Size of GCT=2 (8 colors = 2^(2+1))
  lsd[4] = 0x82; // 1 000 0 010
  lsd[5] = 5; // Background color index
  lsd[6] = 0; // Pixel aspect ratio
  parts.push(lsd);

  // Global Color Table
  parts.push(colorTable);

  // --- Netscape Application Extension (for looping) ---
  parts.push(new Uint8Array([
    0x21, 0xFF, 0x0B, // Application Extension
    0x4E, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, // NETSCAPE
    0x32, 0x2E, 0x30, // 2.0
    0x03, 0x01,
    0x00, 0x00, // Loop count (0 = infinite)
    0x00, // Block terminator
  ]));

  // --- Frames ---
  for (let col = 1; col <= GRID_COLS; col++) {
    // Graphic Control Extension
    const gce = new Uint8Array(8);
    gce[0] = 0x21; // Extension introducer
    gce[1] = 0xF9; // Graphic Control Label
    gce[2] = 0x04; // Block size
    gce[3] = 0x00; // Packed: disposal=0, user input=0, transparent=0
    gce[4] = frameDelay & 0xFF; // Delay low byte
    gce[5] = (frameDelay >> 8) & 0xFF; // Delay high byte
    gce[6] = 0x00; // Transparent color index (not used)
    gce[7] = 0x00; // Block terminator
    parts.push(gce);

    // Image Descriptor
    const imgDesc = new Uint8Array(10);
    imgDesc[0] = 0x2C; // Image separator
    imgDesc[1] = 0; imgDesc[2] = 0; // Left
    imgDesc[3] = 0; imgDesc[4] = 0; // Top
    imgDesc[5] = width & 0xFF;
    imgDesc[6] = (width >> 8) & 0xFF;
    imgDesc[7] = height & 0xFF;
    imgDesc[8] = (height >> 8) & 0xFF;
    imgDesc[9] = 0x00; // Packed: no local color table
    parts.push(imgDesc);

    // Image Data
    const pixels = renderFrame(grid, col, cellSize, gap);
    const compressed = lzwEncode(pixels, MIN_CODE_SIZE);
    const subBlocks = packSubBlocks(compressed);

    // Min code size byte
    parts.push(new Uint8Array([MIN_CODE_SIZE]));
    parts.push(subBlocks);
  }

  // --- GIF Trailer ---
  parts.push(new Uint8Array([0x3B]));

  // Concatenate all parts
  const totalLength = parts.reduce((sum, p) => sum + p.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }

  return result;
}
