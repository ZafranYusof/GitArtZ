import React, { useState, useCallback, useEffect, useRef } from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;

const COLORS = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

const GLOW_COLORS = {
  0: 'none',
  1: '0 0 3px rgba(14, 68, 41, 0.5)',
  2: '0 0 4px rgba(0, 109, 50, 0.5)',
  3: '0 0 6px rgba(38, 166, 65, 0.5)',
  4: '0 0 8px rgba(57, 211, 83, 0.6)',
};

function emptyGrid() {
  return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));
}

function cloneGrid(grid) {
  return grid.map(row => [...row]);
}

// Count alive neighbors (toroidal wrap)
function countNeighbors(grid, row, col) {
  let count = 0;
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = (row + dr + GRID_ROWS) % GRID_ROWS;
      const c = (col + dc + GRID_COLS) % GRID_COLS;
      if (grid[r][c] > 0) count++;
    }
  }
  return count;
}

// Compute next generation using Conway's rules
function nextGeneration(grid) {
  const next = emptyGrid();
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const neighbors = countNeighbors(grid, r, c);
      const alive = grid[r][c] > 0;
      if (alive) {
        // Alive cell survives with 2-3 neighbors
        next[r][c] = (neighbors === 2 || neighbors === 3) ? Math.min(4, grid[r][c] + 1) : 0;
      } else {
        // Dead cell becomes alive with exactly 3 neighbors
        next[r][c] = neighbors === 3 ? 2 : 0;
      }
    }
  }
  return next;
}

export default function GameOfLifeModal({ initialGrid, onClose, onApplyGrid }) {
  const [grid, setGrid] = useState(() => {
    // Convert initial grid: any cell > 0 = alive (set to level 3)
    const g = cloneGrid(initialGrid);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (g[r][c] > 0) g[r][c] = 3;
      }
    }
    return g;
  });
  const [originalGrid] = useState(() => cloneGrid(initialGrid));
  const [playing, setPlaying] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [speed, setSpeed] = useState(200); // ms between generations
  const intervalRef = useRef(null);

  // Step forward one generation
  const step = useCallback(() => {
    setGrid(prev => {
      const next = nextGeneration(prev);
      return next;
    });
    setGeneration(prev => prev + 1);
  }, []);

  // Play/pause loop
  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        step();
      }, speed);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, speed, step]);

  const handleCellClick = useCallback((row, col) => {
    if (playing) return; // Only toggle when paused
    setGrid(prev => {
      const next = cloneGrid(prev);
      next[row][col] = prev[row][col] > 0 ? 0 : 3;
      return next;
    });
  }, [playing]);

  const handleReset = useCallback(() => {
    setPlaying(false);
    setGeneration(0);
    const g = cloneGrid(originalGrid);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (g[r][c] > 0) g[r][c] = 3;
      }
    }
    setGrid(g);
  }, [originalGrid]);

  const handleClear = useCallback(() => {
    setPlaying(false);
    setGeneration(0);
    setGrid(emptyGrid());
  }, []);

  const handleRandomize = useCallback(() => {
    setPlaying(false);
    setGeneration(0);
    const g = emptyGrid();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        g[r][c] = Math.random() < 0.3 ? 3 : 0;
      }
    }
    setGrid(g);
  }, []);

  const handleApply = useCallback(() => {
    // Convert alive cells to intensity levels for the main grid
    const output = cloneGrid(grid);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (output[r][c] > 0) {
          output[r][c] = Math.min(4, Math.max(1, output[r][c]));
        }
      }
    }
    onApplyGrid(output);
    onClose();
  }, [grid, onApplyGrid, onClose]);

  // Count alive cells
  const aliveCount = grid.reduce((sum, row) => sum + row.filter(c => c > 0).length, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-term-surface border border-term-border rounded-lg p-6 max-w-[95vw] shadow-layered-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-mono text-term-green tracking-wider glow-sm">[GAME OF LIFE]</h2>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-term-green-muted">GEN: <span className="text-term-green glow-sm">{generation}</span></span>
            <span className="text-xs font-mono text-term-green-muted">ALIVE: <span className="text-term-green glow-sm">{aliveCount}</span></span>
            <button
              onClick={onClose}
              className="text-term-green-muted hover:text-term-green text-sm font-mono btn-press"
            >
              [X]
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="bg-term-bg border border-term-border rounded p-3 mb-4">
          <div className="flex gap-[2px] justify-center">
            {Array.from({ length: GRID_COLS }, (_, col) => (
              <div key={col} className="flex flex-col gap-[2px]">
                {Array.from({ length: GRID_ROWS }, (_, row) => {
                  const level = grid[row]?.[col] || 0;
                  return (
                    <div
                      key={row}
                      className={`rounded-[2px] cursor-pointer transition-all ${!playing ? 'hover:scale-125' : ''}`}
                      style={{
                        width: '10px',
                        height: '10px',
                        backgroundColor: COLORS[level],
                        boxShadow: GLOW_COLORS[level],
                        border: level > 0 ? '1px solid transparent' : '1px solid rgba(26, 58, 26, 0.3)',
                      }}
                      onClick={() => handleCellClick(row, col)}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <button
            onClick={() => setPlaying(!playing)}
            className={`px-3 py-2 rounded text-xs font-mono tracking-wider btn-press transition-all border ${
              playing
                ? 'bg-term-green/20 text-term-green border-term-green/50'
                : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-term-border'
            }`}
          >
            {playing ? '[PAUSE]' : '[PLAY]'}
          </button>
          <button
            onClick={step}
            disabled={playing}
            className="px-3 py-2 rounded text-xs font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 hover:text-term-green border border-term-border disabled:opacity-30 disabled:cursor-not-allowed"
          >
            [STEP]
          </button>
          <button
            onClick={handleReset}
            className="px-3 py-2 rounded text-xs font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 hover:text-term-green border border-term-border"
          >
            [RESET]
          </button>
          <button
            onClick={handleClear}
            className="px-3 py-2 rounded text-xs font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 hover:text-term-green border border-term-border"
          >
            [CLEAR]
          </button>
          <button
            onClick={handleRandomize}
            className="px-3 py-2 rounded text-xs font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 hover:text-term-green border border-term-border"
          >
            [RANDOM]
          </button>
        </div>

        {/* Speed slider */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs font-mono text-term-green-muted">SPEED:</span>
          <input
            type="range"
            min="50"
            max="500"
            step="25"
            value={550 - speed}
            onChange={(e) => setSpeed(550 - parseInt(e.target.value))}
            className="flex-1 cursor-pointer"
            aria-label="Simulation speed"
          />
          <span className="text-xs font-mono text-term-green-muted w-14 text-right">{speed}ms</span>
        </div>

        {/* Info */}
        <div className="text-xs font-mono text-term-green-muted mb-4 leading-relaxed">
          {!playing && <span>Click cells to toggle alive/dead. </span>}
          <span>Rules: alive with 2-3 neighbors survives, dead with 3 neighbors born. Edges wrap.</span>
        </div>

        {/* Apply button */}
        <div className="flex gap-2">
          <button
            onClick={handleApply}
            className="flex-1 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all bg-term-green/20 text-term-green border border-term-green/50 hover:bg-term-green/30"
          >
            [APPLY TO GRID]
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 border border-transparent"
          >
            [EXIT]
          </button>
        </div>
      </div>
    </div>
  );
}
