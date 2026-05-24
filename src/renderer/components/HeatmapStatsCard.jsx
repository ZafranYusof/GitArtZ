import React, { useMemo } from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function HeatmapStatsCard({ grid }) {
  const stats = useMemo(() => {
    const dayTotals = Array(7).fill(0);
    const monthTotals = Array(12).fill(0);
    let totalCommits = 0;
    let activeDays = 0;
    const totalDays = GRID_ROWS * GRID_COLS;

    for (let col = 0; col < GRID_COLS; col++) {
      for (let row = 0; row < GRID_ROWS; row++) {
        const level = grid?.[row]?.[col] || 0;
        if (level > 0) {
          totalCommits += level;
          activeDays++;
          dayTotals[row] += level;
          // Approximate month: each month ~4.33 weeks
          const monthIdx = Math.min(11, Math.floor(col / 4.33));
          monthTotals[monthIdx] += level;
        }
      }
    }

    const busiestDayIdx = dayTotals.indexOf(Math.max(...dayTotals));
    const busiestMonthIdx = monthTotals.indexOf(Math.max(...monthTotals));
    const avgPerActiveDay = activeDays > 0 ? (totalCommits / activeDays).toFixed(1) : 0;
    const fillPercent = ((activeDays / totalDays) * 100).toFixed(1);

    return {
      busiestDay: DAY_NAMES[busiestDayIdx],
      busiestDayCount: dayTotals[busiestDayIdx],
      busiestMonth: MONTH_NAMES[busiestMonthIdx],
      busiestMonthCount: monthTotals[busiestMonthIdx],
      avgPerActiveDay,
      activeDays,
      totalDays,
      fillPercent,
      totalCommits,
    };
  }, [grid]);

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-1.5">
        {/* Busiest day */}
        <div className="flex flex-col p-1.5 bg-term-bg rounded border border-term-border">
          <span className="text-[9px] text-term-green-muted font-mono tracking-wider">BUSIEST DAY</span>
          <span className="text-xs text-term-green font-mono font-bold glow-sm">{stats.busiestDay}</span>
          <span className="text-[9px] text-term-green-muted font-mono">{stats.busiestDayCount} total</span>
        </div>

        {/* Busiest month */}
        <div className="flex flex-col p-1.5 bg-term-bg rounded border border-term-border">
          <span className="text-[9px] text-term-green-muted font-mono tracking-wider">BUSIEST MONTH</span>
          <span className="text-xs text-term-green font-mono font-bold glow-sm">{stats.busiestMonth}</span>
          <span className="text-[9px] text-term-green-muted font-mono">{stats.busiestMonthCount} total</span>
        </div>

        {/* Avg per active day */}
        <div className="flex flex-col p-1.5 bg-term-bg rounded border border-term-border">
          <span className="text-[9px] text-term-green-muted font-mono tracking-wider">AVG/ACTIVE DAY</span>
          <span className="text-xs text-term-green font-mono font-bold glow-sm">{stats.avgPerActiveDay}</span>
        </div>

        {/* Active vs total */}
        <div className="flex flex-col p-1.5 bg-term-bg rounded border border-term-border">
          <span className="text-[9px] text-term-green-muted font-mono tracking-wider">ACTIVE DAYS</span>
          <span className="text-xs text-term-green font-mono font-bold glow-sm">{stats.activeDays}/{stats.totalDays}</span>
        </div>
      </div>

      {/* Fill percentage bar */}
      <div className="flex flex-col gap-1">
        <div className="flex justify-between text-[9px] font-mono">
          <span className="text-term-green-muted">GRID FILLED</span>
          <span className="text-term-green glow-sm">{stats.fillPercent}%</span>
        </div>
        <div className="w-full bg-term-bg rounded h-1.5 overflow-hidden border border-term-border">
          <div
            className="h-full rounded transition-all duration-300"
            style={{
              width: `${stats.fillPercent}%`,
              backgroundColor: '#39d353',
              boxShadow: '0 0 4px #39d353',
            }}
          />
        </div>
      </div>
    </div>
  );
}
