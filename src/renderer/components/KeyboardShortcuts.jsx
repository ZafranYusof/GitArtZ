import React, { useEffect, useRef } from 'react';

const shortcutGroups = [
  {
    category: 'NAVIGATION',
    icon: '>',
    shortcuts: [
      { keys: '?', action: 'Toggle shortcuts panel' },
      { keys: 'Esc', action: 'Close modals / Cancel' },
      { keys: 'Space', action: 'Play/pause animation' },
    ],
  },
  {
    category: 'DRAWING',
    icon: '#',
    shortcuts: [
      { keys: '1', action: 'Intensity level 1' },
      { keys: '2', action: 'Intensity level 2' },
      { keys: '3', action: 'Intensity level 3' },
      { keys: '4', action: 'Intensity level 4' },
      { keys: 'E', action: 'Toggle eraser mode' },
      { keys: 'S', action: 'Toggle select mode' },
    ],
  },
  {
    category: 'FILE',
    icon: '⊞',
    shortcuts: [
      { keys: 'Ctrl+S', action: 'Save pattern' },
      { keys: 'Ctrl+O', action: 'Load pattern' },
      { keys: 'Ctrl+E', action: 'Export PNG' },
      { keys: 'Ctrl+G', action: 'Export GIF' },
    ],
  },
  {
    category: 'TOOLS',
    icon: '*',
    shortcuts: [
      { keys: 'Ctrl+Z', action: 'Undo' },
      { keys: 'Ctrl+Y', action: 'Redo' },
      { keys: 'Ctrl+A', action: 'Select all' },
      { keys: 'Ctrl+C', action: 'Copy selection' },
      { keys: 'Ctrl+V', action: 'Paste selection' },
      { keys: 'Del', action: 'Clear selection' },
    ],
  },
];

export default function KeyboardShortcuts({ onClose }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll('button');
    if (focusable.length > 0) focusable[0].focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    modal.addEventListener('keydown', handleKey);
    return () => modal.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 modal-backdrop" onClick={onClose}>
      <div
        ref={modalRef}
        className="modal-content rounded-lg w-full max-w-2xl p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 id="shortcuts-title" className="text-lg font-bold text-term-green font-mono tracking-wider glow-md">{'>'} KEYBOARD SHORTCUTS</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded text-term-green-muted hover:text-term-green hover:bg-term-border/40 btn-press transition-all font-mono"
            aria-label="Close"
          >
            [×]
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {shortcutGroups.map((group) => (
            <div key={group.category} className="flex flex-col">
              <div className="flex items-center gap-2 mb-2.5 pb-2 divider-dashed">
                <span className="text-sm text-term-green font-mono">{group.icon}</span>
                <h3 className="text-sm font-bold text-term-green font-mono tracking-wider">{group.category}</h3>
              </div>
              <div className="flex flex-col gap-0.5">
                {group.shortcuts.map((s, i) => (
                  <div key={i} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-term-border/30 transition-colors">
                    <span className="text-xs text-term-green-muted font-mono">{s.action}</span>
                    <kbd className="px-2 py-0.5 bg-term-bg border border-term-border rounded text-[11px] text-term-green font-mono shadow-sm ml-2 whitespace-nowrap">
                      {s.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-3 divider-dashed text-center">
          <p className="text-xs text-term-green-muted font-mono">Press <kbd className="px-1.5 py-0.5 bg-term-bg border border-term-border rounded text-[10px] font-mono text-term-green">?</kbd> anytime to toggle</p>
        </div>
      </div>
    </div>
  );
}
