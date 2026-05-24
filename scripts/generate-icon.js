// Generate a green pixel grid icon (like GitHub contribution graph)
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SIZE = 256;
const GRID_SIZE = 16; // 16x16 grid of cells
const CELL_SIZE = Math.floor(SIZE / GRID_SIZE); // 16px per cell
const GAP = 2;

const COLORS = [
  [10, 10, 10, 255],      // 0 - dark bg
  [14, 68, 41, 255],      // 1 - darkest green
  [0, 109, 50, 255],      // 2 - dark green
  [38, 166, 65, 255],     // 3 - medium green
  [57, 211, 83, 255],     // 4 - bright green
];

// Create a mini contribution graph pattern
// Spell "G" in the center with varying intensities around it
const pattern = [
  [0,0,1,1,1,1,2,2,2,1,1,1,1,0,0,0],
  [0,1,2,2,3,3,3,4,3,3,3,2,2,1,0,0],
  [1,2,3,3,4,4,4,4,4,4,4,3,3,2,1,0],
  [1,2,3,4,4,0,0,0,0,0,4,4,3,2,1,0],
  [1,2,3,4,0,0,0,0,0,0,0,4,3,2,1,0],
  [1,2,3,4,0,0,0,0,0,0,0,0,3,2,1,0],
  [1,2,3,4,0,0,0,0,0,0,0,0,3,2,1,0],
  [1,2,3,4,0,0,0,3,4,4,4,0,3,2,1,0],
  [1,2,3,4,0,0,0,0,0,0,4,0,3,2,1,0],
  [1,2,3,4,0,0,0,0,0,0,4,0,3,2,1,0],
  [1,2,3,4,4,0,0,0,0,4,4,0,3,2,1,0],
  [1,2,3,3,4,4,4,4,4,4,3,3,3,2,1,0],
  [1,2,3,3,3,4,4,4,4,3,3,3,2,2,1,0],
  [0,1,2,2,3,3,3,3,3,3,3,2,2,1,0,0],
  [0,0,1,1,2,2,2,2,2,2,2,1,1,0,0,0],
  [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
];

// Create RGBA pixel buffer
const pixels = Buffer.alloc(SIZE * SIZE * 4);

// Fill background
for (let i = 0; i < SIZE * SIZE; i++) {
  pixels[i * 4] = 10;
  pixels[i * 4 + 1] = 10;
  pixels[i * 4 + 2] = 10;
  pixels[i * 4 + 3] = 255;
}

// Draw grid cells
for (let gridRow = 0; gridRow < GRID_SIZE; gridRow++) {
  for (let gridCol = 0; gridCol < GRID_SIZE; gridCol++) {
    const level = pattern[gridRow][gridCol];
    const color = COLORS[level];
    const startX = gridCol * CELL_SIZE + GAP;
    const startY = gridRow * CELL_SIZE + GAP;
    const cellW = CELL_SIZE - GAP * 2;
    const cellH = CELL_SIZE - GAP * 2;

    for (let dy = 0; dy < cellH; dy++) {
      for (let dx = 0; dx < cellW; dx++) {
        const px = startX + dx;
        const py = startY + dy;
        if (px < SIZE && py < SIZE) {
          const idx = (py * SIZE + px) * 4;
          pixels[idx] = color[0];
          pixels[idx + 1] = color[1];
          pixels[idx + 2] = color[2];
          pixels[idx + 3] = color[3];
        }
      }
    }
  }
}

// PNG encoder (same as main.js)
function createPng(width, height, rgbaPixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdr = createChunk('IHDR', ihdrData);

  const rawData = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (1 + width * 4);
    rawData[rowOffset] = 0;
    for (let x = 0; x < width; x++) {
      const srcIdx = (y * width + x) * 4;
      const dstIdx = rowOffset + 1 + x * 4;
      rawData[dstIdx] = rgbaPixels[srcIdx];
      rawData[dstIdx + 1] = rgbaPixels[srcIdx + 1];
      rawData[dstIdx + 2] = rgbaPixels[srcIdx + 2];
      rawData[dstIdx + 3] = rgbaPixels[srcIdx + 3];
    }
  }
  const compressed = zlib.deflateSync(rawData);
  const idat = createChunk('IDAT', compressed);
  const iend = createChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([signature, ihdr, idat, iend]);
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, 'ascii');
  const crcData = Buffer.concat([typeBuffer, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcData), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Create ICO file from PNG
function createIco(pngBuffer, width, height) {
  // ICO header: 6 bytes
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: 1 = ICO
  header.writeUInt16LE(1, 4); // count: 1 image

  // ICO directory entry: 16 bytes
  const entry = Buffer.alloc(16);
  entry[0] = width >= 256 ? 0 : width; // width (0 = 256)
  entry[1] = height >= 256 ? 0 : height; // height (0 = 256)
  entry[2] = 0; // color palette
  entry[3] = 0; // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(pngBuffer.length, 8); // size of image data
  entry.writeUInt32LE(6 + 16, 12); // offset to image data

  return Buffer.concat([header, entry, pngBuffer]);
}

const pngBuffer = createPng(SIZE, SIZE, pixels);
const icoBuffer = createIco(pngBuffer, SIZE, SIZE);

const outputPath = path.join(__dirname, '..', 'build', 'icon.ico');
fs.writeFileSync(outputPath, icoBuffer);

// Also save PNG for reference
const pngPath = path.join(__dirname, '..', 'build', 'icon.png');
fs.writeFileSync(pngPath, pngBuffer);

console.log(`Icon generated: ${outputPath} (${icoBuffer.length} bytes)`);
console.log(`PNG saved: ${pngPath} (${pngBuffer.length} bytes)`);
