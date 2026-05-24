// 5x7 pixel font for A-Z and 0-9
const FONT = {
  A: [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  B: [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  C: [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,1],[0,1,1,1,0]],
  D: [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0]],
  E: [[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  F: [[1,1,1,1,1],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  G: [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[1,0,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  H: [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  I: [[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[1,1,1,1,1]],
  J: [[0,0,1,1,1],[0,0,0,1,0],[0,0,0,1,0],[0,0,0,1,0],[0,0,0,1,0],[1,0,0,1,0],[0,1,1,0,0]],
  K: [[1,0,0,0,1],[1,0,0,1,0],[1,0,1,0,0],[1,1,0,0,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  L: [[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  M: [[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  N: [[1,0,0,0,1],[1,1,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,0,0,1,1],[1,0,0,0,1],[1,0,0,0,1]],
  O: [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  P: [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,0,0,0,0]],
  Q: [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,1,0],[0,1,1,0,1]],
  R: [[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[1,1,1,1,0],[1,0,1,0,0],[1,0,0,1,0],[1,0,0,0,1]],
  S: [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,0],[0,1,1,1,0],[0,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  T: [[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  U: [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  V: [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0]],
  W: [[1,0,0,0,1],[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,0,0,1]],
  X: [[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1],[1,0,0,0,1]],
  Y: [[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  Z: [[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,0,0,0,0],[1,1,1,1,1]],
  '0': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,1,1],[1,0,1,0,1],[1,1,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '1': [[0,0,1,0,0],[0,1,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,1,1,1,0]],
  '2': [[0,1,1,1,0],[1,0,0,0,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,1,1,1,1]],
  '3': [[0,1,1,1,0],[1,0,0,0,1],[0,0,0,0,1],[0,0,1,1,0],[0,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '4': [[0,0,0,1,0],[0,0,1,1,0],[0,1,0,1,0],[1,0,0,1,0],[1,1,1,1,1],[0,0,0,1,0],[0,0,0,1,0]],
  '5': [[1,1,1,1,1],[1,0,0,0,0],[1,1,1,1,0],[0,0,0,0,1],[0,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '6': [[0,1,1,1,0],[1,0,0,0,0],[1,0,0,0,0],[1,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '7': [[1,1,1,1,1],[0,0,0,0,1],[0,0,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  '8': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,0]],
  '9': [[0,1,1,1,0],[1,0,0,0,1],[1,0,0,0,1],[0,1,1,1,1],[0,0,0,0,1],[0,0,0,0,1],[0,1,1,1,0]],
  ' ': [[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],
};

// Bold font: thicker strokes (fill more pixels)
const FONT_BOLD = {};
Object.keys(FONT).forEach(ch => {
  FONT_BOLD[ch] = FONT[ch].map((row, r) => {
    return row.map((val, c) => {
      if (val) return 1;
      // Check neighbors - if any neighbor is 1, make this 1 too for bold effect
      const neighbors = [
        FONT[ch][r]?.[c-1], FONT[ch][r]?.[c+1],
        FONT[ch][r-1]?.[c], FONT[ch][r+1]?.[c],
      ];
      return neighbors.some(n => n === 1) ? 1 : 0;
    });
  });
});

// Thin font: only outline
const FONT_THIN = {};
Object.keys(FONT).forEach(ch => {
  FONT_THIN[ch] = FONT[ch].map((row, r) => {
    return row.map((val, c) => {
      if (!val) return 0;
      // Keep only if on edge (has a 0 neighbor)
      const neighbors = [
        FONT[ch][r]?.[c-1] ?? 0, FONT[ch][r]?.[c+1] ?? 0,
        FONT[ch][r-1]?.[c] ?? 0, FONT[ch][r+1]?.[c] ?? 0,
      ];
      return neighbors.some(n => n === 0) ? 1 : 0;
    });
  });
});

// Wide font: 7 pixels wide (stretch horizontally)
const FONT_WIDE = {};
Object.keys(FONT).forEach(ch => {
  FONT_WIDE[ch] = FONT[ch].map(row => {
    const wide = [];
    for (let i = 0; i < 5; i++) {
      wide.push(row[i]);
      if (i < 4) wide.push(row[i]); // duplicate each pixel except last
    }
    // Trim to 7 wide
    return wide.slice(0, 7);
  });
});

function getFontForStyle(style) {
  switch (style) {
    case 'bold': return { font: FONT_BOLD, width: 5 };
    case 'thin': return { font: FONT_THIN, width: 5 };
    case 'wide': return { font: FONT_WIDE, width: 7 };
    default: return { font: FONT, width: 5 };
  }
}

// 3x5 tiny font for auto-fit when text is too long
const FONT_TINY = {
  A: [[1,1,1],[1,0,1],[1,1,1],[1,0,1],[1,0,1]],
  B: [[1,1,0],[1,0,1],[1,1,0],[1,0,1],[1,1,0]],
  C: [[1,1,1],[1,0,0],[1,0,0],[1,0,0],[1,1,1]],
  D: [[1,1,0],[1,0,1],[1,0,1],[1,0,1],[1,1,0]],
  E: [[1,1,1],[1,0,0],[1,1,0],[1,0,0],[1,1,1]],
  F: [[1,1,1],[1,0,0],[1,1,0],[1,0,0],[1,0,0]],
  G: [[1,1,1],[1,0,0],[1,0,1],[1,0,1],[1,1,1]],
  H: [[1,0,1],[1,0,1],[1,1,1],[1,0,1],[1,0,1]],
  I: [[1,1,1],[0,1,0],[0,1,0],[0,1,0],[1,1,1]],
  J: [[0,0,1],[0,0,1],[0,0,1],[1,0,1],[1,1,1]],
  K: [[1,0,1],[1,1,0],[1,0,0],[1,1,0],[1,0,1]],
  L: [[1,0,0],[1,0,0],[1,0,0],[1,0,0],[1,1,1]],
  M: [[1,0,1],[1,1,1],[1,1,1],[1,0,1],[1,0,1]],
  N: [[1,0,1],[1,1,1],[1,1,1],[1,1,1],[1,0,1]],
  O: [[1,1,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
  P: [[1,1,1],[1,0,1],[1,1,1],[1,0,0],[1,0,0]],
  Q: [[1,1,1],[1,0,1],[1,0,1],[1,1,1],[0,0,1]],
  R: [[1,1,1],[1,0,1],[1,1,0],[1,0,1],[1,0,1]],
  S: [[1,1,1],[1,0,0],[1,1,1],[0,0,1],[1,1,1]],
  T: [[1,1,1],[0,1,0],[0,1,0],[0,1,0],[0,1,0]],
  U: [[1,0,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
  V: [[1,0,1],[1,0,1],[1,0,1],[0,1,0],[0,1,0]],
  W: [[1,0,1],[1,0,1],[1,1,1],[1,1,1],[1,0,1]],
  X: [[1,0,1],[1,0,1],[0,1,0],[1,0,1],[1,0,1]],
  Y: [[1,0,1],[1,0,1],[0,1,0],[0,1,0],[0,1,0]],
  Z: [[1,1,1],[0,0,1],[0,1,0],[1,0,0],[1,1,1]],
  '0': [[1,1,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
  '1': [[0,1,0],[1,1,0],[0,1,0],[0,1,0],[1,1,1]],
  '2': [[1,1,1],[0,0,1],[1,1,1],[1,0,0],[1,1,1]],
  '3': [[1,1,1],[0,0,1],[1,1,1],[0,0,1],[1,1,1]],
  '4': [[1,0,1],[1,0,1],[1,1,1],[0,0,1],[0,0,1]],
  '5': [[1,1,1],[1,0,0],[1,1,1],[0,0,1],[1,1,1]],
  '6': [[1,1,1],[1,0,0],[1,1,1],[1,0,1],[1,1,1]],
  '7': [[1,1,1],[0,0,1],[0,0,1],[0,1,0],[0,1,0]],
  '8': [[1,1,1],[1,0,1],[1,1,1],[1,0,1],[1,1,1]],
  '9': [[1,1,1],[1,0,1],[1,1,1],[0,0,1],[1,1,1]],
  ' ': [[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
};

/**
 * Auto-fit: try different fonts/spacings to fit text within 52 columns.
 * Returns { font, charWidth, spacing, verticalOffset } for best fit.
 */
export function autoFitText(text) {
  const GRID_COLS = 52;
  const upperText = text.toUpperCase();
  const len = upperText.length;

  // Try fonts in order: wide (7), regular (5), thin (5), bold (5), tiny (3)
  const attempts = [
    { font: FONT_WIDE, width: 7, spacing: 1, height: 7, name: 'wide' },
    { font: FONT, width: 5, spacing: 1, height: 7, name: 'regular' },
    { font: FONT_BOLD, width: 5, spacing: 1, height: 7, name: 'bold' },
    { font: FONT_THIN, width: 5, spacing: 1, height: 7, name: 'thin' },
    { font: FONT, width: 5, spacing: 0, height: 7, name: 'regular' },
    { font: FONT_THIN, width: 5, spacing: 0, height: 7, name: 'thin' },
    { font: FONT_TINY, width: 3, spacing: 1, height: 5, name: 'tiny' },
    { font: FONT_TINY, width: 3, spacing: 0, height: 5, name: 'tiny' },
  ];

  for (const attempt of attempts) {
    const totalWidth = len * (attempt.width + attempt.spacing) - attempt.spacing;
    if (totalWidth <= GRID_COLS) {
      return attempt;
    }
  }

  // Last resort: tiny with no spacing
  return { font: FONT_TINY, width: 3, spacing: 0, height: 5, name: 'tiny' };
}

/**
 * Generate a 7x52 grid from text using auto-fit (picks best font automatically).
 */
export function generateAutoFitTextGrid(text) {
  const GRID_ROWS = 7;
  const GRID_COLS = 52;
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));

  const upperText = text.toUpperCase();
  const fit = autoFitText(text);
  const { font, width: charWidth, spacing, height } = fit;

  const totalWidth = upperText.length * (charWidth + spacing) - spacing;
  const startCol = Math.max(0, Math.floor((GRID_COLS - totalWidth) / 2));
  const verticalOffset = Math.floor((GRID_ROWS - height) / 2);

  for (let charIdx = 0; charIdx < upperText.length; charIdx++) {
    const char = upperText[charIdx];
    const charData = font[char];
    if (!charData) continue;

    const colOffset = startCol + charIdx * (charWidth + spacing);

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < charWidth; col++) {
        const gridRow = row + verticalOffset;
        const gridCol = colOffset + col;
        if (gridRow >= 0 && gridRow < GRID_ROWS && gridCol >= 0 && gridCol < GRID_COLS) {
          grid[gridRow][gridCol] = charData[row]?.[col] ? 4 : 0;
        }
      }
    }
  }

  return grid;
}

/**
 * Generate a 7x52 grid from text using the pixel font.
 */
export function generateTextGrid(text, style = 'regular') {
  const GRID_ROWS = 7;
  const GRID_COLS = 52;
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));

  const { font, width: charWidth } = getFontForStyle(style);
  const upperText = text.toUpperCase();
  const spacing = 1;
  const totalWidth = upperText.length * (charWidth + spacing) - spacing;
  const startCol = Math.max(0, Math.floor((GRID_COLS - totalWidth) / 2));

  for (let charIdx = 0; charIdx < upperText.length; charIdx++) {
    const char = upperText[charIdx];
    const charData = font[char];
    if (!charData) continue;

    const colOffset = startCol + charIdx * (charWidth + spacing);

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < charWidth; col++) {
        const gridCol = colOffset + col;
        if (gridCol >= 0 && gridCol < GRID_COLS) {
          grid[row][gridCol] = charData[row]?.[col] ? 4 : 0;
        }
      }
    }
  }

  return grid;
}

export { FONT };
