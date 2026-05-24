import React from 'react';

export default function SelectionToolbar({ selection, onFill, onClear, onCopy, onPaste, onInvert, onCancel, canPaste }) {
  if (!selection) return null;

  return (
    <div className="fixed z-50 animate-fade-in" style={{ top: '12px', left: '50%', transform: 'translateX(-50%)' }}>
      <div className="flex items-center gap-1.5 px-3 py-2 bg-term-surface border border-term-border rounded shadow-layered-lg font-mono"
        style={{ boxShadow: '0 0 15px rgba(0, 255, 65, 0.15)' }}
      >
        <span className="text-xs text-term-green-muted mr-2 tracking-wider">
          SEL: {selection.width}×{selection.height}
        </span>
        <button
          onClick={onFill}
          className="px-2.5 py-1.5 rounded text-xs text-term-green hover:bg-term-green/10 btn-press transition-all tracking-wider"
          title="Fill selection with current intensity"
        >
          [FILL]
        </button>
        <button
          onClick={onClear}
          className="px-2.5 py-1.5 rounded text-xs text-term-red hover:bg-red-500/10 btn-press transition-all tracking-wider"
          title="Clear selection"
        >
          [CLR]
        </button>
        <button
          onClick={onCopy}
          className="px-2.5 py-1.5 rounded text-xs text-term-green hover:bg-term-green/10 btn-press transition-all tracking-wider"
          title="Copy selection"
        >
          [CPY]
        </button>
        <button
          onClick={onPaste}
          disabled={!canPaste}
          className="px-2.5 py-1.5 rounded text-xs text-term-green hover:bg-term-green/10 btn-press transition-all disabled:opacity-30 disabled:cursor-not-allowed tracking-wider"
          title="Paste at selection position"
        >
          [PST]
        </button>
        <button
          onClick={onInvert}
          className="px-2.5 py-1.5 rounded text-xs text-purple-400 hover:bg-purple-500/10 btn-press transition-all tracking-wider"
          title="Invert selection"
        >
          [INV]
        </button>
        <div className="w-px h-5 bg-term-border mx-1" />
        <button
          onClick={onCancel}
          className="px-2.5 py-1.5 rounded text-xs text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all"
          title="Cancel selection (Esc)"
        >
          [×]
        </button>
      </div>
    </div>
  );
}
