import React from 'react';

export default function ToolsBanner({ toolsStatus }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 bg-term-amber/5 border-b border-term-amber/30 animate-slide-down">
      <span className="text-term-amber text-sm font-mono glow-amber">[WARN]</span>
      <div className="flex flex-col gap-0.5">
        {!toolsStatus.git && (
          <span className="text-xs text-term-amber font-mono">
            <strong className="font-bold">git</strong> not found. Install from https://git-scm.com
          </span>
        )}
        {!toolsStatus.gh && (
          <span className="text-xs text-term-amber font-mono">
            <strong className="font-bold">gh</strong> CLI not found. Install from https://cli.github.com
          </span>
        )}
      </div>
    </div>
  );
}
