import React, { useState, useCallback } from 'react';
import { patternList } from '../utils/pixelArtPatterns';

const GRID_ROWS = 7;
const GRID_COLS = 52;

const COLORS = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

function emptyGrid() {
  return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));
}

function PatternPreview({ pattern }) {
  return (
    <div className="flex gap-[1px]">
      {Array.from({ length: pattern.width }, (_, col) => (
        <div key={col} className="flex flex-col gap-[1px]">
          {Array.from({ length: pattern.height }, (_, row) => {
            const level = pattern.data[row]?.[col] || 0;
            return (
              <div
                key={row}
                className="rounded-[1px]"
                style={{
                  width: '5px',
                  height: '5px',
                  backgroundColor: COLORS[level],
                  boxShadow: level > 2 ? `0 0 2px ${COLORS[level]}` : 'none',
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function GalleryModal({ onClose, onApplyGrid, currentGrid }) {
  const [selectedPattern, setSelectedPattern] = useState(null);
  const [position, setPosition] = useState(0); // Column offset for placement

  const handleApply = useCallback(() => {
    if (!selectedPattern) return;
    const grid = currentGrid ? currentGrid.map(r => [...r]) : emptyGrid();
    const pattern = patternList.find(p => p.id === selectedPattern);
    if (!pattern) return;

    // Center vertically if pattern is shorter than 7 rows
    const rowOffset = Math.floor((GRID_ROWS - pattern.height) / 2);

    for (let r = 0; r < pattern.height; r++) {
      for (let c = 0; c < pattern.width; c++) {
        const targetRow = rowOffset + r;
        const targetCol = position + c;
        if (targetRow >= 0 && targetRow < GRID_ROWS && targetCol >= 0 && targetCol < GRID_COLS) {
          if (pattern.data[r][c] > 0) {
            grid[targetRow][targetCol] = pattern.data[r][c];
          }
        }
      }
    }

    onApplyGrid(grid);
    onClose();
  }, [selectedPattern, position, currentGrid, onApplyGrid, onClose]);

  const selectedPatternData = patternList.find(p => p.id === selectedPattern);
  const maxPosition = selectedPatternData ? GRID_COLS - selectedPatternData.width : GRID_COLS - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-term-surface border border-term-border rounded-lg p-6 w-[600px] max-w-[95vw] max-h-[90vh] flex flex-col shadow-layered-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-mono text-term-green tracking-wider glow-sm">[PIXEL ART GALLERY]</h2>
          <button
            onClick={onClose}
            className="text-term-green-muted hover:text-term-green text-sm font-mono btn-press"
          >
            [X]
          </button>
        </div>

        {/* Pattern Grid */}
        <div className="flex-1 overflow-y-auto mb-4">
          <div className="grid grid-cols-3 gap-3">
            {patternList.map((pattern) => (
              <button
                key={pattern.id}
                onClick={() => setSelectedPattern(pattern.id)}
                className={`flex flex-col items-center gap-2 p-3 rounded btn-press transition-all ${
                  selectedPattern === pattern.id
                    ? 'bg-term-green/10 border border-term-green/40 box-glow-sm'
                    : 'hover:bg-term-border/40 border border-term-border/50'
                }`}
              >
                <PatternPreview pattern={pattern} />
                <span className={`text-[10px] font-mono tracking-wider uppercase ${
                  selectedPattern === pattern.id ? 'text-term-green glow-sm' : 'text-term-green-muted'
                }`}>
                  {pattern.name}
                </span>
                <span className="text-[9px] font-mono text-term-green-muted/60">
                  {pattern.width}x{pattern.height}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Position selector */}
        {selectedPattern && (
          <div className="mb-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-term-green-muted">POSITION:</span>
              <input
                type="range"
                min="0"
                max={maxPosition}
                value={position}
                onChange={(e) => setPosition(parseInt(e.target.value))}
                className="flex-1 cursor-pointer"
                aria-label="Pattern position on grid"
              />
              <span className="text-xs font-mono text-term-green-muted w-12 text-right">Col {position}</span>
            </div>
            {/* Mini preview of placement */}
            <div className="mt-2 bg-term-bg border border-term-border rounded p-2 flex justify-center">
              <div className="flex gap-[1px]">
                {Array.from({ length: GRID_COLS }, (_, col) => (
                  <div key={col} className="flex flex-col gap-[1px]">
                    {Array.from({ length: GRID_ROWS }, (_, row) => {
                      const pattern = selectedPatternData;
                      const rowOffset = Math.floor((GRID_ROWS - pattern.height) / 2);
                      const patRow = row - rowOffset;
                      const patCol = col - position;
                      let level = 0;
                      if (patRow >= 0 && patRow < pattern.height && patCol >= 0 && patCol < pattern.width) {
                        level = pattern.data[patRow][patCol] || 0;
                      }
                      return (
                        <div
                          key={row}
                          className="rounded-[0.5px]"
                          style={{
                            width: '3px',
                            height: '3px',
                            backgroundColor: COLORS[level],
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleApply}
            disabled={!selectedPattern}
            className="flex-1 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all bg-term-green/20 text-term-green border border-term-green/50 hover:bg-term-green/30 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            [PLACE ON GRID]
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 border border-transparent"
          >
            [CANCEL]
          </button>
        </div>
      </div>
    </div>
  );
}
