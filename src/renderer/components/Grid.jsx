import React, { useState, useRef, useCallback } from 'react';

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

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Grid({ grid, onCellClick, onCellDrag, onDragEnd, selectedYears, zoomLevel = 12, commitMultiplier = 2, eraserMode = false, excludedCells = {}, onCellErase, selectMode = false, selection, onSelectionStart, onSelectionMove, onSelectionEnd, mirrorMode = false, mirrorAxis = 'horizontal', curveMode = false, curvePoints = [], stampMode = false, activeStamp = null }) {
  const [isDragging, setIsDragging] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  const [paintedCell, setPaintedCell] = useState(null);
  const [selectionDrag, setSelectionDrag] = useState(null);
  const gridRef = useRef(null);

  const cellSize = zoomLevel;
  const gap = Math.max(2, Math.floor(zoomLevel / 4));

  const getDateForCell = useCallback((row, col) => {
    const year = selectedYears[0] || 2026;
    const jan1 = new Date(year, 0, 1);
    const day = jan1.getDay();
    const startOffset = day === 0 ? 0 : -(day);
    const date = new Date(year, 0, 1 + startOffset + col * 7 + row);
    return date;
  }, [selectedYears]);

  const formatDate = (date) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const handleMouseDown = (row, col, e) => {
    e.preventDefault();
    if (selectMode) {
      setSelectionDrag({ startRow: row, startCol: col, endRow: row, endCol: col });
      if (onSelectionStart) onSelectionStart(row, col);
      return;
    }
    setIsDragging(true);
    setPaintedCell(`${row}-${col}`);
    if (eraserMode && onCellErase) {
      onCellErase(row, col);
    } else {
      onCellClick(row, col);
    }
    setTimeout(() => setPaintedCell(null), 300);
  };

  const handleMouseEnter = (row, col, e) => {
    const date = getDateForCell(row, col);
    const level = grid[row]?.[col] || 0;
    const commits = level * commitMultiplier;
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      text: `${formatDate(date)}`,
      subtext: `${commits} commit${commits !== 1 ? 's' : ''} (Level ${level})`,
      x: rect.left + rect.width / 2,
      y: rect.top - 8,
    });

    if (selectMode && selectionDrag) {
      setSelectionDrag(prev => ({ ...prev, endRow: row, endCol: col }));
      if (onSelectionMove) onSelectionMove(row, col);
      return;
    }

    if (isDragging) {
      if (eraserMode && onCellErase) {
        onCellErase(row, col);
      } else {
        onCellDrag(row, col);
      }
    }
  };

  const handleMouseLeave = () => {
    setTooltip(null);
  };

  const handleMouseUp = () => {
    if (selectMode && selectionDrag) {
      if (onSelectionEnd) onSelectionEnd(selectionDrag);
      setSelectionDrag(null);
      return;
    }
    if (isDragging) {
      setIsDragging(false);
      onDragEnd();
    }
  };

  const monthLabels = [];
  for (let i = 0; i < 12; i++) {
    const weekPos = Math.floor((i / 12) * 52);
    monthLabels.push({ label: MONTHS[i], pos: weekPos });
  }

  // Check if grid is empty
  const isEmpty = grid.every(row => row.every(cell => cell === 0));

  // Compute selection bounds for rendering
  const getSelectionBounds = () => {
    if (selection) return selection;
    if (!selectionDrag) return null;
    const { startRow, startCol, endRow, endCol } = selectionDrag;
    return {
      minRow: Math.min(startRow, endRow),
      maxRow: Math.max(startRow, endRow),
      minCol: Math.min(startCol, endCol),
      maxCol: Math.max(startCol, endCol),
    };
  };

  const selBounds = getSelectionBounds();

  const isCellSelected = (row, col) => {
    if (!selBounds) return false;
    return row >= selBounds.minRow && row <= selBounds.maxRow &&
           col >= selBounds.minCol && col <= selBounds.maxCol;
  };

  return (
    <div
      className={`animate-fade-in relative grid-container grid-bg-paper p-4 rounded ${selectMode ? 'cursor-crosshair' : ''}`}
      ref={gridRef}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => { handleMouseUp(); setTooltip(null); }}
    >
      {/* Tooltip */}
      {tooltip && !selectMode && (
        <div
          className="fixed z-50 px-3 py-2 bg-term-surface border border-term-border rounded text-xs text-term-green pointer-events-none whitespace-nowrap shadow-layered-lg font-mono"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -100%)',
            boxShadow: '0 0 10px rgba(0, 255, 65, 0.2)',
          }}
        >
          <div className="font-medium glow-sm">{tooltip.text}</div>
          <div className="text-term-green-muted">{tooltip.subtext}</div>
        </div>
      )}

      {/* Empty state */}
      {isEmpty && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20">
          <div className="text-4xl mb-3 glow-lg font-mono text-term-green">{'>'}_</div>
          <p className="text-sm text-term-green font-mono glow-sm">CANVAS EMPTY</p>
          <p className="text-xs text-term-green-muted mt-1 font-mono">Select mode from sidebar to begin</p>
        </div>
      )}

      {/* Select mode indicator */}
      {selectMode && !selBounds && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-8 z-20">
          <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-1 rounded border border-blue-500/30 font-mono">
            DRAG TO SELECT
          </span>
        </div>
      )}

      {/* Month labels */}
      <div className="flex ml-8 mb-1.5 relative h-4">
        {monthLabels.map((m, i) => (
          <span
            key={i}
            className="text-[10px] text-term-green-muted absolute font-mono tracking-wider"
            style={{ left: `${m.pos * (cellSize + gap)}px` }}
          >
            {m.label}
          </span>
        ))}
      </div>

      <div className="flex gap-0">
        {/* Day labels */}
        <div className="flex flex-col mr-2 justify-center" style={{ gap: `${gap}px` }}>
          {DAYS.map((day, i) => (
            <span
              key={i}
              className="text-[10px] text-term-green-muted flex items-center font-mono"
              style={{ height: `${cellSize}px`, visibility: i % 2 === 1 ? 'visible' : 'hidden' }}
            >
              {day}
            </span>
          ))}
        </div>

        {/* Grid cells */}
        <div className="flex select-none relative" style={{ gap: `${gap}px` }}>
          {Array.from({ length: 52 }, (_, week) => (
            <div key={week} className="flex flex-col" style={{ gap: `${gap}px` }}>
              {Array.from({ length: 7 }, (_, day) => {
                const level = grid[day]?.[week] || 0;
                const isPainted = paintedCell === `${day}-${week}`;
                const isSelected = isCellSelected(day, week);
                const isCurvePoint = curveMode && curvePoints.some(p => p.row === day && p.col === week);
                const isMirrorLine = mirrorMode && (
                  (mirrorAxis === 'horizontal' && week === Math.floor(52 / 2)) ||
                  (mirrorAxis === 'vertical' && day === Math.floor(7 / 2))
                );
                return (
                  <div
                    key={`${week}-${day}`}
                    className={`rounded-[2px] cell-transition cursor-pointer relative ${isPainted ? 'cell-paint' : ''} ${eraserMode ? 'hover:ring-1 hover:ring-red-400/60' : ''} ${selectMode ? '!cursor-crosshair' : ''} ${curveMode ? '!cursor-cell' : ''} ${stampMode ? '!cursor-copy' : ''}`}
                    style={{
                      backgroundColor: excludedCells[`${day}-${week}`] ? '#1a0a0a' : COLORS[level],
                      width: `${cellSize}px`,
                      height: `${cellSize}px`,
                      border: isCurvePoint
                        ? '1px solid rgba(245, 158, 11, 0.9)'
                        : excludedCells[`${day}-${week}`]
                          ? '1px solid rgba(255,51,51,0.6)'
                          : isSelected
                            ? '1px solid rgba(96,165,250,0.8)'
                            : isMirrorLine
                              ? '1px solid rgba(168, 85, 247, 0.4)'
                              : level > 0
                                ? '1px solid transparent'
                                : '1px solid rgba(26, 58, 26, 0.3)',
                      boxShadow: isCurvePoint
                        ? '0 0 6px rgba(245, 158, 11, 0.6)'
                        : excludedCells[`${day}-${week}`]
                          ? '0 0 4px rgba(255,51,51,0.3)'
                          : isSelected
                            ? '0 0 6px rgba(96,165,250,0.4)'
                            : isMirrorLine
                              ? '0 0 4px rgba(168, 85, 247, 0.2)'
                              : GLOW_COLORS[level],
                    }}
                    onMouseDown={(e) => handleMouseDown(day, week, e)}
                    onMouseEnter={(e) => handleMouseEnter(day, week, e)}
                    onMouseLeave={handleMouseLeave}
                  >
                    {excludedCells[`${day}-${week}`] && (
                      <span
                        className="absolute inset-0 flex items-center justify-center text-term-red font-bold pointer-events-none font-mono"
                        style={{ fontSize: `${Math.max(7, cellSize - 4)}px`, lineHeight: 1 }}
                      >
                        ×
                      </span>
                    )}
                    {isCurvePoint && (
                      <span
                        className="absolute inset-0 flex items-center justify-center text-amber-400 font-bold pointer-events-none"
                        style={{ fontSize: `${Math.max(6, cellSize - 4)}px`, lineHeight: 1 }}
                      >
                        •
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end mt-3 gap-1.5">
        <span className="text-[10px] text-term-green-muted mr-1 font-mono">LESS</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className="rounded-[2px] transition-transform hover:scale-125"
            style={{
              backgroundColor: COLORS[level],
              width: `${cellSize}px`,
              height: `${cellSize}px`,
              boxShadow: GLOW_COLORS[level],
              border: level === 0 ? '1px solid rgba(26, 58, 26, 0.3)' : 'none',
            }}
          />
        ))}
        <span className="text-[10px] text-term-green-muted ml-1 font-mono">MORE</span>
      </div>
    </div>
  );
}
