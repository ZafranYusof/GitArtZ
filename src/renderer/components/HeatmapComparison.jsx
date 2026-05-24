import React from 'react';

const COLORS = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

const GLOW_COLORS = {
  0: 'none',
  1: '0 0 2px rgba(14, 68, 41, 0.4)',
  2: '0 0 3px rgba(0, 109, 50, 0.4)',
  3: '0 0 5px rgba(38, 166, 65, 0.5)',
  4: '0 0 7px rgba(57, 211, 83, 0.5)',
};

export default function HeatmapComparison({ currentGrid, realGrid, zoomLevel = 10 }) {
  const cellSize = Math.max(6, zoomLevel - 3);
  const gap = Math.max(1, Math.floor(cellSize / 5));

  const renderGrid = (grid, label) => (
    <div className="flex flex-col items-center">
      <span className="text-[10px] text-term-green-muted font-mono mb-1.5 uppercase tracking-wider">{label}</span>
      <div className="flex select-none" style={{ gap: `${gap}px` }}>
        {Array.from({ length: 52 }, (_, week) => (
          <div key={week} className="flex flex-col" style={{ gap: `${gap}px` }}>
            {Array.from({ length: 7 }, (_, day) => {
              const level = grid[day]?.[week] || 0;
              return (
                <div
                  key={`${week}-${day}`}
                  className="rounded-[2px]"
                  style={{
                    backgroundColor: COLORS[level],
                    width: `${cellSize}px`,
                    height: `${cellSize}px`,
                    boxShadow: GLOW_COLORS[level],
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4 p-4 rounded bg-term-surface border border-term-border animate-fade-in"
      style={{ boxShadow: '0 0 10px rgba(0, 255, 65, 0.1)' }}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-term-green font-mono tracking-wider glow-sm">COMPARISON</h3>
      </div>
      <div className="flex flex-col gap-3">
        {renderGrid(realGrid, 'CURRENT (REAL)')}
        {renderGrid(currentGrid, 'PLANNED (AFTER PUSH)')}
      </div>
      {/* Legend */}
      <div className="flex items-center justify-center gap-1.5">
        <span className="text-[9px] text-term-green-muted font-mono">LESS</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className="rounded-[2px]"
            style={{
              backgroundColor: COLORS[level],
              width: `${cellSize}px`,
              height: `${cellSize}px`,
              boxShadow: GLOW_COLORS[level],
            }}
          />
        ))}
        <span className="text-[9px] text-term-green-muted font-mono">MORE</span>
      </div>
    </div>
  );
}
