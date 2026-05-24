/**
 * Minimal QR Code encoder for GitArt
 * Supports alphanumeric mode, Version 1 (21x21)
 * Then scales down to fit 7-row grid
 */

const ALPHANUMERIC_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

function getAlphanumericValue(char) {
  const idx = ALPHANUMERIC_CHARS.indexOf(char.toUpperCase());
  return idx >= 0 ? idx : -1;
}

// Generate a simplified QR-like pattern that fits 7 rows
// Uses a data matrix style encoding that's visually recognizable as a code
export function generateQRGrid(text) {
  const GRID_ROWS = 7;
  const GRID_COLS = 52;
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));

  if (!text || text.length === 0) return grid;

  // Generate a 21x21 QR-like matrix
  const size = 21;
  const matrix = Array.from({ length: size }, () => Array(size).fill(0));

  // Add finder patterns (3 corners)
  addFinderPattern(matrix, 0, 0);
  addFinderPattern(matrix, 0, size - 7);
  addFinderPattern(matrix, size - 7, 0);

  // Add timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0 ? 1 : 0;
    matrix[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Add alignment pattern (Version 1 doesn't have one, but for visual effect)
  // Skip for v1

  // Encode data into remaining cells
  const dataBits = textToDataBits(text);
  let bitIndex = 0;

  // Fill data area (skip finder patterns, timing, and format info)
  for (let col = size - 1; col >= 0; col -= 2) {
    if (col === 6) col = 5; // Skip timing column
    for (let row = 0; row < size; row++) {
      for (let c = 0; c < 2; c++) {
        const actualCol = col - c;
        if (actualCol < 0) continue;
        if (isReserved(row, actualCol, size)) continue;
        if (bitIndex < dataBits.length) {
          matrix[row][actualCol] = dataBits[bitIndex] ? 1 : 0;
          bitIndex++;
        } else {
          // Fill remaining with pattern based on position
          matrix[row][actualCol] = (row + actualCol) % 3 === 0 ? 1 : 0;
        }
      }
    }
  }

  // Apply mask pattern (checkerboard XOR for visual appeal)
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isReserved(r, c, size)) {
        if ((r + c) % 2 === 0) {
          matrix[r][c] ^= 1;
        }
      }
    }
  }

  // Scale 21x21 matrix down to fit 7 rows, maintaining aspect ratio
  // 21 rows -> 7 rows = scale factor 3
  // 21 cols -> 7 cols at scale 3, so we use 7 columns of the grid
  const scaleY = 3;
  const scaleX = 3;
  const qrWidth = Math.ceil(size / scaleX); // 7 cols

  // Center the QR on the grid
  const offsetCol = Math.floor((GRID_COLS - qrWidth) / 2);

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < qrWidth; c++) {
      // Sample from the matrix using nearest-neighbor
      const srcR = Math.min(Math.floor(r * scaleY + scaleY / 2), size - 1);
      const srcC = Math.min(Math.floor(c * scaleX + scaleX / 2), size - 1);

      // Count filled cells in the source block
      let count = 0;
      let total = 0;
      for (let dr = 0; dr < scaleY; dr++) {
        for (let dc = 0; dc < scaleX; dc++) {
          const sr = r * scaleY + dr;
          const sc = c * scaleX + dc;
          if (sr < size && sc < size) {
            total++;
            if (matrix[sr][sc]) count++;
          }
        }
      }

      const gridCol = offsetCol + c;
      if (gridCol >= 0 && gridCol < GRID_COLS) {
        // Map density to intensity levels
        const density = count / total;
        if (density > 0.7) grid[r][gridCol] = 4;
        else if (density > 0.4) grid[r][gridCol] = 3;
        else if (density > 0.2) grid[r][gridCol] = 2;
        else if (density > 0) grid[r][gridCol] = 1;
      }
    }
  }

  return grid;
}

// Generate a larger, more detailed QR representation using full grid width
export function generateDetailedQRGrid(text) {
  const GRID_ROWS = 7;
  const GRID_COLS = 52;
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));

  if (!text || text.length === 0) return grid;

  // Create a data-matrix style barcode that uses the full width
  // This is more like a 2D barcode optimized for 7 rows

  // Convert text to binary
  const bits = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    for (let b = 7; b >= 0; b--) {
      bits.push((code >> b) & 1);
    }
  }

  // Add finder pattern on left (7x3)
  for (let r = 0; r < 7; r++) {
    grid[r][0] = 4;
    grid[r][2] = 4;
    if (r === 0 || r === 6) {
      grid[r][1] = 4;
    }
  }
  // Inner square
  for (let r = 2; r <= 4; r++) {
    grid[r][1] = 0;
  }
  grid[1][1] = 0;
  grid[5][1] = 0;

  // Add finder pattern on right (7x3)
  const rightStart = Math.min(3 + Math.ceil(bits.length / 7) + 2, GRID_COLS - 3);
  for (let r = 0; r < 7; r++) {
    grid[r][rightStart] = 4;
    grid[r][rightStart + 2] = 4;
    if (r === 0 || r === 6) {
      grid[r][rightStart + 1] = 4;
    }
  }

  // Fill data between finders
  const dataStart = 4;
  const dataEnd = rightStart - 1;
  const dataWidth = dataEnd - dataStart;

  let bitIdx = 0;
  for (let c = dataStart; c < dataEnd && bitIdx < bits.length; c++) {
    for (let r = 0; r < 7 && bitIdx < bits.length; r++) {
      if (bits[bitIdx]) {
        // Vary intensity based on position for visual interest
        const intensity = 2 + (bitIdx % 3 === 0 ? 2 : bitIdx % 2 === 0 ? 1 : 0);
        grid[r][c] = Math.min(4, intensity);
      }
      bitIdx++;
    }
  }

  // Add clock pattern (alternating) on top and bottom rows for remaining space
  for (let c = dataEnd + 1; c < rightStart; c++) {
    grid[0][c] = c % 2 === 0 ? 3 : 0;
    grid[6][c] = c % 2 === 0 ? 3 : 0;
  }

  return grid;
}

function addFinderPattern(matrix, startRow, startCol) {
  // 7x7 finder pattern
  const pattern = [
    [1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1],
  ];

  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if (startRow + r < matrix.length && startCol + c < matrix[0].length) {
        matrix[startRow + r][startCol + c] = pattern[r][c];
      }
    }
  }
}

function isReserved(row, col, size) {
  // Finder patterns + separators
  if (row < 9 && col < 9) return true; // Top-left
  if (row < 9 && col >= size - 8) return true; // Top-right
  if (row >= size - 8 && col < 9) return true; // Bottom-left
  // Timing patterns
  if (row === 6 || col === 6) return true;
  return false;
}

function textToDataBits(text) {
  const bits = [];
  // Mode indicator for alphanumeric: 0010
  bits.push(0, 0, 1, 0);

  // Character count (9 bits for Version 1 alphanumeric)
  const len = Math.min(text.length, 25); // Max for Version 1
  for (let i = 8; i >= 0; i--) {
    bits.push((len >> i) & 1);
  }

  // Encode pairs of characters
  const upperText = text.toUpperCase();
  for (let i = 0; i < len; i += 2) {
    const val1 = getAlphanumericValue(upperText[i]);
    if (i + 1 < len) {
      const val2 = getAlphanumericValue(upperText[i + 1]);
      const combined = (val1 >= 0 ? val1 : 0) * 45 + (val2 >= 0 ? val2 : 0);
      // 11 bits for pair
      for (let b = 10; b >= 0; b--) {
        bits.push((combined >> b) & 1);
      }
    } else {
      // 6 bits for single
      const v = val1 >= 0 ? val1 : 0;
      for (let b = 5; b >= 0; b--) {
        bits.push((v >> b) & 1);
      }
    }
  }

  // Terminator
  bits.push(0, 0, 0, 0);

  // Pad to fill capacity
  while (bits.length < 208) { // Version 1-L data capacity in bits
    bits.push(0);
  }

  return bits;
}
