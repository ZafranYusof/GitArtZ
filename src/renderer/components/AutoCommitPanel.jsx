import React, { useState, useEffect } from 'react';

export default function AutoCommitPanel({ settings, onSaveSettings, onStartCron, onStopCron, cronStatus }) {
  const [enabled, setEnabled] = useState(settings?.autoCronEnabled || false);
  const [startHour, setStartHour] = useState(settings?.autoCronStartHour || 8);
  const [endHour, setEndHour] = useState(settings?.autoCronEndHour || 18);
  const [minIntensity, setMinIntensity] = useState(settings?.autoCronMinIntensity || 1);
  const [maxIntensity, setMaxIntensity] = useState(settings?.autoCronMaxIntensity || 3);

  useEffect(() => {
    if (settings?.autoCronEnabled !== undefined) setEnabled(settings.autoCronEnabled);
    if (settings?.autoCronStartHour !== undefined) setStartHour(settings.autoCronStartHour);
    if (settings?.autoCronEndHour !== undefined) setEndHour(settings.autoCronEndHour);
    if (settings?.autoCronMinIntensity !== undefined) setMinIntensity(settings.autoCronMinIntensity);
    if (settings?.autoCronMaxIntensity !== undefined) setMaxIntensity(settings.autoCronMaxIntensity);
  }, [settings]);

  const handleToggle = () => {
    const newEnabled = !enabled;
    setEnabled(newEnabled);

    const cronSettings = {
      autoCronEnabled: newEnabled,
      autoCronStartHour: startHour,
      autoCronEndHour: endHour,
      autoCronMinIntensity: minIntensity,
      autoCronMaxIntensity: maxIntensity,
    };

    onSaveSettings(cronSettings);

    if (newEnabled) {
      onStartCron(cronSettings);
    } else {
      onStopCron();
    }
  };

  const handleSave = () => {
    const cronSettings = {
      autoCronEnabled: enabled,
      autoCronStartHour: startHour,
      autoCronEndHour: endHour,
      autoCronMinIntensity: minIntensity,
      autoCronMaxIntensity: maxIntensity,
    };
    onSaveSettings(cronSettings);
    if (enabled) {
      onStartCron(cronSettings);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${enabled && cronStatus?.active ? 'bg-term-green animate-pulse' : 'bg-term-red'}`}
            style={{ boxShadow: enabled && cronStatus?.active ? '0 0 6px #39d353' : '0 0 6px #ff3333' }}
          />
          <span className="text-xs font-mono text-term-green-muted">
            {enabled && cronStatus?.active ? 'ACTIVE' : 'INACTIVE'}
          </span>
        </div>
        <button
          onClick={handleToggle}
          className={`px-2.5 py-1 text-[10px] rounded btn-press font-mono tracking-wider border ${
            enabled
              ? 'bg-red-500/10 text-term-red border-red-500/30 hover:bg-red-500/20'
              : 'bg-term-green/10 text-term-green border-term-green/30 hover:bg-term-green/20'
          }`}
        >
          {enabled ? '[STOP]' : '[START]'}
        </button>
      </div>

      {/* Time range */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[9px] text-term-green-muted font-mono tracking-wider">TIME RANGE</span>
        <div className="flex items-center gap-1.5">
          <select
            value={startHour}
            onChange={(e) => setStartHour(parseInt(e.target.value))}
            className="bg-term-bg border border-term-border rounded px-1.5 py-1 text-[10px] text-term-green font-mono focus-ring"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>{String(i).padStart(2, '0')}:00</option>
            ))}
          </select>
          <span className="text-[10px] text-term-green-muted font-mono">to</span>
          <select
            value={endHour}
            onChange={(e) => setEndHour(parseInt(e.target.value))}
            className="bg-term-bg border border-term-border rounded px-1.5 py-1 text-[10px] text-term-green font-mono focus-ring"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>{String(i).padStart(2, '0')}:00</option>
            ))}
          </select>
        </div>
      </div>

      {/* Intensity range */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[9px] text-term-green-muted font-mono tracking-wider">INTENSITY (commits/day)</span>
        <div className="flex items-center gap-1.5">
          <select
            value={minIntensity}
            onChange={(e) => setMinIntensity(parseInt(e.target.value))}
            className="bg-term-bg border border-term-border rounded px-1.5 py-1 text-[10px] text-term-green font-mono focus-ring"
          >
            {[1, 2, 3, 4, 5].map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
          <span className="text-[10px] text-term-green-muted font-mono">to</span>
          <select
            value={maxIntensity}
            onChange={(e) => setMaxIntensity(parseInt(e.target.value))}
            className="bg-term-bg border border-term-border rounded px-1.5 py-1 text-[10px] text-term-green font-mono focus-ring"
          >
            {[1, 2, 3, 4, 5].map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Status info */}
      {cronStatus && (
        <div className="flex flex-col gap-1 mt-1 p-2 bg-term-bg rounded border border-term-border">
          <div className="flex justify-between text-[9px] font-mono">
            <span className="text-term-green-muted">Last push:</span>
            <span className="text-term-green">
              {cronStatus.lastPush ? new Date(cronStatus.lastPush).toLocaleTimeString() : 'Never'}
            </span>
          </div>
          <div className="flex justify-between text-[9px] font-mono">
            <span className="text-term-green-muted">Next push:</span>
            <span className="text-term-green">
              {cronStatus.nextPush ? new Date(cronStatus.nextPush).toLocaleTimeString() : 'Pending...'}
            </span>
          </div>
          <div className="flex justify-between text-[9px] font-mono">
            <span className="text-term-green-muted">Total today:</span>
            <span className="text-term-green glow-sm">{cronStatus.todayCount || 0}</span>
          </div>
        </div>
      )}

      {/* Save button */}
      {enabled && (
        <button
          onClick={handleSave}
          className="self-start px-2.5 py-1 text-[10px] text-term-green-muted hover:text-term-green border border-term-border rounded btn-press font-mono tracking-wider hover:bg-term-border/40"
        >
          [SAVE SETTINGS]
        </button>
      )}
    </div>
  );
}
