import React, { useState, useEffect } from 'react';

export default function GoalsPanel({ ghUsername, settings, onSaveSettings }) {
  const [target, setTarget] = useState(settings?.goalTarget || 1000);
  const [goalYear, setGoalYear] = useState(settings?.goalYear || new Date().getFullYear());
  const [currentCount, setCurrentCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(!settings?.goalTarget);

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    if (settings?.goalTarget) setTarget(settings.goalTarget);
    if (settings?.goalYear) setGoalYear(settings.goalYear);
  }, [settings]);

  useEffect(() => {
    fetchCurrentCount();
  }, [ghUsername, goalYear]);

  const fetchCurrentCount = async () => {
    if (!window.electronAPI || !ghUsername) return;
    setLoading(true);
    try {
      const result = await window.electronAPI.fetchHeatmap({ username: ghUsername, year: goalYear });
      if (result.success) {
        let total = 0;
        for (let row = 0; row < 7; row++) {
          for (let col = 0; col < 52; col++) {
            total += result.grid[row]?.[col] || 0;
          }
        }
        setCurrentCount(total);
      }
    } catch {}
    setLoading(false);
  };

  const handleSaveGoal = () => {
    setEditing(false);
    if (onSaveSettings) {
      onSaveSettings({ goalTarget: target, goalYear });
    }
  };

  // Calculate projections
  const now = new Date();
  const startOfYear = new Date(goalYear, 0, 1);
  const endOfYear = new Date(goalYear, 11, 31);
  const totalDaysInYear = Math.ceil((endOfYear - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
  const daysPassed = goalYear === currentYear
    ? Math.ceil((now - startOfYear) / (1000 * 60 * 60 * 24))
    : (goalYear < currentYear ? totalDaysInYear : 0);
  const daysRemaining = Math.max(0, totalDaysInYear - daysPassed);

  const progressPercent = target > 0 ? Math.min(100, (currentCount / target) * 100) : 0;
  const dailyRate = daysPassed > 0 ? currentCount / daysPassed : 0;
  const projectedTotal = Math.round(dailyRate * totalDaysInYear);
  const commitsNeededPerDay = daysRemaining > 0 ? Math.ceil((target - currentCount) / daysRemaining) : 0;
  const onTrack = projectedTotal >= target;

  if (editing || !settings?.goalTarget) {
    return (
      <div className="flex flex-col gap-2">
        <h4 className="text-xs font-mono text-term-green-muted tracking-wider">SET GOAL</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="1"
            max="99999"
            value={target}
            onChange={(e) => setTarget(parseInt(e.target.value) || 1)}
            className="w-20 bg-term-bg border border-term-border rounded px-2 py-1.5 text-sm text-term-green font-mono focus-ring"
          />
          <span className="text-xs text-term-green-muted font-mono">commits in</span>
          <select
            value={goalYear}
            onChange={(e) => setGoalYear(parseInt(e.target.value))}
            className="bg-term-bg border border-term-border rounded px-2 py-1.5 text-sm text-term-green font-mono focus-ring"
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <button
          onClick={handleSaveGoal}
          className="self-start px-3 py-1.5 text-xs btn-primary rounded btn-press font-mono tracking-wider"
        >
          [SET GOAL]
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-mono text-term-green-muted tracking-wider">GOAL {goalYear}</h4>
        <button
          onClick={() => setEditing(true)}
          className="text-[10px] text-term-green-muted hover:text-term-green font-mono btn-press"
        >
          [EDIT]
        </button>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-term-bg rounded h-3 overflow-hidden border border-term-border">
        <div
          className="h-full rounded transition-all duration-500"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: onTrack ? '#39d353' : '#f0883e',
            boxShadow: `0 0 6px ${onTrack ? '#39d353' : '#f0883e'}`,
          }}
        />
      </div>

      {/* Stats */}
      <div className="flex justify-between text-[10px] font-mono">
        <span className="text-term-green glow-sm">{currentCount}</span>
        <span className="text-term-green-muted">/ {target}</span>
      </div>

      <div className="flex flex-col gap-1 text-[10px] font-mono text-term-green-muted">
        <div className="flex justify-between">
          <span>Projected:</span>
          <span className={onTrack ? 'text-term-green glow-sm' : 'text-term-red'}>{projectedTotal}</span>
        </div>
        <div className="flex justify-between">
          <span>Need/day:</span>
          <span className={commitsNeededPerDay <= 5 ? 'text-term-green' : 'text-term-red'}>
            {commitsNeededPerDay > 0 ? commitsNeededPerDay : '✓'}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Days left:</span>
          <span>{daysRemaining}</span>
        </div>
        <div className="flex justify-between">
          <span>Status:</span>
          <span className={onTrack ? 'text-term-green glow-sm' : 'text-term-red'}>
            {onTrack ? 'ON TRACK' : 'BEHIND'}
          </span>
        </div>
      </div>

      {loading && (
        <span className="text-[10px] text-term-green-muted font-mono animate-pulse">Fetching...</span>
      )}

      <button
        onClick={fetchCurrentCount}
        className="self-start text-[10px] text-term-green-muted hover:text-term-green font-mono btn-press mt-1"
      >
        [REFRESH]
      </button>
    </div>
  );
}
