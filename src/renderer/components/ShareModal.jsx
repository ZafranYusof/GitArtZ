import React, { useState, useRef, useEffect } from 'react';

function encodeGrid(grid) {
  const cells = [];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 52; col++) {
      cells.push(grid[row]?.[col] || 0);
    }
  }
  const bytes = [];
  for (let i = 0; i < cells.length; i += 2) {
    const a = cells[i] & 0x07;
    const b = (cells[i + 1] || 0) & 0x07;
    bytes.push((a << 4) | b);
  }
  const uint8 = new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < uint8.length; i++) {
    binary += String.fromCharCode(uint8[i]);
  }
  return btoa(binary);
}

function decodeGrid(encoded) {
  try {
    const binary = atob(encoded.trim());
    const bytes = [];
    for (let i = 0; i < binary.length; i++) {
      bytes.push(binary.charCodeAt(i));
    }
    const cells = [];
    for (const byte of bytes) {
      cells.push((byte >> 4) & 0x07);
      cells.push(byte & 0x07);
    }
    const grid = Array.from({ length: 7 }, () => Array(52).fill(0));
    let idx = 0;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 52; col++) {
        grid[row][col] = Math.min(4, cells[idx] || 0);
        idx++;
      }
    }
    return grid;
  } catch {
    return null;
  }
}

export default function ShareModal({ grid, onClose, onImportGrid }) {
  const [tab, setTab] = useState('export');
  const [importCode, setImportCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const modalRef = useRef(null);

  const encoded = encodeGrid(grid);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(encoded);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = encoded;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleImport = () => {
    setError('');
    if (!importCode.trim()) {
      setError('Paste a share code first');
      return;
    }
    const decoded = decodeGrid(importCode);
    if (!decoded) {
      setError('Invalid code. Ensure full code was copied.');
      return;
    }
    onImportGrid(decoded);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 modal-backdrop" onClick={onClose}>
      <div
        ref={modalRef}
        className="modal-content rounded-lg w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
      >
        <h2 id="share-modal-title" className="text-lg font-bold text-term-green mb-4 font-mono tracking-wider glow-md">{'>'} SHARE PATTERN</h2>

        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-term-bg rounded p-1 border border-term-border">
          <button
            onClick={() => setTab('export')}
            className={`flex-1 px-3 py-2 rounded text-sm btn-press transition-all font-mono tracking-wider ${
              tab === 'export' ? 'bg-term-green/10 text-term-green border border-term-green/30' : 'text-term-green-muted hover:text-term-green border border-transparent'
            }`}
          >
            EXPORT
          </button>
          <button
            onClick={() => setTab('import')}
            className={`flex-1 px-3 py-2 rounded text-sm btn-press transition-all font-mono tracking-wider ${
              tab === 'import' ? 'bg-term-green/10 text-term-green border border-term-green/30' : 'text-term-green-muted hover:text-term-green border border-transparent'
            }`}
          >
            IMPORT
          </button>
        </div>

        {tab === 'export' ? (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-term-green-muted font-mono">Share this code to export your pattern:</p>
            <div className="relative">
              <textarea
                readOnly
                value={encoded}
                className="w-full bg-term-bg border border-term-border rounded px-3 py-2.5 text-xs text-term-green font-mono h-24 resize-none focus-ring"
              />
              <button
                onClick={handleCopy}
                className={`absolute top-2 right-2 px-2.5 py-1 rounded text-xs btn-press transition-all font-mono ${
                  copied
                    ? 'bg-term-green/10 text-term-green border border-term-green/40'
                    : 'bg-term-surface text-term-green-muted border border-term-border hover:text-term-green'
                }`}
              >
                {copied ? '[COPIED]' : '[COPY]'}
              </button>
            </div>
            <p className="text-[10px] text-term-green-muted font-mono">Length: {encoded.length} chars</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-term-green-muted font-mono">Paste a share code to load pattern:</p>
            <textarea
              value={importCode}
              onChange={(e) => { setImportCode(e.target.value); setError(''); }}
              placeholder="> paste code here..."
              className="w-full bg-term-bg border border-term-border rounded px-3 py-2.5 text-xs text-term-green font-mono h-24 resize-none placeholder-term-green-muted/50 focus-ring"
            />
            {error && <p className="text-xs text-term-red font-mono">[ERR] {error}</p>}
            <button
              onClick={handleImport}
              className="w-full px-4 py-2.5 btn-primary text-sm rounded btn-press font-mono"
            >
              LOAD PATTERN
            </button>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full mt-4 px-4 py-2 rounded text-sm text-term-green-muted border border-term-border hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider"
        >
          CLOSE
        </button>
      </div>
    </div>
  );
}
