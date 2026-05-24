import React, { useMemo } from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;

export default function StreakPanel({ grid, onFillGaps }) {
  const stats = useMemo(() => {
    const days = [];
    for (let col = 0; col < GRID_COLS; col++) {
      for (let row = 0; row < GRID_ROWS; row++) {
        days.push(grid[row]?.[col] || 0);
      }
    }

    let longestStreak = 0;
    let currentStreak = 0;
    let currentStreakFromEnd = 0;
    let tempStreak = 0;
    let gapStart = -1;

    for (let i = 0; i < days.length; i++) {
      if (days[i] > 0) {
        tempStreak++;
        if (gapStart >= 0) {
          gapStart = -1;
        }
      } else {
        if (tempStreak > longestStreak) longestStreak = tempStreak;
        tempStreak = 0;
        if (gapStart < 0 && i > 0 && days[i - 1] > 0) {
          gapStart = i;
        }
      }
    }
    if (tempStreak > longestStreak) longestStreak = tempStreak;

    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i] > 0) {
        currentStreakFromEnd++;
      } else {
        break;
      }
    }

    let firstActive = -1;
    let lastActive = -1;
    for (let i = 0; i < days.length; i++) {
      if (days[i] > 0) {
        if (firstActive < 0) firstActive = i;
        lastActive = i;
      }
    }

    let gapDays = 0;
    if (firstActive >= 0 && lastActive >= 0) {
      for (let i = firstActive; i <= lastActive; i++) {
        if (days[i] === 0) gapDays++;
      }
    }

    const activeDays = days.filter(d => d > 0).length;

    return {
      longestStreak,
      currentStreak: currentStreakFromEnd,
      gapDays,
      activeDays,
      totalDays: days.length,
      hasGaps: gapDays > 0,
    };
  }, [grid]);

  return (
    <div className="flex flex-col gap-3 animate-fade-in">
      <h3 className="section-header">STREAK</h3>

      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col items-center p-2.5 rounded bg-term-bg border border-term-border">
          <span className="text-lg font-bold text-term-green glow-sm font-mono">{stats.longestStreak}</span>
          <span className="text-[10px] text-term-green-muted font-mono">LONGEST</span>
        </div>
        <div className="flex flex-col items-center p-2.5 rounded bg-term-bg border border-term-border">
          <span className="text-lg font-bold text-term-green glow-sm font-mono">{stats.currentStreak}</span>
          <span className="text-[10px] text-term-green-muted font-mono">CURRENT</span>
        </div>
        <div className="flex flex-col items-center p-2.5 rounded bg-term-bg border border-term-border">
          <span className="text-lg font-bold text-term-red font-mono">{stats.gapDays}</span>
          <span className="text-[10px] text-term-green-muted font-mono">GAPS</span>
        </div>
        <div className="flex flex-col items-center p-2.5 rounded bg-term-bg border border-term-border">
          <span className="text-lg font-bold text-term-green font-mono">{stats.activeDays}</span>
          <span className="text-[10px] text-term-green-muted font-mono">ACTIVE</span>
        </div>
      </div>

      {stats.hasGaps && (
        <button
          onClick={onFillGaps}
          className="flex items-center justify-center gap-2 px-3 py-2 rounded text-sm bg-term-green/5 text-term-green border border-term-green/30 hover:bg-term-green/10 hover:box-glow-sm btn-press transition-all font-mono tracking-wider"
        >
          [FILL GAPS]
        </button>
      )}

      {!stats.hasGaps && stats.activeDays > 0 && (
        <div className="flex items-center justify-center gap-2 px-3 py-2 rounded text-sm bg-term-green/5 text-term-green border border-term-green/20 font-mono tracking-wider glow-sm">
          ✓ PERFECT STREAK
        </div>
      )}
    </div>
  );
}
