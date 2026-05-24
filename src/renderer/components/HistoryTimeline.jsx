import React, { useRef, useEffect } from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;

const COLORS = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

function MiniGrid({ grid, isActive, onClick }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cellSize = 2;
    const gap = 1;
    const width = GRID_COLS * (cellSize + gap);
    const height = GRID_ROWS * (cellSize + gap);
    canvas.width = width;
    canvas.height = height;

    ctx.fillStyle = '#0a0f0a';
    ctx.fillRect(0, 0, width, height);

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const level = grid[row]?.[col] || 0;
        ctx.fillStyle = COLORS[level];
        ctx.fillRect(col * (cellSize + gap), row * (cellSize + gap), cellSize, cellSize);
      }
    }
  }, [grid]);

  return (
    <div
      onClick={onClick}
      className={`flex-shrink-0 cursor-pointer rounded p-1 btn-press transition-all ${
        isActive
          ? 'ring-1 ring-term-green bg-term-green/10 scale-110 box-glow-sm'
          : 'hover:ring-1 hover:ring-term-border opacity-70 hover:opacity-100'
      }`}
      title={isActive ? 'Current state' : 'Click to restore'}
    >
      <canvas ref={canvasRef} className="rounded-sm" style={{ width: '104px', height: '21px' }} />
    </div>
  );
}

export default function HistoryTimeline({ history, historyIndex, onRestore }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const activeEl = container.children[historyIndex];
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, [historyIndex]);

  if (history.length === 0) return null;

  const visibleHistory = history.slice(-20);
  const offset = Math.max(0, history.length - 20);

  return (
    <div className="w-full max-w-4xl mt-4 animate-fade-in">
      <div className="flex items-center gap-2 mb-2">
        <h3 className="label-uppercase">HISTORY</h3>
        <span className="text-[10px] text-term-green-muted font-mono">
          {historyIndex + 1}/{history.length}
        </span>
      </div>
      <div className="relative">
        {/* Timeline track */}
        <div className="absolute top-1/2 left-0 right-0 h-px bg-term-border -translate-y-1/2 z-0" />
        {/* Thumbnails */}
        <div
          ref={scrollRef}
          className="flex gap-2 overflow-x-auto pb-2 pt-1 px-1 relative z-10"
          style={{ scrollbarWidth: 'thin' }}
        >
          {visibleHistory.map((gridState, i) => {
            const actualIndex = offset + i;
            return (
              <MiniGrid
                key={actualIndex}
                grid={gridState}
                isActive={actualIndex === historyIndex}
                onClick={() => onRestore(actualIndex)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
