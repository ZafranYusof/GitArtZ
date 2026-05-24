import React from 'react';

export default function StatsBar({ stats }) {
  return (
    <div className="flex items-center gap-6 mt-4 px-5 py-2.5 bg-term-surface border border-term-border rounded font-mono">
      <div className="flex items-center gap-2">
        <span className="label-uppercase">COMMITS:</span>
        <span className="text-sm font-bold text-term-green glow-sm">{stats.totalCommits.toLocaleString()}</span>
      </div>
      <div className="w-px h-4 bg-term-border" />
      <div className="flex items-center gap-2">
        <span className="label-uppercase">ACTIVE:</span>
        <span className="text-sm font-bold text-term-green">{stats.activeDays}</span>
      </div>
      <div className="w-px h-4 bg-term-border" />
      <div className="flex items-center gap-2">
        <span className="label-uppercase">PEAK WK:</span>
        <span className="text-sm font-bold text-term-green">#{stats.busiestWeek}</span>
      </div>
    </div>
  );
}
