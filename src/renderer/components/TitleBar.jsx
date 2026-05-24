import React from 'react';

export default function TitleBar({ username, theme, setTheme }) {
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="flex items-center justify-between h-10 bg-term-surface border-b border-term-border px-4 select-none"
         style={{ WebkitAppRegion: 'drag' }}>
      <div className="flex items-center gap-3">
        <span className="text-term-green font-bold text-sm tracking-wider glow-md font-mono animate-flicker">
          {'>'} GitArt v1.7.0
        </span>
        {username && (
          <span className="text-xs text-term-green-muted flex items-center gap-1.5 font-mono">
            <span className="text-term-green-dim">@</span>
            {username}
          </span>
        )}
      </div>
      <div className="flex items-center gap-0.5" style={{ WebkitAppRegion: 'no-drag' }}>
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-term-border/60 btn-press text-term-green-muted hover:text-term-green font-mono text-xs"
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <button
          onClick={() => window.electronAPI.minimize()}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-term-border/60 btn-press text-term-green-muted hover:text-term-green font-mono text-sm"
          aria-label="Minimize"
        >
          [_]
        </button>
        <button
          onClick={() => window.electronAPI.maximize()}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-term-border/60 btn-press text-term-green-muted hover:text-term-green font-mono text-sm"
          aria-label="Maximize"
        >
          [□]
        </button>
        <button
          onClick={() => window.electronAPI.close()}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-red-900/40 btn-press text-term-green-muted hover:text-term-red font-mono text-sm"
          aria-label="Close"
        >
          [×]
        </button>
      </div>
    </div>
  );
}
