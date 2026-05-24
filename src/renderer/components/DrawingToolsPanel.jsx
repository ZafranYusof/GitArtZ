import React, { useState } from 'react';
import { PREMADE_STAMPS } from '../utils/drawingTools';

/**
 * Drawing Tools Panel - Bezier, Gradient, Mirror, Stamp
 * Renders in the sidebar TOOLS section
 */
export default function DrawingToolsPanel({
  // Bezier
  curveMode, setCurveMode, curvePoints, onClearCurvePoints, onApplyCurve,
  // Gradient
  gradientMode, setGradientMode, gradientDirection, setGradientDirection, onApplyGradient,
  // Mirror
  mirrorMode, setMirrorMode, mirrorAxis, setMirrorAxis,
  // Stamp
  stampMode, setStampMode, stamps, activeStamp, setActiveStamp, onSaveStamp, onDeleteStamp,
  // Selection available (for gradient)
  hasSelection,
}) {
  const [stampName, setStampName] = useState('');
  const [showStampSave, setShowStampSave] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      {/* Bezier Curve Tool */}
      <button
        onClick={() => setCurveMode(!curveMode)}
        className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
          curveMode
            ? 'bg-term-green/10 text-term-green border-term-green/40 shadow-[0_0_10px_rgba(57,211,83,0.2)]'
            : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
        }`}
      >
        <span className="w-4 text-center">∿</span>
        <span className="tracking-wider">CURVE</span>
        {curveMode && <span className="ml-auto text-[10px] bg-term-green/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
      </button>
      {curveMode && (
        <div className="ml-6 mt-1 mb-2 animate-fade-in">
          <p className="text-[10px] text-term-green-muted font-mono leading-relaxed mb-1.5">
            Click 3-4 points on grid.
          </p>
          <p className="text-[10px] text-term-green font-mono mb-2">
            Points: {curvePoints.length}/4
          </p>
          <div className="flex gap-1">
            <button
              onClick={onApplyCurve}
              disabled={curvePoints.length < 3}
              className="px-2 py-1 rounded text-[10px] text-term-green hover:bg-term-green/10 btn-press font-mono border border-term-green/30 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              [DRAW]
            </button>
            <button
              onClick={onClearCurvePoints}
              className="px-2 py-1 rounded text-[10px] text-term-green-muted hover:bg-term-border/40 btn-press font-mono"
            >
              [RESET]
            </button>
          </div>
        </div>
      )}

      {/* Gradient Fill Tool */}
      <button
        onClick={() => setGradientMode(!gradientMode)}
        className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
          gradientMode
            ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/40 shadow-[0_0_10px_rgba(34,211,238,0.2)]'
            : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
        }`}
      >
        <span className="w-4 text-center">▦</span>
        <span className="tracking-wider">GRADIENT</span>
        {gradientMode && <span className="ml-auto text-[10px] bg-cyan-500/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
      </button>
      {gradientMode && (
        <div className="ml-6 mt-1 mb-2 animate-fade-in">
          <p className="text-[10px] text-term-green-muted font-mono leading-relaxed mb-2">
            {hasSelection ? 'Select direction, then apply.' : 'Select a region first (S key).'}
          </p>
          <div className="grid grid-cols-3 gap-1 mb-2">
            {[
              { id: 'right', label: '→' },
              { id: 'left', label: '←' },
              { id: 'down', label: '↓' },
              { id: 'up', label: '↑' },
              { id: 'diagonal-dr', label: '↘' },
              { id: 'diagonal-dl', label: '↙' },
            ].map(dir => (
              <button
                key={dir.id}
                onClick={() => setGradientDirection(dir.id)}
                className={`w-7 h-7 flex items-center justify-center rounded text-sm btn-press font-mono ${
                  gradientDirection === dir.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                    : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
                }`}
                title={dir.id}
              >
                {dir.label}
              </button>
            ))}
          </div>
          <button
            onClick={onApplyGradient}
            disabled={!hasSelection}
            className="px-2 py-1 rounded text-[10px] text-cyan-400 hover:bg-cyan-500/10 btn-press font-mono border border-cyan-500/30 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            [APPLY GRADIENT]
          </button>
        </div>
      )}

      {/* Mirror Mode Toggle */}
      <button
        onClick={() => setMirrorMode(!mirrorMode)}
        className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
          mirrorMode
            ? 'bg-purple-500/10 text-purple-400 border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
            : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
        }`}
      >
        <span className="w-4 text-center">⟷</span>
        <span className="tracking-wider">MIRROR</span>
        {mirrorMode && <span className="ml-auto text-[10px] bg-purple-500/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
      </button>
      {mirrorMode && (
        <div className="ml-6 mt-1 mb-2 animate-fade-in">
          <p className="text-[10px] text-term-green-muted font-mono leading-relaxed mb-2">
            Drawing mirrors automatically.
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setMirrorAxis('horizontal')}
              className={`px-2 py-1 rounded text-[10px] btn-press font-mono ${
                mirrorAxis === 'horizontal'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                  : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
              }`}
            >
              [H ⟷]
            </button>
            <button
              onClick={() => setMirrorAxis('vertical')}
              className={`px-2 py-1 rounded text-[10px] btn-press font-mono ${
                mirrorAxis === 'vertical'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                  : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
              }`}
            >
              [V ↕]
            </button>
          </div>
        </div>
      )}

      {/* Stamp Tool */}
      <button
        onClick={() => setStampMode(!stampMode)}
        className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
          stampMode
            ? 'bg-amber-500/10 text-amber-400 border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
            : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
        }`}
      >
        <span className="w-4 text-center">⊞</span>
        <span className="tracking-wider">STAMP</span>
        {stampMode && <span className="ml-auto text-[10px] bg-amber-500/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
      </button>
      {stampMode && (
        <div className="ml-4 mt-1 mb-2 animate-fade-in">
          <p className="text-[10px] text-term-green-muted font-mono leading-relaxed mb-2">
            Select stamp, click grid to place.
          </p>
          {/* Stamp list */}
          <div className="flex flex-col gap-1 max-h-32 overflow-y-auto pr-1 mb-2">
            {/* Premade stamps */}
            {Object.entries(PREMADE_STAMPS).map(([key, stamp]) => (
              <button
                key={key}
                onClick={() => setActiveStamp({ id: key, ...stamp })}
                className={`flex items-center gap-2 px-2 py-1.5 rounded text-[10px] btn-press font-mono ${
                  activeStamp?.id === key
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40'
                    : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
                }`}
              >
                <StampPreview data={stamp.data} size={3} />
                <span>{stamp.name}</span>
                <span className="ml-auto text-term-green-muted/50">{stamp.width}x{stamp.height}</span>
              </button>
            ))}
            {/* User stamps */}
            {stamps.map((stamp, idx) => (
              <div key={`user-${idx}`} className="flex items-center gap-1">
                <button
                  onClick={() => setActiveStamp({ id: `user-${idx}`, ...stamp })}
                  className={`flex-1 flex items-center gap-2 px-2 py-1.5 rounded text-[10px] btn-press font-mono ${
                    activeStamp?.id === `user-${idx}`
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/40'
                      : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
                  }`}
                >
                  <StampPreview data={stamp.data} size={3} />
                  <span>{stamp.name}</span>
                  <span className="ml-auto text-term-green-muted/50">{stamp.width}x{stamp.height}</span>
                </button>
                <button
                  onClick={() => onDeleteStamp(idx)}
                  className="text-[10px] text-term-red hover:text-red-300 btn-press px-1"
                  title="Delete stamp"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          {/* Save stamp from selection */}
          {!showStampSave ? (
            <button
              onClick={() => setShowStampSave(true)}
              className="px-2 py-1 rounded text-[10px] text-amber-400 hover:bg-amber-500/10 btn-press font-mono border border-amber-500/30"
            >
              [SAVE SELECTION AS STAMP]
            </button>
          ) : (
            <div className="flex gap-1 items-center">
              <input
                type="text"
                value={stampName}
                onChange={(e) => setStampName(e.target.value.slice(0, 12))}
                placeholder="name..."
                className="flex-1 bg-term-bg border border-term-border rounded px-2 py-1 text-[10px] text-term-green placeholder-term-green-muted/50 font-mono"
                maxLength={12}
                autoFocus
              />
              <button
                onClick={() => {
                  if (stampName.trim()) {
                    onSaveStamp(stampName.trim());
                    setStampName('');
                    setShowStampSave(false);
                  }
                }}
                className="px-2 py-1 rounded text-[10px] text-term-green hover:bg-term-green/10 btn-press font-mono"
              >
                ✓
              </button>
              <button
                onClick={() => { setShowStampSave(false); setStampName(''); }}
                className="px-2 py-1 rounded text-[10px] text-term-green-muted hover:bg-term-border/40 btn-press font-mono"
              >
                ×
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Mini stamp preview
function StampPreview({ data, size = 3 }) {
  const COLORS_MINI = {
    0: '#0a0f0a',
    1: '#0e4429',
    2: '#006d32',
    3: '#26a641',
    4: '#39d353',
  };

  return (
    <div className="flex flex-col gap-[1px]">
      {data.map((row, r) => (
        <div key={r} className="flex gap-[1px]">
          {row.map((cell, c) => (
            <div
              key={c}
              style={{
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: COLORS_MINI[cell] || COLORS_MINI[0],
                borderRadius: '1px',
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
