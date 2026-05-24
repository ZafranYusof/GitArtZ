import React, { useState, useCallback } from 'react';
import { generateQRGrid, generateDetailedQRGrid } from '../utils/qrcode';

export default function QRCodeModal({ onClose, onApplyGrid }) {
  const [text, setText] = useState('');
  const [mode, setMode] = useState('detailed'); // 'compact' or 'detailed'
  const [preview, setPreview] = useState(null);

  const COLORS = {
    0: '#0a0f0a',
    1: '#0e4429',
    2: '#006d32',
    3: '#26a641',
    4: '#39d353',
  };

  const handleGenerate = useCallback(() => {
    if (!text.trim()) return;
    const grid = mode === 'compact'
      ? generateQRGrid(text.trim())
      : generateDetailedQRGrid(text.trim());
    setPreview(grid);
  }, [text, mode]);

  const handleApply = useCallback(() => {
    if (preview) {
      onApplyGrid(preview);
      onClose();
    }
  }, [preview, onApplyGrid, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-term-surface border border-term-border rounded-lg p-6 w-[500px] max-w-[90vw] shadow-layered-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-mono text-term-green tracking-wider glow-sm">[QR CODE GENERATOR]</h2>
          <button
            onClick={onClose}
            className="text-term-green-muted hover:text-term-green text-sm font-mono btn-press"
          >
            [X]
          </button>
        </div>

        {/* Input */}
        <div className="mb-4">
          <label className="text-xs font-mono text-term-green-muted tracking-wider block mb-2">INPUT TEXT / URL</label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="> enter text or URL..."
            maxLength={50}
            className="w-full bg-term-bg border border-term-border rounded px-3 py-2.5 text-sm text-term-green placeholder-term-green-muted/50 focus-ring terminal-input font-mono"
            onKeyDown={(e) => { if (e.key === 'Enter') handleGenerate(); }}
            autoFocus
          />
          <p className="text-xs text-term-green-muted mt-1 font-mono">{text.length}/50 chars</p>
        </div>

        {/* Mode selector */}
        <div className="mb-4">
          <label className="text-xs font-mono text-term-green-muted tracking-wider block mb-2">STYLE</label>
          <div className="flex gap-2">
            <button
              onClick={() => setMode('compact')}
              className={`px-3 py-1.5 rounded text-xs font-mono btn-press transition-all ${
                mode === 'compact'
                  ? 'bg-term-green/10 text-term-green border border-term-green/40'
                  : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
              }`}
            >
              [COMPACT QR]
            </button>
            <button
              onClick={() => setMode('detailed')}
              className={`px-3 py-1.5 rounded text-xs font-mono btn-press transition-all ${
                mode === 'detailed'
                  ? 'bg-term-green/10 text-term-green border border-term-green/40'
                  : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
              }`}
            >
              [DATA MATRIX]
            </button>
          </div>
        </div>

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={!text.trim()}
          className="w-full py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all bg-term-green/10 text-term-green border border-term-green/40 hover:bg-term-green/20 disabled:opacity-30 disabled:cursor-not-allowed mb-4"
        >
          [GENERATE]
        </button>

        {/* Preview */}
        {preview && (
          <div className="mb-4">
            <label className="text-xs font-mono text-term-green-muted tracking-wider block mb-2">PREVIEW</label>
            <div className="bg-term-bg border border-term-border rounded p-3 flex justify-center">
              <div className="flex gap-[2px]">
                {Array.from({ length: 52 }, (_, col) => (
                  <div key={col} className="flex flex-col gap-[2px]">
                    {Array.from({ length: 7 }, (_, row) => {
                      const level = preview[row]?.[col] || 0;
                      return (
                        <div
                          key={row}
                          className="rounded-[1px]"
                          style={{
                            width: '4px',
                            height: '4px',
                            backgroundColor: COLORS[level],
                            boxShadow: level > 2 ? `0 0 2px ${COLORS[level]}` : 'none',
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleApply}
            disabled={!preview}
            className="flex-1 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all bg-term-green/20 text-term-green border border-term-green/50 hover:bg-term-green/30 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            [APPLY TO GRID]
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 border border-transparent"
          >
            [CANCEL]
          </button>
        </div>
      </div>
    </div>
  );
}
