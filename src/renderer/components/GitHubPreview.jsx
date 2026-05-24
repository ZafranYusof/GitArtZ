import React, { useMemo } from 'react';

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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function GitHubPreview({ grid, selectedYears, commitMultiplier }) {
  const year = selectedYears[selectedYears.length - 1] || 2026;

  const monthLabels = useMemo(() => {
    const jan1 = new Date(year, 0, 1);
    const day = jan1.getDay();
    const startDate = new Date(year, 0, 1 - day);
    
    const labels = [];
    let lastMonth = -1;
    
    for (let week = 0; week < 52; week++) {
      const weekStart = new Date(startDate);
      weekStart.setDate(weekStart.getDate() + week * 7);
      const month = weekStart.getMonth();
      if (month !== lastMonth) {
        labels.push({ month: MONTHS[month], week });
        lastMonth = month;
      }
    }
    return labels;
  }, [year]);

  const totalContributions = useMemo(() => {
    let total = 0;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 52; col++) {
        const level = grid[row]?.[col] || 0;
        if (level > 0) total += level * commitMultiplier;
      }
    }
    return total;
  }, [grid, commitMultiplier]);

  return (
    <div className="animate-fade-in w-full max-w-4xl">
      {/* Terminal-style GitHub preview */}
      <div className="bg-term-surface border border-term-border rounded-lg p-6 shadow-layered-lg"
        style={{ boxShadow: '0 0 15px rgba(0, 255, 65, 0.1)' }}
      >
        {/* Title */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-mono text-term-green glow-sm">
            <span className="text-term-green font-bold">{totalContributions.toLocaleString()}</span>
            <span className="text-term-green-muted"> contributions in {year}</span>
          </h3>
          <span className="text-xs text-term-green-muted font-mono tracking-wider">[PREVIEW]</span>
        </div>

        {/* Graph container */}
        <div className="overflow-x-auto grid-bg-paper p-3 rounded">
          <div className="inline-block">
            {/* Month labels */}
            <div className="flex ml-[30px] mb-1.5 relative h-4">
              {monthLabels.map((m, i) => (
                <span
                  key={i}
                  className="text-[11px] text-term-green-muted absolute font-mono"
                  style={{ left: `${m.week * 14}px` }}
                >
                  {m.month}
                </span>
              ))}
            </div>

            <div className="flex gap-0">
              {/* Day labels */}
              <div className="flex flex-col gap-[3px] mr-2 justify-center w-[26px]">
                {DAYS.map((day, i) => (
                  <span
                    key={i}
                    className="text-[11px] text-term-green-muted h-[11px] flex items-center font-mono"
                    style={{ visibility: i % 2 === 1 ? 'visible' : 'hidden' }}
                  >
                    {day}
                  </span>
                ))}
              </div>

              {/* Grid cells */}
              <div className="flex gap-[3px]">
                {Array.from({ length: 52 }, (_, week) => (
                  <div key={week} className="flex flex-col gap-[3px]">
                    {Array.from({ length: 7 }, (_, day) => {
                      const level = grid[day]?.[week] || 0;
                      return (
                        <div
                          key={`${week}-${day}`}
                          className="w-[11px] h-[11px] rounded-[2px] transition-colors duration-150"
                          style={{
                            backgroundColor: COLORS[level],
                            boxShadow: GLOW_COLORS[level],
                            border: level === 0 ? '1px solid rgba(26, 58, 26, 0.3)' : 'none',
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-end mt-2.5 gap-1">
              <span className="text-[11px] text-term-green-muted mr-1 font-mono">LESS</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className="w-[11px] h-[11px] rounded-[2px]"
                  style={{
                    backgroundColor: COLORS[level],
                    boxShadow: GLOW_COLORS[level],
                    border: level === 0 ? '1px solid rgba(26, 58, 26, 0.3)' : 'none',
                  }}
                />
              ))}
              <span className="text-[11px] text-term-green-muted ml-1 font-mono">MORE</span>
            </div>
          </div>
        </div>

        {/* Multi-year indicator */}
        {selectedYears.length > 1 && (
          <div className="mt-4 pt-3 divider-dashed">
            <p className="text-xs text-term-green-muted leading-relaxed font-mono">
              Multi-year: Earlier years ({selectedYears.slice(0, -1).join(', ')}) get organic random fills.
              Pattern applies to <span className="text-term-green font-bold">{year}</span> only.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
