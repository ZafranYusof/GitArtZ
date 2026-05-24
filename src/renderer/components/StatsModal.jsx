import React, { useEffect, useRef } from 'react';

export default function StatsModal({ stats, onClose, ghUsername }) {
  const modalRef = useRef(null);

  // Focus trap
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll('button, [tabindex]:not([tabindex="-1"])');
    if (focusable.length > 0) focusable[0].focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    modal.addEventListener('keydown', handleKey);
    return () => modal.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const openProfile = () => {
    if (ghUsername && window.electronAPI) {
      window.electronAPI.openExternal(`https://github.com/${ghUsername}`);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 modal-backdrop" onClick={onClose}>
      <div
        ref={modalRef}
        className="modal-content rounded-lg w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stats-modal-title"
      >
        <div className="text-center mb-5">
          <div className="text-3xl mb-3 font-mono text-term-green glow-lg">[SUCCESS]</div>
          <h2 id="stats-modal-title" className="text-lg font-bold text-term-green font-mono tracking-wider glow-md">PUSH COMPLETE</h2>
          <p className="text-sm text-term-green-muted mt-1 font-mono">Contribution graph updated</p>
        </div>

        <div className="flex flex-col gap-2.5 mb-5">
          <div className="flex justify-between items-center p-3.5 bg-term-bg rounded border border-term-border">
            <span className="text-sm text-term-green-muted font-mono">Total commits</span>
            <span className="text-sm font-bold text-term-green glow-sm font-mono">{stats.totalCommits.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center p-3.5 bg-term-bg rounded border border-term-border">
            <span className="text-sm text-term-green-muted font-mono">Date range</span>
            <span className="text-xs font-mono text-term-green">{stats.dateRange}</span>
          </div>
          <div className="flex justify-between items-center p-3.5 bg-term-bg rounded border border-term-border">
            <span className="text-sm text-term-green-muted font-mono">GitHub update</span>
            <span className="text-xs text-term-green-muted font-mono">~1-5 min</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded text-sm text-term-green-muted border border-term-border hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider"
          >
            CLOSE
          </button>
          {ghUsername && (
            <button
              onClick={openProfile}
              className="flex-1 px-4 py-2.5 btn-primary text-sm rounded btn-press font-mono"
            >
              VIEW PROFILE
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
