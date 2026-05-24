import React, { useEffect, useRef } from 'react';

export default function PushModal({ onClose, onPush, isGenerating, ghUsername, gitConfig, defaultRepoUrl, savedRepos }) {
  const [tab, setTab] = React.useState('existing');
  const [repoUrl, setRepoUrl] = React.useState(defaultRepoUrl || '');
  const [repoName, setRepoName] = React.useState('github-art');
  const [isPrivate, setIsPrivate] = React.useState(true);
  const [gitName, setGitName] = React.useState(gitConfig?.name || '');
  const [gitEmail, setGitEmail] = React.useState(gitConfig?.email || '');
  const [wipeFirst, setWipeFirst] = React.useState(true);
  const [useSchedule, setUseSchedule] = React.useState(false);
  const [scheduleDelay, setScheduleDelay] = React.useState(30);
  const [multiRepo, setMultiRepo] = React.useState(false);
  const [multiRepoUrls, setMultiRepoUrls] = React.useState(['', '']);
  const modalRef = useRef(null);

  // Focus trap
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first.focus();

    const handleTab = (e) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
      if (e.key === 'Escape') onClose();
    };
    modal.addEventListener('keydown', handleTab);
    return () => modal.removeEventListener('keydown', handleTab);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onPush({
      repoUrl: tab === 'existing' ? repoUrl : '',
      createNew: tab === 'new',
      repoName,
      isPrivate,
      gitName,
      gitEmail,
      wipeFirst,
      scheduleDelay: useSchedule ? scheduleDelay : 0,
      multiRepo,
      multiRepoUrls: multiRepo ? multiRepoUrls.filter(u => u.trim()) : [],
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 modal-backdrop" onClick={onClose}>
      <div
        ref={modalRef}
        className="modal-content rounded-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="push-modal-title"
      >
        <h2 id="push-modal-title" className="text-lg font-bold text-term-green mb-4 font-mono tracking-wider glow-md uppercase">{'>'} PUSH TO GITHUB</h2>

        {ghUsername && (
          <div className="flex items-center gap-2 mb-3 p-2.5 bg-term-bg rounded border border-term-border">
            <span className="text-term-green-dim font-mono text-xs">@</span>
            <span className="text-sm text-term-green-muted font-mono">Logged in as <span className="text-term-green font-bold">{ghUsername}</span></span>
          </div>
        )}

        {(gitEmail || gitConfig?.email) && (
          <div className="flex items-center gap-2 mb-4 p-2.5 bg-term-green/5 rounded border border-term-green/30">
            <span className="text-term-green font-mono text-xs">✓</span>
            <div className="flex flex-col">
              <span className="text-[10px] text-term-green uppercase tracking-wider font-mono">COMMITS WILL USE</span>
              <span className="text-sm text-term-green font-mono">{gitEmail || gitConfig?.email}</span>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-term-bg rounded p-1 border border-term-border">
          <button
            onClick={() => setTab('existing')}
            className={`flex-1 px-3 py-2 rounded text-sm btn-press transition-all font-mono tracking-wider ${
              tab === 'existing' ? 'bg-term-green/10 text-term-green border border-term-green/30' : 'text-term-green-muted hover:text-term-green border border-transparent'
            }`}
          >
            EXISTING
          </button>
          <button
            onClick={() => setTab('new')}
            className={`flex-1 px-3 py-2 rounded text-sm btn-press transition-all font-mono tracking-wider ${
              tab === 'new' ? 'bg-term-green/10 text-term-green border border-term-green/30' : 'text-term-green-muted hover:text-term-green border border-transparent'
            }`}
          >
            CREATE NEW
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {tab === 'existing' ? (
            <div>
              <label className="label-uppercase block mb-1.5">REPOSITORY URL</label>
              {savedRepos && savedRepos.length > 0 && (
                <select
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  className="w-full bg-term-bg border border-term-border rounded px-3 py-1.5 text-xs text-term-green mb-2 focus-ring font-mono"
                >
                  <option value="">Select saved repo...</option>
                  {savedRepos.map((url, i) => (
                    <option key={i} value={url}>{url.replace('https://github.com/', '')}</option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="> github.com/user/repo.git"
                className="w-full bg-term-bg border border-term-border rounded px-3 py-2.5 text-sm text-term-green placeholder-term-green-muted/50 focus-ring terminal-input font-mono"
                required
              />
            </div>
          ) : (
            <>
              <div>
                <label className="label-uppercase block mb-1.5">REPOSITORY NAME</label>
                <input
                  type="text"
                  value={repoName}
                  onChange={(e) => setRepoName(e.target.value)}
                  placeholder="> github-art"
                  className="w-full bg-term-bg border border-term-border rounded px-3 py-2.5 text-sm text-term-green placeholder-term-green-muted/50 focus-ring terminal-input font-mono"
                  required
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={isPrivate} onChange={() => setIsPrivate(true)} />
                  <span className="text-sm text-term-green font-mono">PRIVATE</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={!isPrivate} onChange={() => setIsPrivate(false)} />
                  <span className="text-sm text-term-green font-mono">PUBLIC</span>
                </label>
              </div>
            </>
          )}

          {/* Git identity */}
          <div className="divider-dashed pt-4">
            <h3 className="label-uppercase mb-2">GIT IDENTITY</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={gitName}
                onChange={(e) => setGitName(e.target.value)}
                placeholder="> name"
                className="flex-1 bg-term-bg border border-term-border rounded px-3 py-2.5 text-sm text-term-green placeholder-term-green-muted/50 focus-ring terminal-input font-mono"
              />
              <input
                type="email"
                value={gitEmail}
                onChange={(e) => setGitEmail(e.target.value)}
                placeholder="> email"
                className="flex-1 bg-term-bg border border-term-border rounded px-3 py-2.5 text-sm text-term-green placeholder-term-green-muted/50 focus-ring terminal-input font-mono"
              />
            </div>
          </div>

          {/* Options */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={wipeFirst} onChange={(e) => setWipeFirst(e.target.checked)} className="rounded" />
            <span className="text-sm text-term-green-muted font-mono">Force push (wipe existing)</span>
          </label>

          {/* Schedule option */}
          <div className="divider-dashed pt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={useSchedule} onChange={(e) => setUseSchedule(e.target.checked)} className="rounded" />
              <span className="text-sm text-term-green-muted font-mono">Schedule push</span>
            </label>
            {useSchedule && (
              <div className="flex items-center gap-2 mt-2 animate-fade-in">
                <span className="text-xs text-term-green-muted font-mono">DELAY:</span>
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={scheduleDelay}
                  onChange={(e) => setScheduleDelay(parseInt(e.target.value) || 1)}
                  className="w-20 bg-term-bg border border-term-border rounded px-2 py-1.5 text-sm text-term-green focus-ring font-mono"
                />
                <span className="text-xs text-term-green-muted font-mono">min</span>
              </div>
            )}
          </div>

          {/* Multi-repo split option */}
          <div className="divider-dashed pt-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={multiRepo} onChange={(e) => setMultiRepo(e.target.checked)} className="rounded" />
              <span className="text-sm text-term-green-muted font-mono">Split across repos</span>
            </label>
            {multiRepo && (
              <div className="flex flex-col gap-2 mt-2 animate-fade-in">
                <p className="text-[10px] text-term-green-muted font-mono">Commits distributed evenly. Combined = full intensity.</p>
                {multiRepoUrls.map((url, i) => (
                  <div key={i} className="flex gap-1.5 items-center">
                    <span className="text-[10px] text-term-green-muted w-4 font-mono">{i + 1}.</span>
                    <input
                      type="text"
                      value={url}
                      onChange={(e) => {
                        const updated = [...multiRepoUrls];
                        updated[i] = e.target.value;
                        setMultiRepoUrls(updated);
                      }}
                      placeholder="> github.com/user/repo.git"
                      className="flex-1 bg-term-bg border border-term-border rounded px-2 py-1.5 text-xs text-term-green placeholder-term-green-muted/50 focus-ring font-mono"
                    />
                    {multiRepoUrls.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setMultiRepoUrls(prev => prev.filter((_, idx) => idx !== i))}
                        className="text-term-red hover:text-red-300 text-xs btn-press font-mono"
                      >
                        [×]
                      </button>
                    )}
                  </div>
                ))}
                {multiRepoUrls.length < 5 && (
                  <button
                    type="button"
                    onClick={() => setMultiRepoUrls(prev => [...prev, ''])}
                    className="text-xs text-term-green hover:text-term-green-bright btn-press self-start font-mono"
                  >
                    [+ ADD REPO]
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded text-sm text-term-green-muted border border-term-border hover:bg-term-border/40 hover:text-term-green btn-press transition-all font-mono tracking-wider"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="flex-1 px-4 py-2.5 btn-primary text-sm rounded btn-press disabled:opacity-50 disabled:pointer-events-none font-mono"
            >
              {isGenerating ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  WORKING...
                </span>
              ) : useSchedule ? 'SCHEDULE' : '> PUSH'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
