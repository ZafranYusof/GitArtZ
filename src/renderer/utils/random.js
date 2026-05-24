/**
 * Generate a random contribution grid with organic-looking patterns.
 * intensity: 'low' | 'medium' | 'high'
 * Returns grid[row][col] where value is 0-4.
 */
export function generateRandomGrid(intensity = 'medium') {
  const GRID_ROWS = 7;
  const GRID_COLS = 52;

  const intensityConfig = {
    low: { fillChance: 0.25, maxLevel: 2 },
    medium: { fillChance: 0.45, maxLevel: 3 },
    high: { fillChance: 0.7, maxLevel: 4 },
  };

  const config = intensityConfig[intensity] || intensityConfig.medium;
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));

  // Generate base noise
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      if (Math.random() < config.fillChance) {
        grid[row][col] = Math.ceil(Math.random() * config.maxLevel);
      }
    }
  }

  // Add some organic clusters - make nearby cells more likely to be filled
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      if (grid[row][col] > 0) {
        // Spread to neighbors with lower probability
        const neighbors = [
          [row - 1, col], [row + 1, col],
          [row, col - 1], [row, col + 1],
        ];
        for (const [nr, nc] of neighbors) {
          if (nr >= 0 && nr < GRID_ROWS && nc >= 0 && nc < GRID_COLS) {
            if (grid[nr][nc] === 0 && Math.random() < 0.3) {
              grid[nr][nc] = Math.ceil(Math.random() * Math.max(1, config.maxLevel - 1));
            }
          }
        }
      }
    }
  }

  // Simulate weekday bias (less activity on weekends - rows 0 and 6)
  for (let col = 0; col < GRID_COLS; col++) {
    if (Math.random() < 0.4) {
      grid[0][col] = Math.max(0, grid[0][col] - 1); // Sunday
    }
    if (Math.random() < 0.3) {
      grid[6][col] = Math.max(0, grid[6][col] - 1); // Saturday
    }
  }

  return grid;
}
