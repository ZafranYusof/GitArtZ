/**
 * Drawing Tools Utilities
 * Bezier curves, gradient fill, mirror mode, stamp tool
 */

const GRID_ROWS = 7;
const GRID_COLS = 52;

// --- BEZIER CURVE ---

/**
 * Compute a point on a cubic bezier curve at parameter t
 */
function cubicBezier(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

/**
 * Compute a point on a quadratic bezier curve at parameter t
 */
function quadraticBezier(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

/**
 * Rasterize a bezier curve onto the grid
 * @param {Array} points - Array of {row, col} control points (3 or 4)
 * @param {number} intensity - Intensity level (1-4)
 * @returns {Array} Array of {row, col} cells to fill
 */
export function rasterizeBezier(points, intensity) {
  if (points.length < 3) return [];

  const cells = new Set();
  // Use enough steps to cover all cells
  const steps = Math.max(100, GRID_COLS * 3);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let point;

    if (points.length === 3) {
      // Quadratic bezier
      point = quadraticBezier(
        { x: points[0].col, y: points[0].row },
        { x: points[1].col, y: points[1].row },
        { x: points[2].col, y: points[2].row },
        t
      );
    } else {
      // Cubic bezier
      point = cubicBezier(
        { x: points[0].col, y: points[0].row },
        { x: points[1].col, y: points[1].row },
        { x: points[2].col, y: points[2].row },
        { x: points[3].col, y: points[3].row },
        t
      );
    }

    const row = Math.round(point.y);
    const col = Math.round(point.x);

    if (row >= 0 && row < GRID_ROWS && col >= 0 && col < GRID_COLS) {
      cells.add(`${row}-${col}`);
    }
  }

  return Array.from(cells).map(key => {
    const [row, col] = key.split('-').map(Number);
    return { row, col, intensity };
  });
}

// --- GRADIENT FILL ---

/**
 * Fill a rectangular region with a gradient
 * @param {object} region - { minRow, maxRow, minCol, maxCol }
 * @param {string} direction - 'right', 'left', 'down', 'up', 'diagonal-dr', 'diagonal-dl'
 * @returns {Array} Array of {row, col, intensity} cells
 */
export function generateGradient(region, direction) {
  const { minRow, maxRow, minCol, maxCol } = region;
  const cells = [];
  const height = maxRow - minRow;
  const width = maxCol - minCol;

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) continue;

      let t = 0; // normalized position 0-1

      switch (direction) {
        case 'right':
          t = width > 0 ? (c - minCol) / width : 0;
          break;
        case 'left':
          t = width > 0 ? (maxCol - c) / width : 0;
          break;
        case 'down':
          t = height > 0 ? (r - minRow) / height : 0;
          break;
        case 'up':
          t = height > 0 ? (maxRow - r) / height : 0;
          break;
        case 'diagonal-dr': // top-left to bottom-right
          t = (width + height) > 0 ? ((c - minCol) + (r - minRow)) / (width + height) : 0;
          break;
        case 'diagonal-dl': // top-right to bottom-left
          t = (width + height) > 0 ? ((maxCol - c) + (r - minRow)) / (width + height) : 0;
          break;
        default:
          t = width > 0 ? (c - minCol) / width : 0;
      }

      // Map t (0-1) to intensity (1-4)
      const intensity = Math.max(1, Math.min(4, Math.round(1 + t * 3)));
      cells.push({ row: r, col: c, intensity });
    }
  }

  return cells;
}

// --- MIRROR MODE ---

/**
 * Get the mirrored cell position
 * @param {number} row
 * @param {number} col
 * @param {string} axis - 'horizontal' or 'vertical'
 * @returns {{ row: number, col: number } | null}
 */
export function getMirroredCell(row, col, axis) {
  if (axis === 'horizontal') {
    const mirrorCol = GRID_COLS - 1 - col;
    if (mirrorCol >= 0 && mirrorCol < GRID_COLS && mirrorCol !== col) {
      return { row, col: mirrorCol };
    }
  } else if (axis === 'vertical') {
    const mirrorRow = GRID_ROWS - 1 - row;
    if (mirrorRow >= 0 && mirrorRow < GRID_ROWS && mirrorRow !== row) {
      return { row: mirrorRow, col };
    }
  }
  return null;
}

/**
 * Get the center line cells for mirror visualization
 * @param {string} axis - 'horizontal' or 'vertical'
 * @returns {Array} Array of {row, col}
 */
export function getMirrorCenterLine(axis) {
  const cells = [];
  if (axis === 'horizontal') {
    const centerCol = Math.floor(GRID_COLS / 2);
    for (let r = 0; r < GRID_ROWS; r++) {
      cells.push({ row: r, col: centerCol });
    }
  } else if (axis === 'vertical') {
    const centerRow = Math.floor(GRID_ROWS / 2);
    for (let c = 0; c < GRID_COLS; c++) {
      cells.push({ row: centerRow, col: c });
    }
  }
  return cells;
}

// --- STAMP TOOL ---

/**
 * Premade stamps
 */
export const PREMADE_STAMPS = {
  heart: {
    name: 'Heart',
    width: 3,
    height: 3,
    data: [
      [0, 4, 0],
      [4, 4, 4],
      [0, 4, 0],
    ],
  },
  star: {
    name: 'Star',
    width: 5,
    height: 5,
    data: [
      [0, 0, 4, 0, 0],
      [0, 3, 4, 3, 0],
      [4, 4, 4, 4, 4],
      [0, 3, 4, 3, 0],
      [0, 0, 4, 0, 0],
    ],
  },
  'arrow-right': {
    name: 'Arrow →',
    width: 5,
    height: 3,
    data: [
      [0, 0, 4, 0, 0],
      [4, 4, 4, 4, 4],
      [0, 0, 4, 0, 0],
    ],
  },
  smiley: {
    name: 'Smiley',
    width: 5,
    height: 5,
    data: [
      [0, 3, 3, 3, 0],
      [3, 0, 0, 0, 3],
      [3, 4, 0, 4, 3],
      [3, 0, 0, 0, 3],
      [0, 3, 3, 3, 0],
    ],
  },
  checkmark: {
    name: 'Check ✓',
    width: 3,
    height: 3,
    data: [
      [0, 0, 4],
      [4, 0, 3],
      [0, 4, 0],
    ],
  },
};

/**
 * Place a stamp on the grid at a given position
 * @param {Array} grid - Current grid (7x52)
 * @param {object} stamp - { data, width, height }
 * @param {number} startRow - Top-left row position
 * @param {number} startCol - Top-left col position
 * @returns {Array} New grid with stamp applied
 */
export function placeStamp(grid, stamp, startRow, startCol) {
  const newGrid = grid.map(row => [...row]);

  for (let r = 0; r < stamp.data.length; r++) {
    for (let c = 0; c < stamp.data[r].length; c++) {
      const targetRow = startRow + r;
      const targetCol = startCol + c;
      if (targetRow >= 0 && targetRow < GRID_ROWS && targetCol >= 0 && targetCol < GRID_COLS) {
        if (stamp.data[r][c] > 0) {
          newGrid[targetRow][targetCol] = stamp.data[r][c];
        }
      }
    }
  }

  return newGrid;
}

/**
 * Extract a region from the grid as a stamp
 * @param {Array} grid - Current grid
 * @param {object} region - { minRow, maxRow, minCol, maxCol }
 * @returns {object} Stamp data { data, width, height }
 */
export function extractStamp(grid, region) {
  const { minRow, maxRow, minCol, maxCol } = region;
  const height = maxRow - minRow + 1;
  const width = maxCol - minCol + 1;
  const data = [];

  for (let r = minRow; r <= maxRow; r++) {
    const row = [];
    for (let c = minCol; c <= maxCol; c++) {
      row.push(grid[r]?.[c] || 0);
    }
    data.push(row);
  }

  return { data, width, height };
}
