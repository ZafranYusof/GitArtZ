const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimize: () => ipcRenderer.invoke('window:minimize'),
  maximize: () => ipcRenderer.invoke('window:maximize'),
  close: () => ipcRenderer.invoke('window:close'),

  // Git operations
  generateCommits: (data) => ipcRenderer.invoke('git:generate-commits', data),
  push: (data) => ipcRenderer.invoke('git:push', data),
  createRepo: (data) => ipcRenderer.invoke('git:create-repo', data),
  getTempPath: () => ipcRenderer.invoke('git:get-temp-path'),
  wipeRepo: (data) => ipcRenderer.invoke('git:wipe-repo', data),
  wipeRemote: (data) => ipcRenderer.invoke('git:wipe-remote', data),

  // Settings
  getGhUser: () => ipcRenderer.invoke('git:gh-user'),
  getGitConfig: () => ipcRenderer.invoke('git:config'),

  // File operations
  savePattern: (grid) => ipcRenderer.invoke('file:save-pattern', grid),
  loadPattern: () => ipcRenderer.invoke('file:load-pattern'),
  exportPng: (grid) => ipcRenderer.invoke('file:export-png', grid),

  // Directory picker
  selectDirectory: () => ipcRenderer.invoke('dialog:select-directory'),

  // Undo push
  undoPush: (data) => ipcRenderer.invoke('git:undo-push', data),
  getRemoteHead: (data) => ipcRenderer.invoke('git:get-remote-head', data),

  // Push info persistence
  savePushInfo: (info) => ipcRenderer.invoke('git:save-push-info', info),
  getPushInfo: () => ipcRenderer.invoke('git:get-push-info'),

  // Import contributions
  importContributions: (data) => ipcRenderer.invoke('git:import-contributions', data),

  // Progress listener
  onProgress: (callback) => {
    ipcRenderer.on('git:progress', (event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('git:progress');
  },

  // Push progress listener
  onPushProgress: (callback) => {
    ipcRenderer.on('git:push-progress', (event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('git:push-progress');
  },

  // --- New APIs for v1.3.0 ---

  // Improvement 9: Schedule push
  schedulePush: (data) => ipcRenderer.invoke('git:schedule-push', data),
  cancelSchedule: () => ipcRenderer.invoke('git:cancel-schedule'),
  onScheduleCountdown: (callback) => {
    ipcRenderer.on('git:schedule-countdown', (event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('git:schedule-countdown');
  },
  onScheduleReady: (callback) => {
    ipcRenderer.on('git:schedule-ready', (event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('git:schedule-ready');
  },

  // Improvement 12: Open external URL
  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url),

  // Improvement 13: Settings persistence
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),

  // Improvement 14: Check system tools
  checkTools: () => ipcRenderer.invoke('system:check-tools'),

  // Improvement 15: Check for updates
  checkUpdate: () => ipcRenderer.invoke('app:check-update'),

  // App version
  getVersion: () => ipcRenderer.invoke('app:get-version'),

  // --- Power Features ---

  // Feature 1: Import image
  importImage: () => ipcRenderer.invoke('image:import'),

  // Feature: Export GIF
  saveGif: (data) => ipcRenderer.invoke('file:save-gif', data),

  // Feature 5: Fetch contribution heatmap
  fetchHeatmap: (data) => ipcRenderer.invoke('git:fetch-heatmap', data),

  // --- Features 9-10: Auto-commit cron & Batch push ---
  cronStart: (settings) => ipcRenderer.invoke('cron:start', settings),
  cronStop: () => ipcRenderer.invoke('cron:stop'),
  cronGetStatus: () => ipcRenderer.invoke('cron:get-status'),
  onCronStatusUpdate: (callback) => {
    ipcRenderer.on('cron:status-update', (event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('cron:status-update');
  },

  // Batch push
  batchPush: (data) => ipcRenderer.invoke('git:batch-push', data),
  onBatchProgress: (callback) => {
    ipcRenderer.on('git:batch-progress', (event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('git:batch-progress');
  },
});
