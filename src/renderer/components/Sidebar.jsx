import React from 'react';
import { patterns, patternNames, seasonalPatterns } from '../utils/patterns';
import StreakPanel from './StreakPanel';
import LayerPanel from './LayerPanel';
import DrawingToolsPanel from './DrawingToolsPanel';
import GoalsPanel from './GoalsPanel';
import HeatmapStatsCard from './HeatmapStatsCard';
import AutoFillPanel from './AutoFillPanel';
import AutoCommitPanel from './AutoCommitPanel';

const GRID_ROWS = 7;
const GRID_COLS = 52;

const COLORS_MINI = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

function PatternThumbnail({ grid }) {
  return (
    <div className="flex gap-[1px]">
      {Array.from({ length: 26 }, (_, week) => (
        <div key={week} className="flex flex-col gap-[1px]">
          {Array.from({ length: 7 }, (_, day) => {
            const level = grid[day]?.[week * 2] || 0;
            return (
              <div
                key={day}
                className="rounded-[1px]"
                style={{
                  width: '3px',
                  height: '3px',
                  backgroundColor: COLORS_MINI[level],
                  boxShadow: level > 0 ? `0 0 2px ${COLORS_MINI[level]}` : 'none',
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function Sidebar({
  mode, setMode, text, setText, fontStyle, setFontStyle, intensity, setIntensity,
  selectedPattern, setSelectedPattern, drawIntensity, setDrawIntensity,
  onFlex, onClear, onSave, onLoad, onExportPng, onExportGif, onUndo, onRedo, canUndo, canRedo,
  commitMultiplier, setCommitMultiplier, onImportGitHub, ghUsername,
  existingRepoPath, onSelectRepoPath,
  lastPushInfo, onUndoPush,
  collapsed, setCollapsed,
  overlayMode, setOverlayMode,
  savedRepos, setSavedRepos,
  eraserMode, setEraserMode, excludedCellCount, onClearExclusions, onOpenDatePicker, excludedDateCount,
  onImportImage, onShare, onSurpriseMe, onToggleAnimation, showAnimation,
  onToggleHeatmap, showHeatmap, onFetchHeatmap,
  grid, onFillGaps,
  autoFit, setAutoFit,
  onSeasonalPick,
  selectMode, setSelectMode,
  layers, activeLayer, onToggleLayerVisibility, onSetActiveLayer,
  gifFrameDelay, setGifFrameDelay,
  // Drawing tools props
  curveMode, setCurveMode, curvePoints, onClearCurvePoints, onApplyCurve,
  gradientMode, setGradientMode, gradientDirection, setGradientDirection, onApplyGradient,
  mirrorMode, setMirrorMode, mirrorAxis, setMirrorAxis,
  stampMode, setStampMode, stamps, activeStamp, setActiveStamp, onSaveStamp, onDeleteStamp,
  hasSelection,
  // Analytics & Automation props
  onOpenYearComparison,
  goalSettings, onSaveGoalSettings,
  onApplyAutoFill,
  cronStatus, onStartCron, onStopCron, cronSettings,
  onOpenBatchPush,
  // Fun features props
  onOpenQRCode, onOpenGameOfLife, onOpenSnake, onOpenGallery,
}) {
  const modes = [
    { id: 'text', label: 'TEXT', icon: '>' },
    { id: 'draw', label: 'DRAW', icon: '#' },
    { id: 'random', label: 'RAND', icon: '?' },
    { id: 'pattern', label: 'PTRN', icon: '*' },
  ];

  const intensityColors = {
    0: '#0a0f0a',
    1: '#0e4429',
    2: '#006d32',
    3: '#26a641',
    4: '#39d353',
  };

  const fontStyles = [
    { id: 'regular', label: 'REG' },
    { id: 'bold', label: 'BLD' },
    { id: 'thin', label: 'THN' },
    { id: 'wide', label: 'WDE' },
  ];

  if (collapsed) {
    return (
      <aside className="sidebar-collapsed bg-term-surface border-r border-term-border flex flex-col items-center py-4 gap-2 overflow-hidden">
        <button
          onClick={() => setCollapsed(false)}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-term-border/60 text-term-green-muted hover:text-term-green text-sm btn-press font-mono"
          title="Expand sidebar"
          aria-label="Expand sidebar"
        >
          {'>'}
        </button>
        <div className="w-6 h-px bg-term-border my-1" />
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`w-8 h-8 flex items-center justify-center rounded text-sm btn-press transition-all font-mono ${
              mode === m.id ? 'bg-term-green/10 text-term-green box-glow-sm' : 'text-term-green-muted hover:bg-term-border/40'
            }`}
            title={m.label}
            aria-label={m.label}
          >
            {m.icon}
          </button>
        ))}
      </aside>
    );
  }

  return (
    <aside className="sidebar-expanded bg-term-surface border-r border-term-border flex flex-col p-4 gap-4 overflow-y-auto overflow-x-hidden">
      {/* Collapse button */}
      <div className="flex justify-between items-center">
        <h3 className="section-header">MODE</h3>
        <button
          onClick={() => setCollapsed(true)}
          className="w-6 h-6 flex items-center justify-center rounded hover:bg-term-border/60 text-term-green-muted hover:text-term-green text-xs btn-press font-mono"
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
        >
          {'<'}
        </button>
      </div>

      {/* Mode Selection */}
      <div className="flex flex-col gap-1">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`flex items-center gap-3 px-3 py-2 rounded text-sm btn-press transition-all font-mono ${
              mode === m.id
                ? 'bg-term-green/10 text-term-green border border-term-green/40 box-glow-sm'
                : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border border-transparent'
            }`}
          >
            <span className="w-4 text-center">{m.icon}</span>
            <span className="font-medium tracking-wider">{m.label}</span>
          </button>
        ))}
      </div>

      {/* Draw mode controls */}
      {mode === 'draw' && (
        <div className="animate-fade-in">
          <h3 className="label-uppercase mb-2.5">BRUSH INTENSITY</h3>
          <div className="flex gap-2 items-center">
            {[0, 1, 2, 3, 4].map((level) => (
              <button
                key={level}
                onClick={() => setDrawIntensity(level)}
                className={`w-7 h-7 rounded border btn-press transition-all ${
                  drawIntensity === level ? 'border-term-green scale-110 box-glow-sm' : 'border-term-border hover:scale-105 hover:border-term-green/50'
                }`}
                style={{ backgroundColor: intensityColors[level] }}
                title={level === 0 ? 'Eraser' : `Level ${level}`}
                aria-label={level === 0 ? 'Eraser' : `Intensity level ${level}`}
              />
            ))}
          </div>
          <p className="text-xs text-term-green-muted mt-2 leading-relaxed font-mono">Click cells to paint. Drag to draw.</p>
        </div>
      )}

      {/* Text mode */}
      {mode === 'text' && (
        <div className="animate-fade-in">
          <h3 className="label-uppercase mb-2.5">TEXT INPUT</h3>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, autoFit ? 20 : 8))}
            placeholder="> enter text..."
            maxLength={autoFit ? 20 : 8}
            className="w-full bg-term-bg border border-term-border rounded px-3 py-2.5 text-sm text-term-green placeholder-term-green-muted/50 focus-ring terminal-input font-mono"
          />
          <p className="text-xs text-term-green-muted mt-2 leading-relaxed font-mono">{autoFit ? 'Auto-fit: up to 20 chars' : 'Max 8 chars (A-Z, 0-9)'}</p>
          {/* Auto-fit toggle */}
          <label className="flex items-center gap-2 mt-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={autoFit}
              onChange={(e) => setAutoFit(e.target.checked)}
              className="rounded w-4 h-4"
            />
            <span className="text-sm text-term-green-muted group-hover:text-term-green transition-colors font-mono">Auto-fit text</span>
          </label>
          {/* Font style selector */}
          {!autoFit && (
            <>
              <h3 className="label-uppercase mb-2 mt-4">FONT STYLE</h3>
              <div className="flex flex-wrap gap-1.5">
                {fontStyles.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFontStyle(f.id)}
                    className={`px-2.5 py-1.5 rounded text-xs btn-press transition-all font-mono tracking-wider ${
                      fontStyle === f.id
                        ? 'bg-term-green/10 text-term-green border border-term-green/40'
                        : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Random mode */}
      {mode === 'random' && (
        <div className="animate-fade-in">
          <h3 className="label-uppercase mb-2.5">INTENSITY</h3>
          <div className="flex flex-col gap-1">
            {['low', 'medium', 'high'].map((level) => (
              <button
                key={level}
                onClick={() => setIntensity(level)}
                className={`px-3 py-2 rounded text-sm uppercase btn-press transition-all font-mono tracking-wider ${
                  intensity === level
                    ? 'bg-term-green/10 text-term-green border border-term-green/40'
                    : 'text-term-green-muted hover:bg-term-border/40 border border-transparent'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Pattern mode - Visual Gallery */}
      {mode === 'pattern' && (
        <div className="animate-fade-in">
          <h3 className="label-uppercase mb-2.5">PATTERN GALLERY</h3>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
            {Object.entries(patternNames).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSelectedPattern(key)}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded btn-press transition-all ${
                  selectedPattern === key
                    ? 'bg-term-green/10 border border-term-green/40 box-glow-sm'
                    : 'hover:bg-term-border/40 border border-transparent'
                }`}
              >
                <PatternThumbnail grid={patterns[key]} />
                <span className={`text-[10px] font-mono tracking-wider uppercase ${selectedPattern === key ? 'text-term-green glow-sm' : 'text-term-green-muted'}`}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Layer Panel */}
      <div className="divider-dashed pt-4">
        <LayerPanel
          layers={layers}
          activeLayer={activeLayer}
          onToggleVisibility={onToggleLayerVisibility}
          onSetActiveLayer={onSetActiveLayer}
        />
      </div>

      {/* Overlay toggle */}
      <div className="divider-dashed pt-4">
        <label className="flex items-center gap-2.5 cursor-pointer group">
          <input
            type="checkbox"
            checked={overlayMode}
            onChange={(e) => setOverlayMode(e.target.checked)}
            className="rounded w-4 h-4"
          />
          <span className="text-sm text-term-green-muted group-hover:text-term-green transition-colors font-mono">Overlay mode</span>
        </label>
        <p className="text-xs text-term-green-muted/70 mt-1.5 leading-relaxed ml-6 font-mono">Overlay pattern on random bg</p>
      </div>

      {/* Commit Multiplier */}
      <div className="divider-dashed pt-4">
        <h3 className="label-uppercase mb-2.5">COMMIT MULTIPLIER</h3>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min="1"
            max="10"
            value={commitMultiplier}
            onChange={(e) => setCommitMultiplier(parseInt(e.target.value))}
            className="flex-1 cursor-pointer"
            aria-label="Commit multiplier"
          />
          <span className="text-sm font-mono text-term-green w-7 text-center font-bold glow-sm">{commitMultiplier}x</span>
        </div>
      </div>

      {/* Repo URL with saved repos dropdown */}
      <div className="divider-dashed pt-4">
        <h3 className="label-uppercase mb-2.5">REPO URL</h3>
        {savedRepos.length > 0 && (
          <select
            value={existingRepoPath}
            onChange={(e) => onSelectRepoPath(e.target.value)}
            className="w-full bg-term-bg border border-term-border rounded px-3 py-1.5 text-xs text-term-green mb-2 focus-ring font-mono"
            aria-label="Select saved repository"
          >
            <option value="">Select saved repo...</option>
            {savedRepos.map((url, i) => (
              <option key={i} value={url}>{url.replace('https://github.com/', '')}</option>
            ))}
          </select>
        )}
        <input
          type="text"
          value={existingRepoPath}
          onChange={(e) => onSelectRepoPath(e.target.value)}
          placeholder="> github.com/user/repo.git"
          className="w-full bg-term-bg border border-term-border rounded px-3 py-2.5 text-sm text-term-green placeholder-term-green-muted/50 focus-ring terminal-input font-mono"
          aria-label="Repository URL"
        />
        {savedRepos.length > 0 && existingRepoPath && (
          <button
            onClick={() => setSavedRepos(prev => prev.filter(r => r !== existingRepoPath))}
            className="text-[10px] text-term-red hover:text-red-300 mt-1.5 btn-press font-mono"
          >
            [REMOVE FROM SAVED]
          </button>
        )}
      </div>

      {/* Drawing Tools */}
      <div className="divider-dashed pt-4">
        <h3 className="section-header mb-2.5">DRAW TOOLS</h3>
        <DrawingToolsPanel
          curveMode={curveMode}
          setCurveMode={setCurveMode}
          curvePoints={curvePoints}
          onClearCurvePoints={onClearCurvePoints}
          onApplyCurve={onApplyCurve}
          gradientMode={gradientMode}
          setGradientMode={setGradientMode}
          gradientDirection={gradientDirection}
          setGradientDirection={setGradientDirection}
          onApplyGradient={onApplyGradient}
          mirrorMode={mirrorMode}
          setMirrorMode={setMirrorMode}
          mirrorAxis={mirrorAxis}
          setMirrorAxis={setMirrorAxis}
          stampMode={stampMode}
          setStampMode={setStampMode}
          stamps={stamps}
          activeStamp={activeStamp}
          setActiveStamp={setActiveStamp}
          onSaveStamp={onSaveStamp}
          onDeleteStamp={onDeleteStamp}
          hasSelection={hasSelection}
        />
      </div>

      {/* Tools */}
      <div className="divider-dashed pt-4">
        <h3 className="section-header mb-2.5">TOOLS</h3>
        <div className="flex flex-col gap-1">
          {/* Select Mode */}
          <button
            onClick={() => setSelectMode(!selectMode)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
              selectMode
                ? 'bg-blue-500/10 text-blue-400 border-blue-500/40 shadow-[0_0_10px_rgba(96,165,250,0.2)]'
                : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
            }`}
          >
            <span className="w-4 text-center">⬚</span>
            <span className="tracking-wider">SELECT</span>
            {selectMode && <span className="ml-auto text-[10px] bg-blue-500/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
          </button>
          {/* Import Image */}
          <button
            onClick={onImportImage}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">◫</span>
            <span className="tracking-wider">IMPORT IMG</span>
          </button>
          {/* Surprise Me */}
          <button
            onClick={onSurpriseMe}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">?</span>
            <span className="tracking-wider">SURPRISE</span>
          </button>
          {/* Seasonal */}
          <button
            onClick={onSeasonalPick}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">~</span>
            <span className="tracking-wider">SEASONAL</span>
          </button>
          {/* Share */}
          <button
            onClick={onShare}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">&lt;&gt;</span>
            <span className="tracking-wider">SHARE</span>
          </button>
          {/* Animation Preview */}
          <button
            onClick={onToggleAnimation}
            className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
              showAnimation
                ? 'bg-purple-500/10 text-purple-400 border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.2)]'
                : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
            }`}
          >
            <span className="w-4 text-center">▶</span>
            <span className="tracking-wider">ANIMATE</span>
            {showAnimation && <span className="ml-auto text-[10px] bg-purple-500/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
          </button>
          {/* Fetch Heatmap */}
          {ghUsername && (
            <button
              onClick={onFetchHeatmap}
              className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
                showHeatmap
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/40 shadow-[0_0_10px_rgba(96,165,250,0.2)]'
                  : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
              }`}
            >
              <span className="w-4 text-center">≡</span>
              <span className="tracking-wider">HEATMAP</span>
              {showHeatmap && <span className="ml-auto text-[10px] bg-blue-500/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
            </button>
          )}
          {/* Eraser Mode Toggle */}
          <button
            onClick={() => setEraserMode(!eraserMode)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded text-sm btn-press transition-all font-mono border ${
              eraserMode
                ? 'bg-red-500/10 text-term-red border-red-500/40 shadow-[0_0_10px_rgba(255,51,51,0.2)]'
                : 'text-term-green-muted hover:bg-term-border/40 hover:text-term-green border-transparent'
            }`}
          >
            <span className="w-4 text-center">×</span>
            <span className="tracking-wider">ERASER</span>
            {eraserMode && <span className="ml-auto text-[10px] bg-red-500/20 px-1.5 py-0.5 rounded font-mono">ON</span>}
          </button>
          {eraserMode && excludedCellCount > 0 && (
            <button
              onClick={onClearExclusions}
              className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-red hover:bg-red-500/10 btn-press transition-all ml-2 font-mono"
            >
              [CLEAR {excludedCellCount}]
            </button>
          )}
          {/* Date Picker Erase */}
          <button
            onClick={onOpenDatePicker}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">◷</span>
            <span className="tracking-wider">RM BY DATE</span>
            {excludedDateCount > 0 && (
              <span className="ml-auto text-[10px] bg-red-500/10 text-term-red px-1.5 py-0.5 rounded font-mono font-bold">
                {excludedDateCount}
              </span>
            )}
          </button>
          {ghUsername && (
            <button onClick={onImportGitHub} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono">
              <span className="w-4 text-center">↓</span> IMPORT GH
            </button>
          )}
          {lastPushInfo && (
            <button onClick={onUndoPush} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-red hover:bg-red-500/10 btn-press transition-all font-mono">
              <span className="w-4 text-center">↶</span> UNDO PUSH
            </button>
          )}
        </div>
      </div>

      {/* Streak Panel */}
      <div className="divider-dashed pt-4">
        <StreakPanel grid={grid} onFillGaps={onFillGaps} />
      </div>

      {/* FUN Section */}
      <div className="divider-dashed pt-4">
        <h3 className="section-header mb-2.5">FUN</h3>
        <div className="flex flex-col gap-1">
          <button
            onClick={onOpenQRCode}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">▦</span>
            <span className="tracking-wider">[QR CODE]</span>
          </button>
          <button
            onClick={onOpenGameOfLife}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">◉</span>
            <span className="tracking-wider">[GAME OF LIFE]</span>
          </button>
          <button
            onClick={onOpenSnake}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">~</span>
            <span className="tracking-wider">[SNAKE]</span>
          </button>
          <button
            onClick={onOpenGallery}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">⊞</span>
            <span className="tracking-wider">[GALLERY]</span>
          </button>
        </div>
      </div>

      {/* ANALYTICS Section */}
      <div className="divider-dashed pt-4">
        <h3 className="section-header mb-2.5">ANALYTICS</h3>
        <div className="flex flex-col gap-2">
          {/* Year Comparison */}
          <button
            onClick={onOpenYearComparison}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">⇄</span>
            <span className="tracking-wider">[COMPARE]</span>
          </button>

          {/* Goals */}
          <div className="px-2 py-2">
            <h4 className="text-[10px] font-mono text-term-green-muted tracking-wider mb-2">⊕ GOALS</h4>
            <GoalsPanel
              ghUsername={ghUsername}
              settings={goalSettings}
              onSaveSettings={onSaveGoalSettings}
            />
          </div>

          {/* Heatmap Stats */}
          <div className="px-2 py-2">
            <h4 className="text-[10px] font-mono text-term-green-muted tracking-wider mb-2">◈ STATS</h4>
            <HeatmapStatsCard grid={grid} />
          </div>
        </div>
      </div>

      {/* AUTOMATION Section */}
      <div className="divider-dashed pt-4">
        <h3 className="section-header mb-2.5">AUTOMATION</h3>
        <div className="flex flex-col gap-2">
          {/* Auto-fill */}
          <div className="px-2 py-2">
            <h4 className="text-[10px] font-mono text-term-green-muted tracking-wider mb-2">▶ AUTO-FILL</h4>
            <AutoFillPanel grid={grid} onApplyAutoFill={onApplyAutoFill} />
          </div>

          {/* Auto Commit */}
          <div className="px-2 py-2">
            <h4 className="text-[10px] font-mono text-term-green-muted tracking-wider mb-2">⟳ AUTO COMMIT</h4>
            <AutoCommitPanel
              settings={cronSettings}
              onSaveSettings={onSaveGoalSettings}
              onStartCron={onStartCron}
              onStopCron={onStopCron}
              cronStatus={cronStatus}
            />
          </div>

          {/* Batch Push */}
          <button
            onClick={onOpenBatchPush}
            className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono border border-transparent"
          >
            <span className="w-4 text-center">⊕</span>
            <span className="tracking-wider">[BATCH PUSH]</span>
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="divider-dashed pt-4">
        <h3 className="section-header mb-2.5">ACTIONS</h3>
        <div className="flex flex-col gap-1">
          <button onClick={onFlex} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-amber hover:bg-term-amber/10 btn-press transition-all font-mono tracking-wider">
            <span className="w-4 text-center">★</span> FLEX MODE
          </button>
          <button onClick={onClear} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider">
            <span className="w-4 text-center">∅</span> CLEAR
          </button>
          <div className="flex gap-1">
            <button onClick={onUndo} disabled={!canUndo} className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 disabled:opacity-30 disabled:cursor-not-allowed btn-press transition-all font-mono" title="Undo (Ctrl+Z)" aria-label="Undo">
              ← UNDO
            </button>
            <button onClick={onRedo} disabled={!canRedo} className="flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 disabled:opacity-30 disabled:cursor-not-allowed btn-press transition-all font-mono" title="Redo (Ctrl+Y)" aria-label="Redo">
              REDO →
            </button>
          </div>
        </div>
      </div>

      {/* File operations */}
      <div className="divider-dashed pt-4">
        <h3 className="section-header mb-2.5">FILE</h3>
        <div className="flex flex-col gap-1">
          <button onClick={onSave} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider" title="Ctrl+S" aria-label="Save pattern">
            <span className="w-4 text-center">⊞</span> SAVE
          </button>
          <button onClick={onLoad} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider" title="Ctrl+O" aria-label="Load pattern">
            <span className="w-4 text-center">⊟</span> LOAD
          </button>
          <button onClick={onExportPng} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider" title="Ctrl+E" aria-label="Export PNG">
            <span className="w-4 text-center">▣</span> PNG
          </button>
          <button onClick={onExportGif} className="flex items-center gap-2.5 px-3 py-2 rounded text-sm text-term-green-muted hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider" title="Ctrl+G" aria-label="Export GIF">
            <span className="w-4 text-center">▤</span> GIF
          </button>
          {/* GIF frame delay */}
          <div className="flex items-center gap-2 px-3 py-1">
            <span className="text-[10px] text-term-green-muted font-mono">SPEED:</span>
            <input
              type="range"
              min="50"
              max="200"
              step="10"
              value={gifFrameDelay}
              onChange={(e) => setGifFrameDelay(parseInt(e.target.value))}
              className="flex-1 cursor-pointer"
              aria-label="GIF frame delay"
            />
            <span className="text-[10px] font-mono text-term-green-muted w-10 text-right">{gifFrameDelay}ms</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
