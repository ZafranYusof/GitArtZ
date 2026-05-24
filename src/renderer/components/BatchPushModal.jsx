import React, { useState } from 'react';

export default function BatchPushModal({ onClose, onBatchPush, isGenerating, ghUsername, gitConfig }) {
  const [repoUrls, setRepoUrls] = useState(['', '']);
  const [gitName, setGitName] = useState(gitConfig?.name || '');
  const [gitEmail, setGitEmail] = useState(gitConfig?.email || '');
  const [wipeFirst, setWipeFirst] = useState(true);
  const [progress, setProgress] = useState(null); // { current, total, currentRepo }

  const handleAddRepo = () => {
    if (repoUrls.length < 5) {
      setRepoUrls([...repoUrls, '']);
    }
  };

  const handleRemoveRepo = (idx) => {
    if (repoUrls.length > 2) {
      setRepoUrls(repoUrls.filter((_, i) => i !== idx));
    }
  };

  const handleUrlChange = (idx, value) => {
    const updated = [...repoUrls];
    updated[idx] = value;
    setRepoUrls(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validUrls = repoUrls.filter((u) => u.trim());
    if (validUrls.length < 1) return;
    onBatchPush({
      repoUrls: validUrls,
      gitName: gitName || gitConfig?.name,
      gitEmail: gitEmail || gitConfig?.email,
      wipeFirst,
    });
  };

  const validCount = repoUrls.filter((u) => u.trim()).length;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 modal-backdrop" onClick={onClose}>
      <div
        className="modal-content rounded-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="batch-push-title"
      >
        <h2 id="batch-push-title" className="text-lg font-bold text-term-green mb-4 font-mono tracking-wider glow-md uppercase">
          {'>'} BATCH PUSH
        </h2>

        <p className="text-xs text-term-green-muted font-mono mb-4 leading-relaxed">
          Push the SAME pattern to multiple repos simultaneously. Maximizes contribution intensity across accounts.
        </p>

        {ghUsername && (
          <div className="flex items-center gap-2 mb-3 p-2 bg-term-bg rounded border border-term-border">
            <span className="text-term-green-dim font-mono text-xs">@</span>
            <span className="text-xs text-term-green-muted font-mono">
              Logged in as <span className="text-term-green font-bold">{ghUsername}</span>
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {/* Repo URLs */}
          <div className="flex flex-col gap-2">
            <label className="label-uppercase">REPOSITORIES (up to 5)</label>
            {repoUrls.map((url, i) => (
              <div key={i} className="flex gap-1.5 items-center">
                <span className="text-[10px] text-term-green-muted w-4 font-mono">{i + 1}.</span>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => handleUrlChange(i, e.target.value)}
                  placeholder="> github.com/user/repo.git"
                  className="flex-1 bg-term-bg border border-term-border rounded px-2.5 py-2 text-xs text-term-green placeholder-term-green-muted/50 focus-ring font-mono"
                />
                {repoUrls.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRepo(i)}
                    className="text-term-red hover:text-red-300 text-xs btn-press font-mono"
                  >
                    [×]
                  </button>
                )}
              </div>
            ))}
            {repoUrls.length < 5 && (
              <button
                type="button"
                onClick={handleAddRepo}
                className="text-xs text-term-green hover:text-term-green-bright btn-press self-start font-mono"
              >
                [+ ADD REPO]
              </button>
            )}
          </div>

          {/* Git identity */}
          <div className="divider-dashed pt-3">
            <h3 className="label-uppercase mb-2">GIT IDENTITY</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={gitName}
                onChange={(e) => setGitName(e.target.value)}
                placeholder="> name"
                className="flex-1 bg-term-bg border border-term-border rounded px-2.5 py-2 text-xs text-term-green placeholder-term-green-muted/50 focus-ring font-mono"
              />
              <input
                type="email"
                value={gitEmail}
                onChange={(e) => setGitEmail(e.target.value)}
                placeholder="> email"
                className="flex-1 bg-term-bg border border-term-border rounded px-2.5 py-2 text-xs text-term-green placeholder-term-green-muted/50 focus-ring font-mono"
              />
            </div>
          </div>

          {/* Options */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={wipeFirst} onChange={(e) => setWipeFirst(e.target.checked)} className="rounded" />
            <span className="text-xs text-term-green-muted font-mono">Force push (wipe existing)</span>
          </label>

          {/* Progress */}
          {progress && (
            <div className="p-2 bg-term-bg rounded border border-term-border">
              <div className="flex justify-between text-[10px] font-mono mb-1">
                <span className="text-term-green-muted">Pushing repo {progress.current}/{progress.total}</span>
                <span className="text-term-green glow-sm">{progress.currentRepo}</span>
              </div>
              <div className="w-full bg-term-surface rounded h-1.5 overflow-hidden">
                <div
                  className="h-full rounded transition-all duration-300"
                  style={{
                    width: `${(progress.current / progress.total) * 100}%`,
                    backgroundColor: '#39d353',
                    boxShadow: '0 0 4px #39d353',
                  }}
                />
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded text-sm text-term-green-muted border border-term-border hover:bg-term-border/40 hover:text-term-green btn-press font-mono tracking-wider"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={isGenerating || validCount < 1}
              className="flex-1 px-4 py-2.5 btn-primary text-sm rounded btn-press disabled:opacity-50 disabled:pointer-events-none font-mono"
            >
              {isGenerating ? 'PUSHING...' : `[BATCH PUSH] (${validCount})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
