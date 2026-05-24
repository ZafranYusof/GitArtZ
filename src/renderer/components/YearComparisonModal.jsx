import React, { useState, useEffect, useRef } from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;

const COLORS = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

function MiniGrid({ grid, label, stats }) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-mono text-term-green glow-sm tracking-wider">{label}</h4>
      <div className="flex gap-[1px] p-2 bg-term-bg rounded border border-term-border">
        {Array.from({ length: GRID_COLS }, (_, week) => (
          <div key={week} className="flex flex-col gap-[1px]">
            {Array.from({ length: GRID_ROWS }, (_, day) => {
              const level = grid?.[day]?.[week] || 0;
              return (
                <div
                  key={day}
                  className="rounded-[1px]"
                  style={{
                    width: '4px',
                    height: '4px',
                    backgroundColor: COLORS[level],
                    boxShadow: level > 0 ? `0 0 2px ${COLORS[level]}` : 'none',
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      {stats && (
        <div className="grid grid-cols-3 gap-2 mt-1">
          <div className="flex flex-col items-center p-1.5 bg-term-bg rounded border border-term-border">
            <span className="text-[10px] text-term-green-muted font-mono">COMMITS</span>
            <span className="text-sm text-term-green font-mono font-bold glow-sm">{stats.totalCommits}</span>
          </div>
          <div className="flex flex-col items-center p-1.5 bg-term-bg rounded border border-term-border">
            <span className="text-[10px] text-term-green-muted font-mono">ACTIVE</span>
            <span className="text-sm text-term-green font-mono font-bold glow-sm">{stats.activeDays}d</span>
          </div>
          <div className="flex flex-col items-center p-1.5 bg-term-bg rounded border border-term-border">
            <span className="text-[10px] text-term-green-muted font-mono">STREAK</span>
            <span className="text-sm text-term-green font-mono font-bold glow-sm">{stats.longestStreak}d</span>
          </div>
        </div>
      )}
    </div>
  );
}

function computeStats(grid) {
  let totalCommits = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let currentStreak = 0;

  for (let col = 0; col < GRID_COLS; col++) {
    for (let row = 0; row < GRID_ROWS; row++) {
      const level = grid?.[row]?.[col] || 0;
      if (level > 0) {
        totalCommits += level;
        activeDays++;
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }
  }

  return { totalCommits, activeDays, longestStreak };
}

export default function YearComparisonModal({ onClose, ghUsername }) {
  const [year1, setYear1] = useState(2025);
  const [year2, setYear2] = useState(2026);
  const [grid1, setGrid1] = useState(null);
  const [grid2, setGrid2] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const modalRef = useRef(null);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleCompare = async () => {
    if (!window.electronAPI || !ghUsername) {
      setError('GitHub user not detected. Run "gh auth login" first.');
      return;
    }
    if (year1 === year2) {
      setError('Pick two different years.');
      return;
    }

    setLoading(true);
    setError('');
    setGrid1(null);
    setGrid2(null);

    try {
      const [res1, res2] = await Promise.all([
        window.electronAPI.fetchHeatmap({ username: ghUsername, year: year1 }),
        window.electronAPI.fetchHeatmap({ username: ghUsername, year: year2 }),
      ]);

      if (!res1.success) {
        setError(`Failed to fetch ${year1}: ${res1.error}`);
      } else {
        setGrid1(res1.grid);
      }

      if (!res2.success) {
        setError((prev) => prev + (prev ? ' | ' : '') + `Failed to fetch ${year2}: ${res2.error}`);
      } else {
        setGrid2(res2.grid);
      }
    } catch (err) {
      setError('Unexpected error: ' + err.message);
    }

    setLoading(false);
  };

  const stats1 = grid1 ? computeStats(grid1) : null;
  const stats2 = grid2 ? computeStats(grid2) : null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 modal-backdrop" onClick={onClose}>
      <div
        ref={modalRef}
        className="modal-content rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-modal-title"
      >
        <h2 id="compare-modal-title" className="text-lg font-bold text-term-green mb-4 font-mono tracking-wider glow-md uppercase">
          {'>'} COMPARE YEARS
        </h2>

        {/* Year selectors */}
        <div className="flex items-center gap-3 mb-4">
          <select
            value={year1}
            onChange={(e) => setYear1(parseInt(e.target.value))}
            className="bg-term-bg border border-term-border rounded px-3 py-2 text-sm text-term-green font-mono focus-ring"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <span className="text-term-green-muted font-mono text-sm">vs</span>
          <select
            value={year2}
            onChange={(e) => setYear2(parseInt(e.target.value))}
            className="bg-term-bg border border-term-border rounded px-3 py-2 text-sm text-term-green font-mono focus-ring"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            onClick={handleCompare}
            disabled={loading}
            className="px-4 py-2 btn-primary text-sm rounded btn-press font-mono tracking-wider disabled:opacity-50"
          >
            {loading ? 'LOADING...' : '[COMPARE]'}
          </button>
        </div>

        {error && (
          <div className="text-xs text-term-red font-mono mb-3 p-2 bg-red-500/5 rounded border border-red-500/20">
            {error}
          </div>
        )}

        {/* Grids side by side */}
        {(grid1 || grid2) && (
          <div className="flex flex-col gap-4">
            {grid1 && <MiniGrid grid={grid1} label={`${year1}`} stats={stats1} />}
            {grid2 && <MiniGrid grid={grid2} label={`${year2}`} stats={stats2} />}

            {/* Comparison summary */}
            {stats1 && stats2 && (
              <div className="mt-2 p-3 bg-term-bg rounded border border-term-green/30">
                <h4 className="text-xs font-mono text-term-green-muted mb-2 tracking-wider">COMPARISON</h4>
                <div className="flex flex-col gap-1 text-sm font-mono">
                  <div className="flex justify-between">
                    <span className="text-term-green-muted">Commit diff:</span>
                    <span className={stats2.totalCommits >= stats1.totalCommits ? 'text-term-green glow-sm' : 'text-term-red'}>
                      {stats2.totalCommits >= stats1.totalCommits ? '+' : ''}{stats2.totalCommits - stats1.totalCommits}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-term-green-muted">Active days diff:</span>
                    <span className={stats2.activeDays >= stats1.activeDays ? 'text-term-green glow-sm' : 'text-term-red'}>
                      {stats2.activeDays >= stats1.activeDays ? '+' : ''}{stats2.activeDays - stats1.activeDays}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-term-green-muted">Streak diff:</span>
                    <span className={stats2.longestStreak >= stats1.longestStreak ? 'text-term-green glow-sm' : 'text-term-red'}>
                      {stats2.longestStreak >= stats1.longestStreak ? '+' : ''}{stats2.longestStreak - stats1.longestStreak}d
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Close */}
        <div className="flex justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-term-green-muted border border-term-border hover:bg-term-border/40 hover:text-term-green btn-press font-mono tracking-wider"
          >
            [CLOSE]
          </button>
        </div>
      </div>
    </div>
  );
}
