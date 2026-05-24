import React from 'react';

export default function BottomBar({ selectedYears, setSelectedYears, onPush, isGenerating, onShowShortcuts, gitEmail, showPreview, setShowPreview, ghUsername, onViewProfile, appVersion }) {
  const years = [2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];

  const toggleYear = (year) => {
    setSelectedYears((prev) => {
      if (prev.includes(year)) {
        if (prev.length === 1) return prev;
        return prev.filter((y) => y !== year);
      }
      return [...prev, year].sort();
    });
  };

  return (
    <div className="h-14 bg-term-surface border-t border-term-border flex items-center justify-between px-4">
      {/* Left: Year selection */}
      <div className="flex items-center gap-2">
        <span className="label-uppercase mr-1">YEARS:</span>
        <div className="flex gap-1">
          {years.map((year) => (
            <button
              key={year}
              onClick={() => toggleYear(year)}
              className={`px-2 py-1 rounded text-xs btn-press transition-all font-mono tracking-wider ${
                selectedYears.includes(year)
                  ? 'bg-term-green/10 text-term-green border border-term-green/40 box-glow-sm'
                  : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
              }`}
              aria-label={`Year ${year}`}
              aria-pressed={selectedYears.includes(year)}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {/* Center */}
      <div className="flex items-center gap-3">
        {gitEmail && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-term-bg/50 rounded border border-term-border">
            <span className="text-term-green-dim text-xs font-mono">@</span>
            <span className="text-xs text-term-green-muted font-mono">{gitEmail}</span>
          </div>
        )}
        {appVersion && (
          <span className="text-[10px] text-term-green-muted/60 font-mono">v{appVersion}</span>
        )}
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2">
        {ghUsername && (
          <button
            onClick={onViewProfile}
            className="px-2.5 py-1.5 rounded text-xs text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider"
            title="View GitHub Profile"
            aria-label="View GitHub Profile"
          >
            [PROFILE]
          </button>
        )}
        <button
          onClick={() => setShowPreview(!showPreview)}
          className={`px-3 py-1.5 rounded text-xs btn-press transition-all font-mono tracking-wider border ${
            showPreview
              ? 'bg-term-green/10 text-term-green border-term-green/40 box-glow-sm'
              : 'text-term-green-muted hover:bg-term-border/40 border-transparent'
          }`}
          aria-label="Toggle preview"
          aria-pressed={showPreview}
        >
          [PREVIEW]
        </button>
        <button
          onClick={onShowShortcuts}
          className="px-2 py-1.5 rounded text-xs text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono"
          title="Keyboard shortcuts (?)"
          aria-label="Show keyboard shortcuts"
        >
          [?]
        </button>
        <button
          onClick={onPush}
          disabled={isGenerating}
          className="px-4 py-2 btn-primary text-sm rounded btn-press disabled:opacity-50 disabled:pointer-events-none animate-pulse-green font-mono"
          aria-label="Push to GitHub"
        >
          {isGenerating ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              PUSHING...
            </span>
          ) : '> PUSH'}
        </button>
      </div>
    </div>
  );
}
