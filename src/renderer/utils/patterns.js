/**
 * Pre-made pattern library.
 * Each pattern is a 7x52 grid (grid[row][col] = 0-4).
 */

const GRID_ROWS = 7;
const GRID_COLS = 52;

function emptyGrid() {
  return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));
}

// Heart pattern (centered)
function generateHeart() {
  const grid = emptyGrid();
  const heart = [
    [0,1,1,0,0,1,1,0,0],
    [1,1,1,1,1,1,1,1,0],
    [1,1,1,1,1,1,1,1,0],
    [1,1,1,1,1,1,1,1,0],
    [0,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,0,0,0],
    [0,0,0,1,1,0,0,0,0],
  ];
  const startCol = Math.floor((GRID_COLS - 9) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (heart[r][c]) grid[r][startCol + c] = 4;
    }
  }
  return grid;
}

// Star pattern
function generateStar() {
  const grid = emptyGrid();
  const star = [
    [0,0,0,1,0,0,0],
    [0,0,1,1,1,0,0],
    [1,1,1,1,1,1,1],
    [0,1,1,1,1,1,0],
    [0,1,1,1,1,1,0],
    [0,1,0,0,0,1,0],
    [1,0,0,0,0,0,1],
  ];
  const startCol = Math.floor((GRID_COLS - 7) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if (star[r][c]) grid[r][startCol + c] = 4;
    }
  }
  return grid;
}

// Wave pattern (spans full width)
function generateWave() {
  const grid = emptyGrid();
  for (let col = 0; col < GRID_COLS; col++) {
    const wave1 = Math.round(3 + 2 * Math.sin(col * 0.3));
    const wave2 = Math.round(3 + 2 * Math.sin(col * 0.3 + 2));
    const minR = Math.min(wave1, wave2);
    const maxR = Math.max(wave1, wave2);
    for (let row = minR; row <= maxR && row < GRID_ROWS; row++) {
      if (row >= 0) grid[row][col] = 3;
    }
    if (wave1 >= 0 && wave1 < GRID_ROWS) grid[wave1][col] = 4;
  }
  return grid;
}

// Checkerboard pattern
function generateCheckerboard() {
  const grid = emptyGrid();
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      grid[row][col] = (row + col) % 2 === 0 ? 3 : 1;
    }
  }
  return grid;
}

// Diagonal stripes
function generateDiagonal() {
  const grid = emptyGrid();
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const diag = (row + col) % 6;
      if (diag < 3) grid[row][col] = 4 - diag;
    }
  }
  return grid;
}

// Border/frame pattern
function generateFrame() {
  const grid = emptyGrid();
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      if (row === 0 || row === GRID_ROWS - 1 || col === 0 || col === GRID_COLS - 1) {
        grid[row][col] = 4;
      } else if (row === 1 || row === GRID_ROWS - 2 || col === 1 || col === GRID_COLS - 2) {
        grid[row][col] = 2;
      }
    }
  }
  return grid;
}

// Skull pattern
function generateSkull() {
  const grid = emptyGrid();
  const skull = [
    [0,1,1,1,1,1,0],
    [1,1,1,1,1,1,1],
    [1,0,0,1,0,0,1],
    [1,1,1,1,1,1,1],
    [0,1,0,1,0,1,0],
    [0,1,1,1,1,1,0],
    [0,0,1,0,1,0,0],
  ];
  const startCol = Math.floor((GRID_COLS - 7) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if (skull[r][c]) grid[r][startCol + c] = 4;
    }
  }
  return grid;
}

// Fire pattern
function generateFire() {
  const grid = emptyGrid();
  const fireIntensity = [
    [0,0,0,4,0,0,0],
    [0,0,4,4,0,3,0],
    [0,3,4,4,4,3,0],
    [0,2,3,4,4,3,2],
    [1,2,3,4,3,3,2],
    [1,1,2,3,3,2,1],
    [0,1,1,2,2,1,0],
  ];
  const startCol = Math.floor((GRID_COLS - 7) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      if (fireIntensity[r][c]) grid[r][startCol + c] = fireIntensity[r][c];
    }
  }
  return grid;
}

// Rocket pattern
function generateRocket() {
  const grid = emptyGrid();
  const rocketIntensity = [
    [0,0,4,0,0],
    [0,4,4,4,0],
    [0,3,4,3,0],
    [3,3,4,3,3],
    [2,3,3,3,2],
    [0,2,0,2,0],
    [1,0,0,0,1],
  ];
  const startCol = Math.floor((GRID_COLS - 5) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 5; c++) {
      if (rocketIntensity[r][c]) grid[r][startCol + c] = rocketIntensity[r][c];
    }
  }
  return grid;
}

// Gradient fade (left to right, dark to bright)
function generateGradient() {
  const grid = emptyGrid();
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const level = Math.min(4, Math.floor((col / GRID_COLS) * 5));
      grid[row][col] = level;
    }
  }
  return grid;
}

// Cross pattern
function generateCross() {
  const grid = emptyGrid();
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      if (row === 3) grid[row][col] = 4; // horizontal center
      if (col === 25 || col === 26) grid[row][col] = 4; // vertical center
    }
  }
  // Add glow around cross
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      if (grid[row][col] === 0) {
        if ((row === 2 || row === 4) && col >= 2 && col <= 49) grid[row][col] = 2;
        if ((col === 24 || col === 27)) grid[row][col] = 2;
      }
    }
  }
  return grid;
}

// Diamond pattern
function generateDiamond() {
  const grid = emptyGrid();
  const centerRow = 3;
  const centerCol = 25;
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const dist = Math.abs(row - centerRow) + Math.abs(col - centerCol) * 0.3;
      if (dist < 2) grid[row][col] = 4;
      else if (dist < 3) grid[row][col] = 3;
      else if (dist < 4) grid[row][col] = 2;
      else if (dist < 5) grid[row][col] = 1;
    }
  }
  return grid;
}

// Arrow pattern (pointing right)
function generateArrow() {
  const grid = emptyGrid();
  // Shaft
  for (let col = 5; col < 40; col++) {
    grid[3][col] = 4;
    grid[2][col] = 2;
    grid[4][col] = 2;
  }
  // Arrowhead
  const headStart = 38;
  for (let i = 0; i < 7; i++) {
    const row = i;
    const tipCol = headStart + (3 - Math.abs(3 - i)) * 2;
    for (let col = headStart; col <= tipCol && col < GRID_COLS; col++) {
      grid[row][col] = 4;
    }
  }
  return grid;
}

// Pacman pattern
function generatePacman() {
  const grid = emptyGrid();
  const centerRow = 3;
  const centerCol = 20;
  const radius = 3;
  
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const dy = row - centerRow;
      const dx = (col - centerCol) * 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist <= radius) {
        // Mouth opening (right side, rows 2-4)
        const angle = Math.atan2(dy, col - centerCol);
        if (Math.abs(angle) < 0.6 && col > centerCol) continue;
        
        grid[row][col] = 4;
      }
    }
  }
  
  // Eye
  grid[1][centerCol + 1] = 0;
  
  // Dots
  for (let i = 0; i < 5; i++) {
    const dotCol = centerCol + 10 + i * 4;
    if (dotCol < GRID_COLS) {
      grid[3][dotCol] = 3;
    }
  }
  
  return grid;
}

// Invader (space invader) pattern
function generateInvader() {
  const grid = emptyGrid();
  const invader = [
    [0,0,1,0,0,0,0,0,1,0,0],
    [0,0,0,1,0,0,0,1,0,0,0],
    [0,0,1,1,1,1,1,1,1,0,0],
    [0,1,1,0,1,1,1,0,1,1,0],
    [1,1,1,1,1,1,1,1,1,1,1],
    [1,0,1,1,1,1,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,1,0,1],
  ];
  const startCol = Math.floor((GRID_COLS - 11) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 11; c++) {
      if (invader[r][c]) grid[r][startCol + c] = 4;
    }
  }
  return grid;
}

// DNA helix pattern
function generateDNA() {
  const grid = emptyGrid();
  for (let col = 0; col < GRID_COLS; col++) {
    const y1 = Math.round(3 + 2.5 * Math.sin(col * 0.25));
    const y2 = Math.round(3 - 2.5 * Math.sin(col * 0.25));
    if (y1 >= 0 && y1 < GRID_ROWS) grid[y1][col] = 4;
    if (y2 >= 0 && y2 < GRID_ROWS) grid[y2][col] = 4;
    // Cross bars every 4 cols
    if (col % 4 === 0) {
      const minY = Math.min(y1, y2);
      const maxY = Math.max(y1, y2);
      for (let r = minY + 1; r < maxY; r++) {
        if (r >= 0 && r < GRID_ROWS) grid[r][col] = 2;
      }
    }
  }
  return grid;
}

// Matrix rain pattern
function generateMatrix() {
  const grid = emptyGrid();
  // Use seeded positions for consistency
  const dropCols = [2,5,8,11,14,17,20,23,26,29,32,35,38,41,44,47,50,1,7,13,19,25,31,37,43,49];
  for (const col of dropCols) {
    if (col >= GRID_COLS) continue;
    const startRow = (col * 3) % 3;
    const length = 3 + (col * 7) % 4;
    for (let r = startRow; r < Math.min(startRow + length, GRID_ROWS); r++) {
      const distFromTop = r - startRow;
      grid[r][col] = Math.min(4, 4 - distFromTop);
      if (grid[r][col] < 1) grid[r][col] = 1;
    }
  }
  return grid;
}

// --- ANIMATED / MOTION PATTERNS ---

// Animated Wave — sine wave oscillating with intensity gradient across 52 weeks
function generateAnimatedWave() {
  const grid = emptyGrid();
  for (let col = 0; col < GRID_COLS; col++) {
    const center = 3 + 2.5 * Math.sin(col * 0.18);
    for (let row = 0; row < GRID_ROWS; row++) {
      const dist = Math.abs(row - center);
      if (dist < 0.5) grid[row][col] = 4;
      else if (dist < 1.2) grid[row][col] = 3;
      else if (dist < 2.0) grid[row][col] = 2;
      else if (dist < 2.8) grid[row][col] = 1;
    }
  }
  return grid;
}

// Snake — zigzags left to right filling cells
function generateSnake() {
  const grid = emptyGrid();
  let row = 0;
  let direction = 1; // 1 = down, -1 = up
  for (let col = 0; col < GRID_COLS; col++) {
    grid[row][col] = 4;
    // Trail behind with lower intensity
    if (col > 0) {
      const prevRow = row - direction;
      if (prevRow >= 0 && prevRow < GRID_ROWS && grid[prevRow][col] === 0) {
        grid[prevRow][col] = 1;
      }
    }
    // Fill the path between rows when changing
    const nextRow = row + direction;
    if (nextRow < 0 || nextRow >= GRID_ROWS) {
      direction *= -1;
      // Fill current row with trail
      if (col + 1 < GRID_COLS) {
        grid[row][col] = 4;
      }
    } else {
      row = nextRow;
    }
  }
  // Add fading trail
  for (let col = 0; col < GRID_COLS; col++) {
    for (let r = 0; r < GRID_ROWS; r++) {
      if (grid[r][col] === 4) {
        // Add glow around snake body
        if (r > 0 && grid[r-1][col] === 0) grid[r-1][col] = 1;
        if (r < GRID_ROWS-1 && grid[r+1][col] === 0) grid[r+1][col] = 1;
      }
    }
  }
  return grid;
}

// Loading Bar — progressively fills left to right with increasing intensity
function generateLoadingBar() {
  const grid = emptyGrid();
  for (let col = 0; col < GRID_COLS; col++) {
    const progress = col / GRID_COLS;
    const intensity = Math.min(4, Math.floor(progress * 5));
    // Bar occupies rows 2-4 (center)
    for (let row = 2; row <= 4; row++) {
      grid[row][col] = intensity || 1;
    }
    // Border rows 1 and 5
    if (intensity > 0) {
      grid[1][col] = Math.max(1, intensity - 2);
      grid[5][col] = Math.max(1, intensity - 2);
    }
  }
  // Add percentage markers
  const markers = [13, 26, 39]; // 25%, 50%, 75%
  for (const m of markers) {
    grid[0][m] = 2;
    grid[6][m] = 2;
  }
  return grid;
}

// Heartbeat/EKG — flat line with periodic spikes
function generateHeartbeat() {
  const grid = emptyGrid();
  const baseline = 3; // middle row
  // Draw baseline
  for (let col = 0; col < GRID_COLS; col++) {
    grid[baseline][col] = 2;
  }
  // EKG spike pattern repeats every ~13 columns
  const spikePattern = [0, 0, 1, -2, 3, -1, 1, 0, 0, 0, 0, 0, 0];
  for (let beat = 0; beat < 4; beat++) {
    const startCol = 3 + beat * 13;
    for (let i = 0; i < spikePattern.length; i++) {
      const col = startCol + i;
      if (col >= GRID_COLS) break;
      const offset = spikePattern[i];
      if (offset !== 0) {
        const spikeRow = baseline - offset;
        if (spikeRow >= 0 && spikeRow < GRID_ROWS) {
          grid[spikeRow][col] = 4;
          // Connect to baseline
          const minR = Math.min(baseline, spikeRow);
          const maxR = Math.max(baseline, spikeRow);
          for (let r = minR; r <= maxR; r++) {
            if (grid[r][col] < 3) grid[r][col] = 3;
          }
        }
      }
      grid[baseline][col] = 4;
    }
  }
  return grid;
}

// Rain — drops falling at different positions across weeks
function generateRain() {
  const grid = emptyGrid();
  // Seeded rain drops for consistency
  const seeds = [3,7,10,14,18,21,24,28,31,35,38,42,45,49,1,5,12,16,20,27,33,39,44,48,51];
  for (const col of seeds) {
    if (col >= GRID_COLS) continue;
    // Each drop starts at a different row based on column
    const startRow = (col * 5) % GRID_ROWS;
    const length = 2 + (col * 3) % 3;
    for (let i = 0; i < length; i++) {
      const r = (startRow + i) % GRID_ROWS;
      grid[r][col] = 4 - i;
      if (grid[r][col] < 1) grid[r][col] = 1;
    }
  }
  // Add splash at bottom
  for (const col of seeds) {
    if (col >= GRID_COLS) continue;
    const startRow = (col * 5) % GRID_ROWS;
    const endRow = (startRow + 2 + (col * 3) % 3 - 1) % GRID_ROWS;
    if (endRow === GRID_ROWS - 1) {
      if (col > 0 && grid[GRID_ROWS-1][col-1] === 0) grid[GRID_ROWS-1][col-1] = 1;
      if (col < GRID_COLS-1 && grid[GRID_ROWS-1][col+1] === 0) grid[GRID_ROWS-1][col+1] = 1;
    }
  }
  return grid;
}

// Fireworks — burst patterns at 3-4 points across the year
function generateFireworks() {
  const grid = emptyGrid();
  const bursts = [
    { col: 8, row: 2 },
    { col: 22, row: 4 },
    { col: 36, row: 1 },
    { col: 46, row: 3 },
  ];
  for (const burst of bursts) {
    // Center
    if (burst.row >= 0 && burst.row < GRID_ROWS && burst.col >= 0 && burst.col < GRID_COLS) {
      grid[burst.row][burst.col] = 4;
    }
    // Explosion rays
    const rays = [
      [-1,-2],[-1,-1],[-1,0],[-1,1],[-1,2],
      [0,-3],[0,-2],[0,2],[0,3],
      [1,-2],[1,-1],[1,0],[1,1],[1,2],
      [-2,-1],[-2,0],[-2,1],
      [2,-1],[2,0],[2,1],
      [-3,0],[3,0],
    ];
    for (const [dr, dc] of rays) {
      const r = burst.row + dr;
      const c = burst.col + dc;
      if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) {
        const dist = Math.abs(dr) + Math.abs(dc);
        const intensity = Math.max(1, 4 - dist);
        grid[r][c] = Math.max(grid[r][c], intensity);
      }
    }
  }
  return grid;
}

// Game of Life — a recognizable snapshot of Conway's Game of Life
function generateGameOfLife() {
  const grid = emptyGrid();
  // Seed with known patterns: glider, blinker, block, beehive, pulsar fragment
  // Glider at top-left area
  const gliders = [
    { r: 0, c: 2 }, { r: 1, c: 3 }, { r: 2, c: 1 }, { r: 2, c: 2 }, { r: 2, c: 3 },
  ];
  for (const { r, c } of gliders) {
    grid[r][c + 3] = 4;
  }
  // Block (still life)
  grid[1][15] = 3; grid[1][16] = 3; grid[2][15] = 3; grid[2][16] = 3;
  // Blinker (oscillator)
  grid[3][22] = 4; grid[3][23] = 4; grid[3][24] = 4;
  // Beehive
  grid[1][30] = 3; grid[1][31] = 3;
  grid[0][31] = 2; grid[2][31] = 2;
  grid[0][32] = 3; grid[2][32] = 3;
  grid[1][33] = 3;
  // Glider gun fragment
  const gun = [
    [3,38],[3,39],[4,38],[4,39],
    [3,42],[4,42],[5,42],[2,43],[6,43],
    [1,44],[7,44],[3,45],[4,45],[5,45],
    [4,46],
  ];
  for (const [r, c] of gun) {
    if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) {
      grid[r][c] = 4;
    }
  }
  // Toad (oscillator)
  grid[4][10] = 3; grid[4][11] = 3; grid[4][12] = 3;
  grid[5][9] = 3; grid[5][10] = 3; grid[5][11] = 3;
  // Random live cells for texture
  const extras = [[0,48],[1,47],[2,49],[5,50],[6,48],[0,20],[6,35],[5,28]];
  for (const [r, c] of extras) {
    if (r < GRID_ROWS && c < GRID_COLS) grid[r][c] = 2;
  }
  return grid;
}

// Bouncing Ball — ball bounces up and down across weeks
function generateBouncingBall() {
  const grid = emptyGrid();
  const amplitude = 2.5;
  const frequency = 0.2;
  for (let col = 0; col < GRID_COLS; col++) {
    // Absolute value of sine creates bounce effect
    const bounce = Math.abs(Math.sin(col * frequency));
    const ballRow = Math.round(GRID_ROWS - 1 - bounce * (GRID_ROWS - 2));
    // Ball (2x1 with glow)
    if (ballRow >= 0 && ballRow < GRID_ROWS) {
      grid[ballRow][col] = 4;
      if (ballRow > 0) grid[ballRow - 1][col] = 2;
      if (ballRow < GRID_ROWS - 1) grid[ballRow + 1][col] = 2;
    }
    // Ground line
    grid[GRID_ROWS - 1][col] = 1;
    // Shadow when ball is high
    if (ballRow < GRID_ROWS - 2) {
      grid[GRID_ROWS - 1][col] = 2;
    }
  }
  return grid;
}

// Spiral — expanding spiral pattern
function generateSpiral() {
  const grid = emptyGrid();
  const centerRow = 3;
  const centerCol = 26;
  // Draw spiral using parametric equations
  for (let t = 0; t < 200; t++) {
    const angle = t * 0.15;
    const radius = t * 0.08;
    const row = Math.round(centerRow + radius * Math.sin(angle));
    const col = Math.round(centerCol + radius * 2 * Math.cos(angle));
    if (row >= 0 && row < GRID_ROWS && col >= 0 && col < GRID_COLS) {
      const intensity = Math.max(1, 4 - Math.floor(t / 50));
      grid[row][col] = Math.max(grid[row][col], intensity);
    }
  }
  return grid;
}

// Matrix Rain — animated falling code columns (distinct from static Matrix)
function generateMatrixRain() {
  const grid = emptyGrid();
  // Columns activate progressively left to right
  for (let col = 0; col < GRID_COLS; col++) {
    // Each column has a "head" that moves down based on column position
    const phase = (col * 3) % 10;
    const headRow = (col + phase) % (GRID_ROWS + 3);
    for (let row = 0; row < GRID_ROWS; row++) {
      const distFromHead = headRow - row;
      if (distFromHead >= 0 && distFromHead < 5) {
        if (distFromHead === 0) grid[row][col] = 4;
        else if (distFromHead === 1) grid[row][col] = 3;
        else if (distFromHead === 2) grid[row][col] = 2;
        else grid[row][col] = 1;
      }
    }
    // Some columns are "off" for variety
    if (col % 5 === 3) {
      for (let row = 0; row < GRID_ROWS; row++) {
        grid[row][col] = 0;
      }
    }
  }
  return grid;
}

// --- SEASONAL PATTERNS ---

// Fireworks / New Year
function generateNewYear() {
  const grid = emptyGrid();
  // "2026" text in center using simple pixel numbers
  const digits = [
    // 2
    [[1,1,1],[0,0,1],[1,1,1],[1,0,0],[1,1,1]],
    // 0
    [[1,1,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
    // 2
    [[1,1,1],[0,0,1],[1,1,1],[1,0,0],[1,1,1]],
    // 6
    [[1,1,1],[1,0,0],[1,1,1],[1,0,1],[1,1,1]],
  ];
  const startCol = 17;
  for (let d = 0; d < 4; d++) {
    const digit = digits[d];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if (digit[r][c]) {
          const gr = r + 1;
          const gc = startCol + d * 5 + c;
          if (gr < GRID_ROWS && gc < GRID_COLS) grid[gr][gc] = 4;
        }
      }
    }
  }
  // Add firework bursts around
  const bursts = [[0, 5], [0, 45], [6, 10], [6, 40]];
  for (const [br, bc] of bursts) {
    if (br < GRID_ROWS && bc < GRID_COLS) grid[br][bc] = 3;
    if (bc - 1 >= 0) grid[br][bc - 1] = 2;
    if (bc + 1 < GRID_COLS) grid[br][bc + 1] = 2;
  }
  return grid;
}

// Hearts (February)
function generateHearts() {
  const grid = emptyGrid();
  const heart = [
    [0,1,0,1,0],
    [1,1,1,1,1],
    [1,1,1,1,1],
    [0,1,1,1,0],
    [0,0,1,0,0],
  ];
  // Place 3 hearts across
  const positions = [5, 22, 40];
  const intensities = [4, 3, 4];
  for (let p = 0; p < positions.length; p++) {
    const startCol = positions[p];
    const intensity = intensities[p];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (heart[r][c]) {
          const gr = r + 1;
          const gc = startCol + c;
          if (gr < GRID_ROWS && gc < GRID_COLS) grid[gr][gc] = intensity;
        }
      }
    }
  }
  return grid;
}

// Flowers / Spring (March-April)
function generateFlowers() {
  const grid = emptyGrid();
  const flower = [
    [0,1,0],
    [1,1,1],
    [0,1,0],
    [0,1,0],
    [0,1,0],
  ];
  const positions = [4, 12, 20, 28, 36, 44];
  for (let p = 0; p < positions.length; p++) {
    const col = positions[p];
    const petalIntensity = (p % 2 === 0) ? 4 : 3;
    // Petals
    grid[0][col] = petalIntensity;
    grid[1][col - 1] = petalIntensity;
    grid[1][col] = 4; // center
    grid[1][col + 1] = petalIntensity;
    grid[2][col] = petalIntensity;
    // Stem
    for (let r = 3; r < GRID_ROWS; r++) {
      grid[r][col] = 2;
    }
    // Leaf
    if (col + 1 < GRID_COLS) grid[4][col + 1] = 1;
  }
  return grid;
}

// Sun and Waves (May-June)
function generateSunWaves() {
  const grid = emptyGrid();
  // Sun in top-left
  const sunCenter = { r: 1, c: 5 };
  grid[sunCenter.r][sunCenter.c] = 4;
  const sunRays = [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
  for (const [dr, dc] of sunRays) {
    const r = sunCenter.r + dr;
    const c = sunCenter.c + dc;
    if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) grid[r][c] = 3;
  }
  // Waves at bottom
  for (let col = 0; col < GRID_COLS; col++) {
    const waveRow = Math.round(5 + Math.sin(col * 0.4) * 0.8);
    if (waveRow >= 0 && waveRow < GRID_ROWS) grid[waveRow][col] = 3;
    if (waveRow + 1 < GRID_ROWS) grid[waveRow + 1][col] = 2;
  }
  return grid;
}

// Palm Trees (July-August)
function generatePalmTrees() {
  const grid = emptyGrid();
  const treePositions = [10, 26, 42];
  for (const tc of treePositions) {
    // Trunk
    for (let r = 3; r < GRID_ROWS; r++) {
      if (tc < GRID_COLS) grid[r][tc] = 2;
    }
    // Leaves spreading out
    const leaves = [[-2,-3],[-2,-2],[-1,-2],[-1,-1],[0,-1],[-2,3],[-2,2],[-1,2],[-1,1],[0,1],[-3,0],[-2,0]];
    for (const [dr, dc] of leaves) {
      const r = 3 + dr;
      const c = tc + dc;
      if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) {
        grid[r][c] = Math.abs(dc) <= 1 ? 4 : 3;
      }
    }
  }
  return grid;
}

// Halloween / Skull (September-October)
function generateHalloween() {
  const grid = emptyGrid();
  // Pumpkin/Jack-o-lantern
  const pumpkin = [
    [0,0,1,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,1,0],
    [0,1,0,1,1,1,0,1,0],
    [0,1,1,1,1,1,1,1,0],
    [0,1,0,1,0,1,0,1,0],
    [0,1,1,0,0,0,1,1,0],
    [0,0,1,1,1,1,1,0,0],
  ];
  const startCol = Math.floor((GRID_COLS - 9) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (pumpkin[r][c]) {
        grid[r][startCol + c] = (r === 2 || r === 4 || r === 5) ? 3 : 4;
      }
    }
  }
  // Bats on sides
  const bat = [[0,1,0,1,0],[1,1,1,1,1],[0,0,1,0,0]];
  const batPositions = [5, 42];
  for (const bc of batPositions) {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        if (bat[r][c] && bc + c < GRID_COLS) grid[r][bc + c] = 2;
      }
    }
  }
  return grid;
}

// Christmas Tree (November-December)
function generateChristmasTree() {
  const grid = emptyGrid();
  // Star on top
  grid[0][25] = 4;
  grid[0][26] = 4;
  // Tree layers
  const layers = [
    { row: 1, start: 24, end: 27 },
    { row: 2, start: 23, end: 28 },
    { row: 3, start: 22, end: 29 },
    { row: 4, start: 21, end: 30 },
    { row: 5, start: 22, end: 29 },
  ];
  for (const layer of layers) {
    for (let c = layer.start; c <= layer.end; c++) {
      if (c < GRID_COLS) grid[layer.row][c] = 3;
    }
  }
  // Ornaments (brighter spots)
  grid[2][24] = 4; grid[2][27] = 4;
  grid[3][23] = 4; grid[3][26] = 4; grid[3][28] = 4;
  grid[4][22] = 4; grid[4][25] = 4; grid[4][29] = 4;
  // Trunk
  grid[6][25] = 2; grid[6][26] = 2;
  return grid;
}

// Snowflake (December)
function generateSnowflake() {
  const grid = emptyGrid();
  const center = { r: 3, c: 25 };
  // Main axes
  for (let i = -3; i <= 3; i++) {
    const r = center.r + i;
    const c = center.c + i;
    const c2 = center.c - i;
    if (r >= 0 && r < GRID_ROWS) {
      grid[r][center.c] = 4; // vertical
      if (c >= 0 && c < GRID_COLS) grid[center.r][c] = 4; // horizontal
    }
    // Diagonals
    if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) grid[r][c] = 3;
    if (r >= 0 && r < GRID_ROWS && c2 >= 0 && c2 < GRID_COLS) grid[r][c2] = 3;
  }
  // Branch tips
  const tips = [[-2,-3],[-2,3],[2,-3],[2,3],[-1,-2],[-1,2],[1,-2],[1,2]];
  for (const [dr, dc] of tips) {
    const r = center.r + dr;
    const c = center.c + dc;
    if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) grid[r][c] = 2;
  }
  return grid;
}

// --- NEW PATTERNS ---

// Sword pattern
function generateSword() {
  const grid = emptyGrid();
  const centerCol = 25;
  for (let r = 0; r < 5; r++) {
    grid[r][centerCol] = 4;
    if (r > 0 && r < 4) { grid[r][centerCol-1] = 2; grid[r][centerCol+1] = 2; }
  }
  for (let c = centerCol-3; c <= centerCol+3; c++) { if (c >= 0 && c < GRID_COLS) grid[5][c] = 4; }
  grid[6][centerCol] = 3;
  return grid;
}

// Crown pattern
function generateCrown() {
  const grid = emptyGrid();
  const crown = [
    [0,1,0,1,0,1,0,1,0],
    [0,1,1,1,1,1,1,1,0],
    [0,1,1,1,1,1,1,1,0],
    [1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1],
    [0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0],
  ];
  const startCol = Math.floor((GRID_COLS - 9) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (crown[r][c]) grid[r][startCol + c] = r < 2 ? 4 : 3;
    }
  }
  grid[0][startCol+1] = 4; grid[0][startCol+3] = 4; grid[0][startCol+5] = 4; grid[0][startCol+7] = 4;
  return grid;
}

// Music notes
function generateMusic() {
  const grid = emptyGrid();
  const notePositions = [5, 13, 21, 29, 37, 45];
  for (let i = 0; i < notePositions.length; i++) {
    const col = notePositions[i];
    const baseRow = (i % 2 === 0) ? 5 : 4;
    grid[baseRow][col] = 4; grid[baseRow][col+1] = 4;
    for (let r = baseRow - 3; r < baseRow; r++) { if (r >= 0) grid[r][col+1] = 3; }
    if (baseRow - 3 >= 0 && col+2 < GRID_COLS) grid[baseRow-3][col+2] = 2;
    if (baseRow - 2 >= 0 && col+2 < GRID_COLS) grid[baseRow-2][col+2] = 2;
  }
  for (let col = 0; col < GRID_COLS; col++) {
    if (grid[2][col] === 0) grid[2][col] = 1;
    if (grid[4][col] === 0) grid[4][col] = 1;
    if (grid[6][col] === 0) grid[6][col] = 1;
  }
  return grid;
}

// Lightning bolt
function generateLightning() {
  const grid = emptyGrid();
  const bolts = [12, 26, 40];
  for (const startCol of bolts) {
    const path = [[0,2],[0,3],[1,2],[1,1],[2,1],[2,0],[3,0],[3,1],[3,2],[3,3],[4,3],[4,4],[5,4],[5,5],[6,5]];
    for (const [r, c] of path) {
      const gc = startCol + c;
      if (r < GRID_ROWS && gc < GRID_COLS) grid[r][gc] = 4;
    }
    for (const [r, c] of path) {
      const gc = startCol + c;
      if (gc-1 >= 0 && grid[r][gc-1] === 0) grid[r][gc-1] = 1;
      if (gc+1 < GRID_COLS && grid[r][gc+1] === 0) grid[r][gc+1] = 1;
    }
  }
  return grid;
}

// Mountain landscape
function generateMountains() {
  const grid = emptyGrid();
  const peaks = [{col: 10, height: 6}, {col: 20, height: 5}, {col: 32, height: 7}, {col: 44, height: 5}];
  for (const peak of peaks) {
    for (let r = GRID_ROWS - 1; r >= GRID_ROWS - peak.height && r >= 0; r--) {
      const width = (GRID_ROWS - 1 - r);
      for (let c = peak.col - width; c <= peak.col + width; c++) {
        if (c >= 0 && c < GRID_COLS && grid[r][c] === 0) {
          const distFromPeak = Math.abs(c - peak.col);
          grid[r][c] = Math.max(1, 4 - distFromPeak);
        }
      }
    }
  }
  for (const peak of peaks) {
    if (GRID_ROWS - peak.height >= 0) grid[GRID_ROWS - peak.height][peak.col] = 4;
    if (GRID_ROWS - peak.height + 1 < GRID_ROWS) {
      grid[GRID_ROWS - peak.height + 1][peak.col] = 4;
      if (peak.col-1 >= 0) grid[GRID_ROWS - peak.height + 1][peak.col-1] = 4;
      if (peak.col+1 < GRID_COLS) grid[GRID_ROWS - peak.height + 1][peak.col+1] = 4;
    }
  }
  return grid;
}

// Cityscape skyline
function generateCityscape() {
  const grid = emptyGrid();
  const buildings = [
    {col: 3, width: 3, height: 5}, {col: 7, width: 2, height: 3},
    {col: 10, width: 4, height: 6}, {col: 15, width: 2, height: 4},
    {col: 18, width: 3, height: 7}, {col: 22, width: 2, height: 3},
    {col: 25, width: 4, height: 5}, {col: 30, width: 2, height: 4},
    {col: 33, width: 3, height: 6}, {col: 37, width: 2, height: 3},
    {col: 40, width: 4, height: 5}, {col: 45, width: 3, height: 7},
    {col: 49, width: 2, height: 4},
  ];
  for (const b of buildings) {
    for (let r = GRID_ROWS - 1; r >= GRID_ROWS - b.height && r >= 0; r--) {
      for (let c = b.col; c < b.col + b.width && c < GRID_COLS; c++) {
        grid[r][c] = (r === GRID_ROWS - b.height) ? 4 : 3;
      }
    }
    for (let r = GRID_ROWS - b.height + 1; r < GRID_ROWS - 1; r += 2) {
      for (let c = b.col; c < b.col + b.width && c < GRID_COLS; c += 2) {
        if (grid[r][c] === 3) grid[r][c] = 4;
      }
    }
  }
  return grid;
}

// Cat silhouette
function generateCat() {
  const grid = emptyGrid();
  const cat = [
    [1,0,0,0,0,0,1,0,0],
    [1,1,0,0,0,1,1,0,0],
    [1,1,1,1,1,1,1,0,0],
    [1,0,1,1,1,0,1,0,0],
    [1,1,1,1,1,1,1,0,0],
    [0,1,1,1,1,1,0,0,0],
    [0,0,1,0,1,0,0,1,1],
  ];
  const startCol = Math.floor((GRID_COLS - 9) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (cat[r][c]) grid[r][startCol + c] = 4;
    }
  }
  grid[5][startCol+7] = 3; grid[5][startCol+8] = 3; grid[6][startCol+7] = 3;
  return grid;
}

// Tetris blocks
function generateTetris() {
  const grid = emptyGrid();
  const pieces = [
    {shape: [[1,1,1],[0,1,0]], col: 3, row: 0, level: 4},
    {shape: [[1,0],[1,0],[1,1]], col: 10, row: 1, level: 3},
    {shape: [[0,1,1],[1,1,0]], col: 16, row: 3, level: 4},
    {shape: [[1,1],[1,1]], col: 22, row: 4, level: 3},
    {shape: [[1,1,1,1]], col: 28, row: 2, level: 4},
    {shape: [[1,1,0],[0,1,1]], col: 35, row: 0, level: 3},
    {shape: [[0,1],[0,1],[1,1]], col: 41, row: 2, level: 4},
    {shape: [[0,1],[1,1],[0,1]], col: 47, row: 1, level: 3},
  ];
  for (const piece of pieces) {
    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (piece.shape[r][c]) {
          const gr = piece.row + r; const gc = piece.col + c;
          if (gr < GRID_ROWS && gc < GRID_COLS) grid[gr][gc] = piece.level;
        }
      }
    }
  }
  for (let c = 0; c < GRID_COLS; c++) grid[GRID_ROWS-1][c] = 1;
  return grid;
}

// Smiley face
function generateSmiley() {
  const grid = emptyGrid();
  const face = [
    [0,0,1,1,1,1,1,0,0],
    [0,1,1,1,1,1,1,1,0],
    [1,1,0,1,1,1,0,1,1],
    [1,1,1,1,1,1,1,1,1],
    [1,0,1,1,1,1,1,0,1],
    [0,1,0,1,1,1,0,1,0],
    [0,0,1,1,1,1,1,0,0],
  ];
  const startCol = Math.floor((GRID_COLS - 9) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (face[r][c]) grid[r][startCol + c] = 4;
    }
  }
  grid[2][startCol+2] = 0; grid[2][startCol+6] = 0;
  grid[4][startCol+1] = 0; grid[5][startCol+2] = 0; grid[5][startCol+6] = 0; grid[4][startCol+7] = 0;
  return grid;
}

// Yin Yang
function generateYinYang() {
  const grid = emptyGrid();
  const centerR = 3, centerC = 25;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const dy = r - centerR; const dx = (c - centerC) * 0.45;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist <= 3.2) grid[r][c] = c <= centerC ? 4 : 2;
    }
  }
  grid[1][centerC-1] = 2; grid[1][centerC] = 2;
  grid[5][centerC] = 4; grid[5][centerC+1] = 4;
  for (let r = 0; r < GRID_ROWS; r++) {
    const c = centerC + Math.round(Math.sin(r * 0.9) * 1.5);
    if (c >= 0 && c < GRID_COLS) grid[r][c] = 3;
  }
  return grid;
}

// Mushroom (Mario)
function generateMushroom() {
  const grid = emptyGrid();
  const mush = [
    [0,0,1,1,1,1,1,0,0],
    [0,1,4,4,1,4,4,1,0],
    [1,4,4,4,1,4,4,4,1],
    [1,1,1,1,1,1,1,1,1],
    [0,1,0,1,1,1,0,1,0],
    [0,1,0,1,1,1,0,1,0],
    [0,0,1,1,0,1,1,0,0],
  ];
  const startCol = Math.floor((GRID_COLS - 9) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (mush[r][c] === 1) grid[r][startCol + c] = 3;
      else if (mush[r][c] === 4) grid[r][startCol + c] = 4;
    }
  }
  return grid;
}

// Radar / concentric rings
function generateRadar() {
  const grid = emptyGrid();
  const centerR = 3, centerC = 25;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const dy = r - centerR; const dx = (c - centerC) * 0.35;
      const dist = Math.sqrt(dx*dx + dy*dy);
      const ring = Math.floor(dist) % 4;
      if (ring === 0) grid[r][c] = 4;
      else if (ring === 1) grid[r][c] = 2;
      else if (ring === 2) grid[r][c] = 1;
    }
  }
  for (let r = 0; r <= centerR; r++) {
    for (let c = centerC; c < GRID_COLS; c++) {
      if (grid[r][c] > 0) grid[r][c] = Math.min(4, grid[r][c] + 1);
    }
  }
  return grid;
}

// Gamepad controller
function generateGamepad() {
  const grid = emptyGrid();
  const pad = [
    [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0],
    [0,1,1,0,1,0,1,1,1,0,1,0,1,1,0],
    [0,1,0,1,1,1,0,1,0,1,0,1,0,1,0],
    [1,1,1,0,1,0,1,1,1,0,1,0,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
  ];
  const startCol = Math.floor((GRID_COLS - 15) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 15; c++) {
      if (pad[r][c]) grid[r][startCol + c] = (r >= 2 && r <= 4) ? 4 : 3;
    }
  }
  return grid;
}

// Coffee cup
function generateCoffee() {
  const grid = emptyGrid();
  const cup = [
    [0,1,0,1,0,1,0,0,0],
    [0,0,0,0,0,0,0,0,0],
    [1,1,1,1,1,1,1,1,0],
    [1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1],
    [0,1,1,1,1,1,1,0,1],
    [0,0,1,1,1,1,0,0,0],
  ];
  const startCol = Math.floor((GRID_COLS - 9) / 2);
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 9; c++) {
      if (cup[r][c]) {
        if (r === 0) grid[r][startCol + c] = 2;
        else if (r >= 2 && r <= 4 && c >= 1 && c <= 6) grid[r][startCol + c] = 4;
        else grid[r][startCol + c] = 3;
      }
    }
  }
  return grid;
}

// Planet with ring
function generatePlanet() {
  const grid = emptyGrid();
  const centerR = 3, centerC = 25;
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const dy = r - centerR; const dx = (c - centerC) * 0.5;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist <= 2.2) grid[r][c] = 4;
      else if (dist <= 2.8) grid[r][c] = 3;
    }
  }
  for (let i = -8; i <= 8; i++) {
    const c = centerC + i;
    const r = centerR + Math.round(i * 0.25);
    if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS && grid[r][c] === 0) grid[r][c] = 2;
    const r2 = r + 1;
    if (r2 >= 0 && r2 < GRID_ROWS && c >= 0 && c < GRID_COLS && grid[r2][c] === 0) grid[r2][c] = 1;
  }
  return grid;
}

export const patterns = {
  heart: generateHeart(),
  star: generateStar(),
  skull: generateSkull(),
  wave: generateWave(),
  checkerboard: generateCheckerboard(),
  diagonal: generateDiagonal(),
  frame: generateFrame(),
  cross: generateCross(),
  diamond: generateDiamond(),
  arrow: generateArrow(),
  pacman: generatePacman(),
  fire: generateFire(),
  rocket: generateRocket(),
  invader: generateInvader(),
  dna: generateDNA(),
  matrix: generateMatrix(),
  gradient: generateGradient(),
  // Animated / Motion patterns
  animatedWave: generateAnimatedWave(),
  snake: generateSnake(),
  loadingBar: generateLoadingBar(),
  heartbeat: generateHeartbeat(),
  rain: generateRain(),
  fireworks: generateFireworks(),
  gameOfLife: generateGameOfLife(),
  bouncingBall: generateBouncingBall(),
  spiral: generateSpiral(),
  matrixRain: generateMatrixRain(),
  // Seasonal patterns
  newYear: generateNewYear(),
  hearts: generateHearts(),
  flowers: generateFlowers(),
  sunWaves: generateSunWaves(),
  palmTrees: generatePalmTrees(),
  halloween: generateHalloween(),
  christmasTree: generateChristmasTree(),
  snowflake: generateSnowflake(),
  // New patterns
  sword: generateSword(),
  crown: generateCrown(),
  music: generateMusic(),
  lightning: generateLightning(),
  mountains: generateMountains(),
  cityscape: generateCityscape(),
  cat: generateCat(),
  tetris: generateTetris(),
  smiley: generateSmiley(),
  yinYang: generateYinYang(),
  mushroom: generateMushroom(),
  radar: generateRadar(),
  gamepad: generateGamepad(),
  coffee: generateCoffee(),
  planet: generatePlanet(),
};

export const patternNames = {
  heart: '❤️ Heart',
  star: '⭐ Star',
  skull: '💀 Skull',
  wave: '🌊 Wave',
  checkerboard: '♟️ Checkerboard',
  diagonal: '📐 Diagonal',
  frame: '🖼️ Frame',
  cross: '✝️ Cross',
  diamond: '💎 Diamond',
  arrow: '➡️ Arrow',
  pacman: '👾 Pacman',
  fire: '🔥 Fire',
  rocket: '🚀 Rocket',
  invader: '👽 Invader',
  dna: '🧬 DNA',
  matrix: '💊 Matrix',
  gradient: '🌈 Gradient',
  // Animated / Motion patterns
  animatedWave: '🌊 Animated Wave',
  snake: '🐍 Snake',
  loadingBar: '📊 Loading Bar',
  heartbeat: '💓 Heartbeat',
  rain: '🌧️ Rain',
  fireworks: '🎆 Fireworks',
  gameOfLife: '🦠 Game of Life',
  bouncingBall: '⚽ Bouncing Ball',
  spiral: '🌀 Spiral',
  matrixRain: '💚 Matrix Rain',
  // Seasonal patterns
  newYear: '🎆 New Year 2026',
  hearts: '💕 Hearts',
  flowers: '🌸 Flowers',
  sunWaves: '☀️ Sun & Waves',
  palmTrees: '🌴 Palm Trees',
  halloween: '🎃 Halloween',
  christmasTree: '🎄 Christmas Tree',
  snowflake: '❄️ Snowflake',
  // New patterns
  sword: '⚔️ Sword',
  crown: '👑 Crown',
  music: '🎵 Music Notes',
  lightning: '⚡ Lightning',
  mountains: '🏔️ Mountains',
  cityscape: '🌃 Cityscape',
  cat: '🐱 Cat',
  tetris: '🧱 Tetris',
  smiley: '😊 Smiley',
  yinYang: '☯️ Yin Yang',
  mushroom: '🍄 Mushroom',
  radar: '📡 Radar',
  gamepad: '🎮 Gamepad',
  coffee: '☕ Coffee',
  planet: '🪐 Planet',
};

// Seasonal suggestions by month
export const seasonalPatterns = {
  0: ['newYear', 'fireworks', 'snowflake'],       // January
  1: ['hearts'],                                    // February
  2: ['flowers'],                                   // March
  3: ['flowers', 'rain'],                           // April
  4: ['sunWaves', 'flowers'],                       // May
  5: ['sunWaves', 'wave'],                          // June
  6: ['palmTrees', 'sunWaves'],                     // July
  7: ['palmTrees', 'wave'],                         // August
  8: ['halloween', 'skull'],                        // September
  9: ['halloween', 'skull', 'fire'],                // October
  10: ['christmasTree', 'snowflake'],               // November
  11: ['christmasTree', 'snowflake', 'newYear'],    // December
};
