import React, { useCallback } from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;

export default function AutoFillPanel({ grid, onApplyAutoFill }) {
  const handleAutoFill = useCallback(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const startOfYear = new Date(currentYear, 0, 1);
    const startDay = startOfYear.getDay(); // 0=Sun

    // Calculate tomorrow's position in the grid
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const endOfYear = new Date(currentYear, 11, 31);

    // Build new grid from existing
    const newGrid = grid.map(row => [...row]);

    // For each date from tomorrow to end of year, calculate grid position
    const current = new Date(tomorrow);
    while (current <= endOfYear) {
      const dayOfYear = Math.floor((current - startOfYear) / (1000 * 60 * 60 * 24));
      const adjustedDay = dayOfYear + startDay;
      const col = Math.floor(adjustedDay / 7);
      const row = adjustedDay % 7;

      if (col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
        // Only fill empty cells
        if (newGrid[row][col] === 0) {
          const dayOfWeek = current.getDay(); // 0=Sun, 6=Sat
          const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

          // Organic pattern: weekdays more active, weekends less
          let chance = isWeekend ? 0.3 : 0.7;
          // Add some randomness
          chance += (Math.random() - 0.5) * 0.2;

          if (Math.random() < chance) {
            // Variable intensity: mostly 1-2, occasional 3-4
            const rand = Math.random();
            let intensity;
            if (isWeekend) {
              intensity = rand < 0.7 ? 1 : rand < 0.9 ? 2 : 3;
            } else {
              intensity = rand < 0.4 ? 1 : rand < 0.7 ? 2 : rand < 0.9 ? 3 : 4;
            }
            newGrid[row][col] = intensity;
          }
        }
      }

      current.setDate(current.getDate() + 1);
    }

    onApplyAutoFill(newGrid);
  }, [grid, onApplyAutoFill]);

  // Count how many future empty cells exist
  const now = new Date();
  const currentYear = now.getFullYear();
  const startOfYear = new Date(currentYear, 0, 1);
  const startDay = startOfYear.getDay();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const endOfYear = new Date(currentYear, 11, 31);

  let emptyCells = 0;
  const current = new Date(tomorrow);
  while (current <= endOfYear) {
    const dayOfYear = Math.floor((current - startOfYear) / (1000 * 60 * 60 * 24));
    const adjustedDay = dayOfYear + startDay;
    const col = Math.floor(adjustedDay / 7);
    const row = adjustedDay % 7;
    if (col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
      if (grid[row]?.[col] === 0) emptyCells++;
    }
    current.setDate(current.getDate() + 1);
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] text-term-green-muted font-mono leading-relaxed">
        Fill future dates with organic random pattern. Respects weekday/weekend patterns. Won't overwrite existing cells.
      </p>
      <div className="flex items-center gap-2 text-[10px] font-mono">
        <span className="text-term-green-muted">Empty future cells:</span>
        <span className="text-term-green glow-sm">{emptyCells}</span>
      </div>
      <button
        onClick={handleAutoFill}
        disabled={emptyCells === 0}
        className="self-start px-3 py-1.5 text-xs btn-primary rounded btn-press font-mono tracking-wider disabled:opacity-30 disabled:cursor-not-allowed"
      >
        [AUTO-FILL]
      </button>
    </div>
  );
}
