import React from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;

export default function LayerPanel({ layers, activeLayer, onToggleVisibility, onSetActiveLayer }) {
  return (
    <div className="animate-fade-in">
      <h3 className="section-header mb-2.5">LAYERS</h3>
      <div className="flex flex-col gap-1">
        {layers.map((layer) => (
          <div
            key={layer.id}
            className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer btn-press transition-all font-mono ${
              activeLayer === layer.id
                ? 'bg-term-green/10 border border-term-green/40'
                : 'hover:bg-term-border/40 border border-transparent'
            }`}
            onClick={() => onSetActiveLayer(layer.id)}
          >
            <button
              onClick={(e) => { e.stopPropagation(); onToggleVisibility(layer.id); }}
              className={`w-6 h-6 flex items-center justify-center rounded text-xs btn-press transition-all font-mono ${
                layer.visible ? 'text-term-green' : 'text-term-green-muted opacity-40'
              }`}
              title={layer.visible ? 'Hide layer' : 'Show layer'}
              aria-label={`Toggle ${layer.name} visibility`}
            >
              {layer.visible ? '[●]' : '[○]'}
            </button>
            <span className={`text-sm flex-1 tracking-wider ${
              activeLayer === layer.id ? 'text-term-green glow-sm' : 'text-term-green-muted'
            }`}>
              {layer.name.toUpperCase()}
            </span>
            {activeLayer === layer.id && (
              <span className="text-[10px] bg-term-green/10 text-term-green px-1.5 py-0.5 rounded font-mono">*</span>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-term-green-muted/70 mt-2 leading-relaxed font-mono">
        FG overrides BG where non-zero.
      </p>
    </div>
  );
}
