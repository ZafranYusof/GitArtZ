const { app, BrowserWindow, ipcMain, dialog, shell, nativeImage } = require('electron');
const path = require('path');
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const zlib = require('zlib');
const https = require('https');

// Minimal PNG encoder (no external deps)
function createPng(width, height, rgbaPixels) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;
  ihdrData[9] = 6;
  ihdrData[10] = 0;
  ihdrData[11] = 0;
  ihdrData[12] = 0;
  const ihdr = createChunk('IHDR', ihdrData);

  const rawData = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (1 + width * 4);
    rawData[rowOffset] = 0;
    for (let x = 0; x < width; x++) {
      const srcIdx = (y * width + x) * 4;
      const dstIdx = rowOffset + 1 + x * 4;
      rawData[dstIdx] = rgbaPixels[srcIdx];
      rawData[dstIdx + 1] = rgbaPixels[srcIdx + 1];
      rawData[dstIdx + 2] = rgbaPixels[srcIdx + 2];
      rawData[dstIdx + 3] = rgbaPixels[srcIdx + 3];
    }
  }
  const compressed = zlib.deflateSync(rawData);
  const idat = createChunk('IDAT', compressed);
  const iend = createChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([signature, ihdr, idat, iend]);
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, 'ascii');
  const crcData = Buffer.concat([typeBuffer, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcData), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// --- Settings persistence (JSON file in userData) ---
const settingsFile = path.join(app.getPath('userData'), 'gitart-settings.json');

function loadSettings() {
  try {
    if (fs.existsSync(settingsFile)) {
      return JSON.parse(fs.readFileSync(settingsFile, 'utf-8'));
    }
  } catch {}
  return {};
}

function saveSettings(settings) {
  try {
    fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2));
  } catch {}
}

// --- Scheduled push tracking ---
let scheduledPushTimer = null;
let scheduledPushInfo = null;

// --- Auto-commit cron state ---
let autoCronTimer = null;
let autoCronSettings = null;
let autoCronStatus = { active: false, lastPush: null, nextPush: null, todayCount: 0 };

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0a0a0a',
    icon: path.join(__dirname, '../../build/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Window controls
ipcMain.handle('window:minimize', () => mainWindow?.minimize());
ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});
ipcMain.handle('window:close', () => mainWindow?.close());

// GitHub user detection
ipcMain.handle('git:gh-user', async () => {
  try {
    const output = execSync('gh auth status', { encoding: 'utf-8', stderr: 'pipe' });
    const match = output.match(/Logged in to github\.com account (\S+)/i)
      || output.match(/account (\S+)/i)
      || output.match(/Logged in to github\.com as (\S+)/i);
    return match ? match[1] : null;
  } catch (err) {
    const stderr = err.stderr?.toString() || err.stdout?.toString() || '';
    const match = stderr.match(/Logged in to github\.com account (\S+)/i)
      || stderr.match(/account (\S+)/i)
      || stderr.match(/Logged in to github\.com as (\S+)/i);
    return match ? match[1] : null;
  }
});

// Git config detection
ipcMain.handle('git:config', async () => {
  try {
    const name = execSync('git config --global user.name', { encoding: 'utf-8' }).trim();
    const email = execSync('git config --global user.email', { encoding: 'utf-8' }).trim();
    return { name, email };
  } catch {
    return { name: '', email: '' };
  }
});

// --- Improvement 14: Check if git and gh CLI are installed ---
ipcMain.handle('system:check-tools', async () => {
  const results = { git: false, gh: false };
  try {
    execSync('where git', { encoding: 'utf-8', stdio: 'pipe' });
    results.git = true;
  } catch {}
  try {
    execSync('where gh', { encoding: 'utf-8', stdio: 'pipe' });
    results.gh = true;
  } catch {}
  return results;
});

// --- Improvement 15: Check for updates from GitHub releases ---
ipcMain.handle('app:check-update', async () => {
  const currentVersion = require('../../package.json').version;
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.github.com',
      path: '/repos/zafran-lab/git-art/releases/latest',
      headers: { 'User-Agent': 'GitArt-App' },
      timeout: 10000,
    };
    const req = https.get(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const release = JSON.parse(data);
          const latestVersion = (release.tag_name || '').replace(/^v/, '');
          if (latestVersion && latestVersion !== currentVersion && compareVersions(latestVersion, currentVersion) > 0) {
            resolve({ hasUpdate: true, version: latestVersion, url: release.html_url || '' });
          } else {
            resolve({ hasUpdate: false });
          }
        } catch {
          resolve({ hasUpdate: false });
        }
      });
    });
    req.on('error', () => resolve({ hasUpdate: false }));
    req.on('timeout', () => { req.destroy(); resolve({ hasUpdate: false }); });
  });
});

function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

// --- Improvement 12: Open profile in browser ---
ipcMain.handle('shell:open-external', async (event, url) => {
  if (url && (url.startsWith('https://') || url.startsWith('http://'))) {
    await shell.openExternal(url);
    return { success: true };
  }
  return { success: false, error: 'Invalid URL' };
});

// --- Improvement 13: Settings persistence ---
ipcMain.handle('settings:load', async () => {
  return loadSettings();
});

ipcMain.handle('settings:save', async (event, settings) => {
  saveSettings(settings);
  return { success: true };
});

// --- Improvement 9: Schedule push ---
ipcMain.handle('git:schedule-push', async (event, { delayMs, pushData }) => {
  // Cancel any existing scheduled push
  if (scheduledPushTimer) {
    clearTimeout(scheduledPushTimer);
    scheduledPushTimer = null;
  }

  scheduledPushInfo = { startTime: Date.now(), delayMs, pushData };

  // Send countdown updates
  const countdownInterval = setInterval(() => {
    if (!scheduledPushInfo) {
      clearInterval(countdownInterval);
      return;
    }
    const elapsed = Date.now() - scheduledPushInfo.startTime;
    const remaining = Math.max(0, delayMs - elapsed);
    if (mainWindow) {
      mainWindow.webContents.send('git:schedule-countdown', { remaining, total: delayMs });
    }
    if (remaining <= 0) {
      clearInterval(countdownInterval);
    }
  }, 1000);

  scheduledPushTimer = setTimeout(() => {
    scheduledPushTimer = null;
    scheduledPushInfo = null;
    clearInterval(countdownInterval);
    if (mainWindow) {
      mainWindow.webContents.send('git:schedule-ready', pushData);
    }
  }, delayMs);

  return { success: true, scheduledAt: Date.now(), executeAt: Date.now() + delayMs };
});

ipcMain.handle('git:cancel-schedule', async () => {
  if (scheduledPushTimer) {
    clearTimeout(scheduledPushTimer);
    scheduledPushTimer = null;
    scheduledPushInfo = null;
    return { success: true };
  }
  return { success: false, error: 'No scheduled push' };
});

// --- Improvement 10: Get app version ---
ipcMain.handle('app:get-version', async () => {
  return require('../../package.json').version;
});

// Generate commits
ipcMain.handle('git:generate-commits', async (event, { dates, repoPath, gitName, gitEmail }) => {
  try {
    if (!fs.existsSync(repoPath)) {
      fs.mkdirSync(repoPath, { recursive: true });
    }

    const gitDir = path.join(repoPath, '.git');
    if (!fs.existsSync(gitDir)) {
      execSync('git init', { cwd: repoPath });
    }

    let userName = gitName;
    let userEmail = gitEmail;
    if (!userName) {
      try { userName = execSync('git config --global user.name', { encoding: 'utf-8' }).trim(); } catch { userName = 'GitArt User'; }
    }
    if (!userEmail) {
      try { userEmail = execSync('git config --global user.email', { encoding: 'utf-8' }).trim(); } catch { userEmail = 'gitart@example.com'; }
    }
    execSync(`git config user.email "${userEmail}"`, { cwd: repoPath });
    execSync(`git config user.name "${userName}"`, { cwd: repoPath });

    const totalCommits = dates.reduce((sum, d) => sum + d.count, 0);
    let completed = 0;

    for (const { date, count } of dates) {
      for (let i = 0; i < count; i++) {
        const hour = Math.floor(Math.random() * 14) + 8;
        const minute = Math.floor(Math.random() * 60);
        const second = Math.floor(Math.random() * 60);
        const timestamp = `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;

        const filePath = path.join(repoPath, 'contributions.md');
        const content = `Contribution: ${date} #${i + 1} at ${timestamp}\n`;
        fs.appendFileSync(filePath, content);

        execSync('git add .', { cwd: repoPath });

        const env = {
          ...process.env,
          GIT_AUTHOR_DATE: timestamp,
          GIT_COMMITTER_DATE: timestamp,
        };

        execSync(`git commit -m "contrib: ${date} #${i + 1}" --allow-empty`, {
          cwd: repoPath,
          env,
          maxBuffer: 10 * 1024 * 1024,
        });

        completed++;
        if (completed % 5 === 0 || completed === totalCommits) {
          event.sender.send('git:progress', { completed, total: totalCommits });
        }
      }
    }

    return { success: true, totalCommits: completed };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Push to remote
ipcMain.handle('git:push', async (event, { repoPath, remoteUrl }) => {
  try {
    try {
      execSync('git remote get-url origin', { cwd: repoPath });
      execSync(`git remote set-url origin "${remoteUrl}"`, { cwd: repoPath });
    } catch {
      execSync(`git remote add origin "${remoteUrl}"`, { cwd: repoPath });
    }

    execSync('git branch -M main', { cwd: repoPath });

    const { spawn } = require('child_process');
    return new Promise((resolve) => {
      const pushProcess = spawn('git', ['push', '-u', 'origin', 'main', '--force', '--progress'], {
        cwd: repoPath,
        env: process.env,
      });

      let stderr = '';
      pushProcess.stderr.on('data', (data) => {
        stderr += data.toString();
        const progressMatch = data.toString().match(/(\d+)%/);
        if (progressMatch) {
          event.sender.send('git:push-progress', { percent: parseInt(progressMatch[1]), message: data.toString().trim() });
        } else {
          event.sender.send('git:push-progress', { percent: -1, message: data.toString().trim() });
        }
      });

      pushProcess.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true });
        } else {
          resolve({ success: false, error: stderr || `Push failed with code ${code}` });
        }
      });

      pushProcess.on('error', (err) => {
        resolve({ success: false, error: err.message });
      });

      setTimeout(() => {
        pushProcess.kill();
        resolve({ success: false, error: 'Push timed out after 5 minutes. Try pushing fewer commits or check your connection.' });
      }, 5 * 60 * 1000);
    });
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Create repo via gh CLI
ipcMain.handle('git:create-repo', async (event, { name, isPrivate }) => {
  try {
    const visibility = isPrivate ? '--private' : '--public';
    execSync(`gh repo create "${name}" ${visibility} --yes`, {
      encoding: 'utf-8',
    });

    let username = '';
    try {
      const output = execSync('gh api user --jq .login', { encoding: 'utf-8' }).trim();
      username = output;
    } catch {
      username = 'user';
    }

    return { success: true, url: `https://github.com/${username}/${name}.git` };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get temp path
ipcMain.handle('git:get-temp-path', () => {
  return path.join(os.tmpdir(), 'gitart-repo-' + Date.now());
});

// Save pattern as JSON
ipcMain.handle('file:save-pattern', async (event, grid) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Save Pattern',
      defaultPath: 'gitart-pattern.json',
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
    });

    if (result.canceled) return { success: false, cancelled: true };

    const data = JSON.stringify({ version: 1, grid }, null, 2);
    fs.writeFileSync(result.filePath, data, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Load pattern from JSON
ipcMain.handle('file:load-pattern', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Load Pattern',
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
      properties: ['openFile'],
    });

    if (result.canceled) return { success: false, cancelled: true };

    const data = fs.readFileSync(result.filePaths[0], 'utf-8');
    const parsed = JSON.parse(data);

    if (!parsed.grid || !Array.isArray(parsed.grid)) {
      return { success: false, error: 'Invalid pattern file' };
    }

    return { success: true, grid: parsed.grid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Export grid as PNG
ipcMain.handle('file:export-png', async (event, grid) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Export as PNG',
      defaultPath: 'gitart-export.png',
      filters: [{ name: 'PNG Images', extensions: ['png'] }],
    });

    if (result.canceled) return { success: false, cancelled: true };

    const CELL_SIZE = 12;
    const GAP = 3;
    const ROWS = 7;
    const COLS = 52;
    const width = COLS * (CELL_SIZE + GAP) - GAP;
    const height = ROWS * (CELL_SIZE + GAP) - GAP;

    const colors = {
      0: [22, 27, 34],
      1: [14, 68, 41],
      2: [0, 109, 50],
      3: [38, 166, 65],
      4: [57, 211, 83],
    };

    const pixels = Buffer.alloc(width * height * 4);

    for (let i = 0; i < width * height; i++) {
      pixels[i * 4] = 10;
      pixels[i * 4 + 1] = 10;
      pixels[i * 4 + 2] = 10;
      pixels[i * 4 + 3] = 255;
    }

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const level = grid[row]?.[col] || 0;
        const color = colors[level];
        const x = col * (CELL_SIZE + GAP);
        const y = row * (CELL_SIZE + GAP);

        for (let dy = 0; dy < CELL_SIZE; dy++) {
          for (let dx = 0; dx < CELL_SIZE; dx++) {
            const px = x + dx;
            const py = y + dy;
            if (px < width && py < height) {
              const idx = (py * width + px) * 4;
              pixels[idx] = color[0];
              pixels[idx + 1] = color[1];
              pixels[idx + 2] = color[2];
              pixels[idx + 3] = 255;
            }
          }
        }
      }
    }

    const pngBuffer = createPng(width, height, pixels);
    fs.writeFileSync(result.filePath, pngBuffer);

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Save GIF file
ipcMain.handle('file:save-gif', async (event, gifData) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Export as GIF',
      defaultPath: 'gitart-animation.gif',
      filters: [{ name: 'GIF Images', extensions: ['gif'] }],
    });

    if (result.canceled) return { success: false, cancelled: true };

    const buffer = Buffer.from(gifData);
    fs.writeFileSync(result.filePath, buffer);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Wipe repo
ipcMain.handle('git:wipe-repo', async (event, { repoPath }) => {
  try {
    if (fs.existsSync(repoPath)) {
      fs.rmSync(repoPath, { recursive: true, force: true });
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Wipe remote repo before push
ipcMain.handle('git:wipe-remote', async (event, { repoPath, remoteUrl }) => {
  try {
    const tmpWipe = path.join(os.tmpdir(), 'gitart-wipe-' + Date.now());
    fs.mkdirSync(tmpWipe, { recursive: true });
    execSync('git init', { cwd: tmpWipe });
    execSync('git config user.email "gitart@wipe.tmp"', { cwd: tmpWipe });
    execSync('git config user.name "GitArt"', { cwd: tmpWipe });
    execSync('git commit --allow-empty -m "wipe"', { cwd: tmpWipe });
    execSync('git branch -M main', { cwd: tmpWipe });
    execSync(`git remote add origin "${remoteUrl}"`, { cwd: tmpWipe });
    execSync('git push -u origin main --force', { cwd: tmpWipe });
    fs.rmSync(tmpWipe, { recursive: true, force: true });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Select directory dialog
ipcMain.handle('dialog:select-directory', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Select Repository Folder',
      properties: ['openDirectory', 'createDirectory'],
    });
    if (result.canceled) return { success: false, cancelled: true };
    return { success: true, path: result.filePaths[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Undo last push
ipcMain.handle('git:undo-push', async (event, { remoteUrl, previousHash }) => {
  try {
    const tmpUndo = path.join(os.tmpdir(), 'gitart-undo-' + Date.now());
    fs.mkdirSync(tmpUndo, { recursive: true });
    execSync(`git clone "${remoteUrl}" .`, { cwd: tmpUndo, timeout: 60000 });
    execSync(`git reset --hard ${previousHash}`, { cwd: tmpUndo });
    execSync('git push --force origin main', { cwd: tmpUndo });
    fs.rmSync(tmpUndo, { recursive: true, force: true });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get last commit hash from remote
ipcMain.handle('git:get-remote-head', async (event, { remoteUrl }) => {
  try {
    const output = execSync(`git ls-remote "${remoteUrl}" HEAD`, { encoding: 'utf-8', timeout: 15000 });
    const hash = output.split('\t')[0]?.trim();
    return { success: true, hash: hash || null };
  } catch (error) {
    return { success: false, hash: null, error: error.message };
  }
});

// Import GitHub contributions via gh CLI
ipcMain.handle('git:import-contributions', async (event, { username, year }) => {
  try {
    const query = `
      query($username: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $username) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              weeks {
                contributionDays {
                  contributionCount
                  date
                  weekday
                }
              }
            }
          }
        }
      }
    `;
    const from = `${year}-01-01T00:00:00Z`;
    const to = `${year}-12-31T23:59:59Z`;
    const variables = JSON.stringify({ username, from, to });

    const result = execSync(
      `gh api graphql -f query="${query.replace(/\n/g, ' ').replace(/"/g, '\\"')}" -f variables="${variables.replace(/"/g, '\\"')}"`,
      { encoding: 'utf-8', timeout: 30000 }
    );

    const data = JSON.parse(result);
    const weeks = data?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;

    if (!weeks) return { success: false, error: 'Could not fetch contribution data' };

    const grid = Array.from({ length: 7 }, () => Array(52).fill(0));

    for (let w = 0; w < Math.min(weeks.length, 52); w++) {
      const days = weeks[w].contributionDays;
      for (const day of days) {
        const row = day.weekday;
        if (row >= 0 && row < 7 && w < 52) {
          const count = day.contributionCount;
          let level = 0;
          if (count > 0) level = 1;
          if (count >= 3) level = 2;
          if (count >= 6) level = 3;
          if (count >= 10) level = 4;
          grid[row][w] = level;
        }
      }
    }

    return { success: true, grid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Store/retrieve last push info
const lastPushFile = path.join(app.getPath('userData'), 'last-push.json');

ipcMain.handle('git:save-push-info', async (event, info) => {
  try {
    fs.writeFileSync(lastPushFile, JSON.stringify(info, null, 2));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('git:get-push-info', async () => {
  try {
    if (fs.existsSync(lastPushFile)) {
      const data = JSON.parse(fs.readFileSync(lastPushFile, 'utf-8'));
      return { success: true, data };
    }
    return { success: true, data: null };
  } catch (error) {
    return { success: false, data: null };
  }
});

// --- Feature 1: Import Image ---
ipcMain.handle('image:import', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Import Image',
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'bmp', 'gif', 'webp'] }],
      properties: ['openFile'],
    });
    if (result.canceled) return { success: false, cancelled: true };

    const filePath = result.filePaths[0];
    const img = nativeImage.createFromPath(filePath);
    if (img.isEmpty()) return { success: false, error: 'Could not read image' };

    // Resize to 52x7 (width x height)
    const resized = img.resize({ width: 52, height: 7, quality: 'best' });
    const bitmap = resized.toBitmap();
    const size = resized.getSize();

    // Convert to 7x52 grid with grayscale -> contribution levels
    const grid = Array.from({ length: 7 }, () => Array(52).fill(0));
    for (let y = 0; y < size.height; y++) {
      for (let x = 0; x < size.width; x++) {
        const offset = (y * size.width + x) * 4; // BGRA format
        const b = bitmap[offset];
        const g = bitmap[offset + 1];
        const r = bitmap[offset + 2];
        // Convert to grayscale
        const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        // Map grayscale to levels: darker = higher contribution
        // 0-51 -> level 4, 52-102 -> level 3, 103-153 -> level 2, 154-204 -> level 1, 205-255 -> level 0
        let level = 0;
        if (gray <= 51) level = 4;
        else if (gray <= 102) level = 3;
        else if (gray <= 153) level = 2;
        else if (gray <= 204) level = 1;
        else level = 0;
        grid[y][x] = level;
      }
    }

    return { success: true, grid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// --- Feature 5: Fetch contribution heatmap for comparison ---
ipcMain.handle('git:fetch-heatmap', async (event, { username, year }) => {
  try {
    const query = `query($username: String!, $from: DateTime!, $to: DateTime!) { user(login: $username) { contributionsCollection(from: $from, to: $to) { contributionCalendar { weeks { contributionDays { contributionCount date weekday } } } } } }`;
    const from = `${year}-01-01T00:00:00Z`;
    const to = `${year}-12-31T23:59:59Z`;

    const cmd = `gh api graphql -f query="${query}" --jq ".data.user.contributionsCollection.contributionCalendar.weeks" -f username="${username}" -f from="${from}" -f to="${to}"`;

    // Use the proper graphql approach
    const queryEscaped = query.replace(/"/g, '\\"');
    const variables = JSON.stringify({ username, from, to }).replace(/"/g, '\\"');
    const result = execSync(
      `gh api graphql -f query="${queryEscaped}" -f variables="${variables}"`,
      { encoding: 'utf-8', timeout: 30000 }
    );

    const data = JSON.parse(result);
    const weeks = data?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;

    if (!weeks) return { success: false, error: 'Could not fetch contribution data' };

    const grid = Array.from({ length: 7 }, () => Array(52).fill(0));

    for (let w = 0; w < Math.min(weeks.length, 52); w++) {
      const days = weeks[w].contributionDays;
      for (const day of days) {
        const row = day.weekday;
        if (row >= 0 && row < 7 && w < 52) {
          const count = day.contributionCount;
          let level = 0;
          if (count > 0) level = 1;
          if (count >= 3) level = 2;
          if (count >= 6) level = 3;
          if (count >= 10) level = 4;
          grid[row][w] = level;
        }
      }
    }

    return { success: true, grid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// --- Feature 9: Auto-commit cron ---
function doAutoCronPush() {
  if (!autoCronSettings) return;

  const settings = loadSettings();
  const repoUrl = settings.repoUrl;
  if (!repoUrl) {
    autoCronStatus.lastError = 'No repo URL configured';
    if (mainWindow) mainWindow.webContents.send('cron:status-update', autoCronStatus);
    return;
  }

  const now = new Date();
  const hour = now.getHours();
  const startHour = autoCronSettings.autoCronStartHour || 8;
  const endHour = autoCronSettings.autoCronEndHour || 18;

  // Only push within time range
  if (hour < startHour || hour >= endHour) {
    scheduleNextCronPush();
    return;
  }

  const minI = autoCronSettings.autoCronMinIntensity || 1;
  const maxI = autoCronSettings.autoCronMaxIntensity || 3;
  const count = Math.floor(Math.random() * (maxI - minI + 1)) + minI;

  const repoPath = path.join(os.tmpdir(), 'gitart-cron-' + Date.now());
  const dateStr = now.toISOString().split('T')[0];

  try {
    fs.mkdirSync(repoPath, { recursive: true });
    execSync('git init', { cwd: repoPath });

    let userName = '', userEmail = '';
    try { userName = execSync('git config --global user.name', { encoding: 'utf-8' }).trim(); } catch { userName = 'GitArt Auto'; }
    try { userEmail = execSync('git config --global user.email', { encoding: 'utf-8' }).trim(); } catch { userEmail = 'gitart@auto.dev'; }
    execSync(`git config user.email "${userEmail}"`, { cwd: repoPath });
    execSync(`git config user.name "${userName}"`, { cwd: repoPath });

    for (let i = 0; i < count; i++) {
      const h = hour + Math.floor(Math.random() * 2);
      const m = Math.floor(Math.random() * 60);
      const s = Math.floor(Math.random() * 60);
      const timestamp = `${dateStr}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      const filePath = path.join(repoPath, 'contributions.md');
      fs.appendFileSync(filePath, `Auto contribution: ${timestamp} #${i + 1}\n`);
      execSync('git add .', { cwd: repoPath });
      execSync(`git commit -m "auto: ${dateStr} #${i + 1}" --allow-empty`, {
        cwd: repoPath,
        env: { ...process.env, GIT_AUTHOR_DATE: timestamp, GIT_COMMITTER_DATE: timestamp },
      });
    }

    // Push
    try { execSync('git remote get-url origin', { cwd: repoPath }); execSync(`git remote set-url origin "${repoUrl}"`, { cwd: repoPath }); } catch { execSync(`git remote add origin "${repoUrl}"`, { cwd: repoPath }); }
    execSync('git branch -M main', { cwd: repoPath });
    execSync('git push -u origin main --force', { cwd: repoPath, timeout: 120000 });

    autoCronStatus.lastPush = Date.now();
    autoCronStatus.todayCount = (autoCronStatus.todayCount || 0) + count;
    autoCronStatus.lastError = null;

    // Cleanup
    try { fs.rmSync(repoPath, { recursive: true, force: true }); } catch {}
  } catch (error) {
    autoCronStatus.lastError = error.message;
    try { fs.rmSync(repoPath, { recursive: true, force: true }); } catch {}
  }

  if (mainWindow) mainWindow.webContents.send('cron:status-update', autoCronStatus);
  scheduleNextCronPush();
}

function scheduleNextCronPush() {
  if (!autoCronSettings || !autoCronStatus.active) return;

  // Random interval between 1-4 hours
  const minDelay = 60 * 60 * 1000; // 1 hour
  const maxDelay = 4 * 60 * 60 * 1000; // 4 hours
  const delay = Math.floor(Math.random() * (maxDelay - minDelay)) + minDelay;

  autoCronStatus.nextPush = Date.now() + delay;
  if (mainWindow) mainWindow.webContents.send('cron:status-update', autoCronStatus);

  if (autoCronTimer) clearTimeout(autoCronTimer);
  autoCronTimer = setTimeout(doAutoCronPush, delay);
}

ipcMain.handle('cron:start', async (event, cronSettings) => {
  autoCronSettings = cronSettings;
  autoCronStatus = { active: true, lastPush: null, nextPush: null, todayCount: 0, lastError: null };

  // Reset today count at midnight
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const msUntilMidnight = midnight - now;
  setTimeout(() => { autoCronStatus.todayCount = 0; }, msUntilMidnight);

  scheduleNextCronPush();
  return { success: true, status: autoCronStatus };
});

ipcMain.handle('cron:stop', async () => {
  if (autoCronTimer) {
    clearTimeout(autoCronTimer);
    autoCronTimer = null;
  }
  autoCronSettings = null;
  autoCronStatus = { active: false, lastPush: autoCronStatus.lastPush, nextPush: null, todayCount: autoCronStatus.todayCount, lastError: null };
  if (mainWindow) mainWindow.webContents.send('cron:status-update', autoCronStatus);
  return { success: true, status: autoCronStatus };
});

ipcMain.handle('cron:get-status', async () => {
  return autoCronStatus;
});

// --- Feature 10: Batch push (same pattern to multiple repos) ---
ipcMain.handle('git:batch-push', async (event, { dates, repoUrls, gitName, gitEmail, wipeFirst }) => {
  const results = [];
  const total = repoUrls.length;

  for (let i = 0; i < total; i++) {
    const remoteUrl = repoUrls[i];
    if (!remoteUrl.trim()) continue;

    event.sender.send('git:batch-progress', { current: i + 1, total, currentRepo: remoteUrl.replace('https://github.com/', '') });

    const repoPath = path.join(os.tmpdir(), `gitart-batch-${Date.now()}-${i}`);
    try {
      fs.mkdirSync(repoPath, { recursive: true });
      execSync('git init', { cwd: repoPath });

      let userName = gitName || '';
      let userEmail2 = gitEmail || '';
      if (!userName) { try { userName = execSync('git config --global user.name', { encoding: 'utf-8' }).trim(); } catch { userName = 'GitArt User'; } }
      if (!userEmail2) { try { userEmail2 = execSync('git config --global user.email', { encoding: 'utf-8' }).trim(); } catch { userEmail2 = 'gitart@example.com'; } }
      execSync(`git config user.email "${userEmail2}"`, { cwd: repoPath });
      execSync(`git config user.name "${userName}"`, { cwd: repoPath });

      // Generate commits
      for (const { date, count } of dates) {
        for (let j = 0; j < count; j++) {
          const hour = Math.floor(Math.random() * 14) + 8;
          const minute = Math.floor(Math.random() * 60);
          const second = Math.floor(Math.random() * 60);
          const timestamp = `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
          const filePath = path.join(repoPath, 'contributions.md');
          fs.appendFileSync(filePath, `Contribution: ${date} #${j + 1} at ${timestamp}\n`);
          execSync('git add .', { cwd: repoPath });
          execSync(`git commit -m "contrib: ${date} #${j + 1}" --allow-empty`, {
            cwd: repoPath,
            env: { ...process.env, GIT_AUTHOR_DATE: timestamp, GIT_COMMITTER_DATE: timestamp },
            maxBuffer: 10 * 1024 * 1024,
          });
        }
      }

      // Wipe if needed
      if (wipeFirst) {
        try {
          const tmpWipe = path.join(os.tmpdir(), 'gitart-bwipe-' + Date.now());
          fs.mkdirSync(tmpWipe, { recursive: true });
          execSync('git init', { cwd: tmpWipe });
          execSync('git config user.email "gitart@wipe.tmp"', { cwd: tmpWipe });
          execSync('git config user.name "GitArt"', { cwd: tmpWipe });
          execSync('git commit --allow-empty -m "wipe"', { cwd: tmpWipe });
          execSync('git branch -M main', { cwd: tmpWipe });
          execSync(`git remote add origin "${remoteUrl}"`, { cwd: tmpWipe });
          execSync('git push -u origin main --force', { cwd: tmpWipe, timeout: 60000 });
          fs.rmSync(tmpWipe, { recursive: true, force: true });
        } catch {}
      }

      // Push
      try { execSync('git remote get-url origin', { cwd: repoPath }); execSync(`git remote set-url origin "${remoteUrl}"`, { cwd: repoPath }); } catch { execSync(`git remote add origin "${remoteUrl}"`, { cwd: repoPath }); }
      execSync('git branch -M main', { cwd: repoPath });
      execSync('git push -u origin main --force', { cwd: repoPath, timeout: 300000 });

      results.push({ repo: remoteUrl, success: true });
    } catch (error) {
      results.push({ repo: remoteUrl, success: false, error: error.message });
    }

    // Cleanup
    try { fs.rmSync(repoPath, { recursive: true, force: true }); } catch {}
  }

  event.sender.send('git:batch-progress', { current: total, total, done: true });
  return { success: true, results };
});
