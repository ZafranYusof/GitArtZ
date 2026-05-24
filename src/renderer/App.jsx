import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import TitleBar from './components/TitleBar';
import Sidebar from './components/Sidebar';
import Grid from './components/Grid';
import GitHubPreview from './components/GitHubPreview';
import BottomBar from './components/BottomBar';
import PushModal from './components/PushModal';
import Toast from './components/Toast';
import KeyboardShortcuts from './components/KeyboardShortcuts';
import StatsBar from './components/StatsBar';
import StatsModal from './components/StatsModal';
import ToolsBanner from './components/ToolsBanner';
import Confetti from './components/Confetti';
import DatePickerModal from './components/DatePickerModal';
import AnimationPreview from './components/AnimationPreview';
import ShareModal from './components/ShareModal';
import HeatmapComparison from './components/HeatmapComparison';
import SelectionToolbar from './components/SelectionToolbar';
import LayerPanel from './components/LayerPanel';
import HistoryTimeline from './components/HistoryTimeline';
import YearComparisonModal from './components/YearComparisonModal';
import BatchPushModal from './components/BatchPushModal';
import QRCodeModal from './components/QRCodeModal';
import GameOfLifeModal from './components/GameOfLifeModal';
import SnakeGameModal from './components/SnakeGameModal';
import GalleryModal from './components/GalleryModal';
import { generateTextGrid, generateAutoFitTextGrid } from './utils/font';
import { generateRandomGrid } from './utils/random';
import { patterns, seasonalPatterns } from './utils/patterns';
import { createAnimatedGif } from './utils/gifEncoder';
import { rasterizeBezier, generateGradient, getMirroredCell, placeStamp, extractStamp, PREMADE_STAMPS } from './utils/drawingTools';

const GRID_ROWS = 7;
const GRID_COLS = 52;

function emptyGrid() {
  return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));
}

function cloneGrid(grid) {
  return grid.map((row) => [...row]);
}

// Boot animation component
function BootScreen({ onComplete }) {
  const [lines, setLines] = useState([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const bootLines = [
      '> GITART SYSTEM v2.0.0',
      '> INITIALIZING TERMINAL...',
      '> LOADING MODULES... OK',
      '> CONNECTING TO GITHUB... OK',
      '> RENDERING ENGINE... READY',
      '> BOOT COMPLETE.',
      '',
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < bootLines.length) {
        setLines(prev => [...prev, bootLines[i]]);
        i++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setDone(true);
          setTimeout(onComplete, 500);
        }, 300);
      }
    }, 150);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className={`boot-screen ${done ? 'boot-screen-exit' : ''}`}>
      <div className="flex flex-col items-start gap-1 font-mono text-sm">
        {lines.map((line, i) => (
          <div key={i} className="boot-line glow-sm" style={{ animationDelay: `${i * 0.05}s` }}>
            {line}
          </div>
        ))}
        {!done && <span className="text-term-green animate-cursor-blink">▌</span>}
      </div>
    </div>
  );
}

export default function App() {
  const [booting, setBooting] = useState(true);
  const [mode, setMode] = useState('text');
  const [text, setText] = useState('ZAFRAN');
  const [fontStyle, setFontStyle] = useState('regular');
  const [intensity, setIntensity] = useState('medium');
  const [selectedYears, setSelectedYears] = useState([2026]);
  const [selectedPattern, setSelectedPattern] = useState('heart');
  const [grid, setGrid] = useState(() => generateTextGrid('ZAFRAN'));
  const [showPushModal, setShowPushModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const [pushStatus, setPushStatus] = useState('');
  const [drawIntensity, setDrawIntensity] = useState(4);
  const [toasts, setToasts] = useState([]);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [ghUsername, setGhUsername] = useState('');
  const [gitConfig, setGitConfig] = useState({ name: '', email: '' });
  const [showPreview, setShowPreview] = useState(false);
  const [commitMultiplier, setCommitMultiplier] = useState(2);
  const [repoUrl, setRepoUrl] = useState('');
  const [lastPushInfo, setLastPushInfo] = useState(null);
  // New v1.3.0 state
  const [theme, setTheme] = useState('dark');
  const [zoomLevel, setZoomLevel] = useState(12);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [overlayMode, setOverlayMode] = useState(false);
  const [savedRepos, setSavedRepos] = useState([]);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [lastPushStats, setLastPushStats] = useState(null);
  const [toolsStatus, setToolsStatus] = useState({ git: true, gh: true });
  const [updateInfo, setUpdateInfo] = useState(null);
  const [scheduleCountdown, setScheduleCountdown] = useState(null);
  const [appVersion, setAppVersion] = useState('2.0.0');
  const [showConfetti, setShowConfetti] = useState(false);

  // Exclusion state for Remove Contributions feature
  const [eraserMode, setEraserMode] = useState(false);
  const [excludedCells, setExcludedCells] = useState({}); // { 'row-col': true }
  const [excludedDates, setExcludedDates] = useState([]); // ['2026-01-15', ...]
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Power features state
  const [showAnimation, setShowAnimation] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [realHeatmap, setRealHeatmap] = useState(null);
  const [autoFit, setAutoFit] = useState(false);
  const [multiRepoSplit, setMultiRepoSplit] = useState(false);
  const [multiRepoUrls, setMultiRepoUrls] = useState(['', '']);

  // Selection tool state
  const [selectMode, setSelectMode] = useState(false);
  const [selection, setSelection] = useState(null); // { minRow, maxRow, minCol, maxCol }
  const [clipboard, setClipboard] = useState(null); // 2D array snippet

  // Layer system state
  const [layers, setLayers] = useState([
    { id: 'background', name: 'Background', visible: true },
    { id: 'foreground', name: 'Foreground', visible: true },
  ]);
  const [activeLayer, setActiveLayer] = useState('foreground');
  const [backgroundGrid, setBackgroundGrid] = useState(() => emptyGrid());
  const [foregroundGrid, setForegroundGrid] = useState(() => emptyGrid());

  // GIF export state
  const [gifFrameDelay, setGifFrameDelay] = useState(100);

  // Drawing tools state
  const [curveMode, setCurveMode] = useState(false);
  const [curvePoints, setCurvePoints] = useState([]);
  const [gradientMode, setGradientMode] = useState(false);
  const [gradientDirection, setGradientDirection] = useState('right');
  const [mirrorMode, setMirrorMode] = useState(false);
  const [mirrorAxis, setMirrorAxis] = useState('horizontal');
  const [stampMode, setStampMode] = useState(false);
  const [stamps, setStamps] = useState([]);
  const [activeStamp, setActiveStamp] = useState(null);

  // Analytics & Automation state
  const [showYearComparison, setShowYearComparison] = useState(false);
  const [showBatchPush, setShowBatchPush] = useState(false);
  const [goalSettings, setGoalSettings] = useState({});
  const [cronSettings, setCronSettings] = useState({});
  const [cronStatus, setCronStatus] = useState({ active: false, lastPush: null, nextPush: null, todayCount: 0 });

  // Fun features state
  const [showQRCode, setShowQRCode] = useState(false);
  const [showGameOfLife, setShowGameOfLife] = useState(false);
  const [showSnake, setShowSnake] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [snakeHighScore, setSnakeHighScore] = useState(0);

  // Undo/redo
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const isUndoRedo = useRef(false);
  const historyIndexRef = useRef(historyIndex);
  historyIndexRef.current = historyIndex;

  const pushHistory = useCallback((newGrid) => {
    if (isUndoRedo.current) {
      isUndoRedo.current = false;
      return;
    }
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndexRef.current + 1);
      const next = [...trimmed, cloneGrid(newGrid)];
      if (next.length > 50) next.shift();
      return next;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 49));
  }, []);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      isUndoRedo.current = true;
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setGrid(cloneGrid(history[newIndex]));
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      isUndoRedo.current = true;
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setGrid(cloneGrid(history[newIndex]));
    }
  }, [history, historyIndex]);

  // Toast helper
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Load settings and detect tools on mount
  useEffect(() => {
    if (!window.electronAPI) return;
    window.electronAPI.getGhUser().then((user) => {
      if (user) setGhUsername(user);
    });
    window.electronAPI.getGitConfig().then((config) => {
      if (config) setGitConfig(config);
    });
    window.electronAPI.getPushInfo().then((result) => {
      if (result?.success && result.data) setLastPushInfo(result.data);
    });
    // Load persisted settings
    window.electronAPI.loadSettings().then((settings) => {
      if (settings.theme) setTheme(settings.theme);
      if (settings.zoomLevel) setZoomLevel(settings.zoomLevel);
      if (settings.sidebarCollapsed !== undefined) setSidebarCollapsed(settings.sidebarCollapsed);
      if (settings.repoUrl) setRepoUrl(settings.repoUrl);
      if (settings.commitMultiplier) setCommitMultiplier(settings.commitMultiplier);
      if (settings.selectedYears) setSelectedYears(settings.selectedYears);
      if (settings.selectedPattern) setSelectedPattern(settings.selectedPattern);
      if (settings.savedRepos) setSavedRepos(settings.savedRepos);
      if (settings.lastGitName) setGitConfig(prev => ({ ...prev, name: settings.lastGitName }));
      if (settings.lastGitEmail) setGitConfig(prev => ({ ...prev, email: settings.lastGitEmail }));
      if (settings.excludedCells) setExcludedCells(settings.excludedCells);
      if (settings.excludedDates) setExcludedDates(settings.excludedDates);
      // Load goal & cron settings
      if (settings.goalTarget || settings.goalYear) {
        setGoalSettings({ goalTarget: settings.goalTarget, goalYear: settings.goalYear });
      }
      if (settings.autoCronEnabled !== undefined) {
        setCronSettings({
          autoCronEnabled: settings.autoCronEnabled,
          autoCronStartHour: settings.autoCronStartHour || 8,
          autoCronEndHour: settings.autoCronEndHour || 18,
          autoCronMinIntensity: settings.autoCronMinIntensity || 1,
          autoCronMaxIntensity: settings.autoCronMaxIntensity || 3,
        });
      }
      // Load snake high score
      if (settings.snakeHighScore) setSnakeHighScore(settings.snakeHighScore);
    });
    // Check tools
    window.electronAPI.checkTools().then((status) => {
      setToolsStatus(status);
    });
    // Check for updates
    window.electronAPI.checkUpdate().then((info) => {
      if (info?.hasUpdate) setUpdateInfo(info);
    });
    // Get version
    window.electronAPI.getVersion().then((v) => {
      if (v) setAppVersion(v);
    });
    // Schedule countdown listener
    const cleanupCountdown = window.electronAPI.onScheduleCountdown((data) => {
      setScheduleCountdown(data);
    });
    const cleanupReady = window.electronAPI.onScheduleReady((pushData) => {
      setScheduleCountdown(null);
      addToast('Scheduled push starting now!', 'info');
    });
    // Cron status listener
    const cleanupCron = window.electronAPI.onCronStatusUpdate?.((status) => {
      setCronStatus(status);
    });
    // Get initial cron status
    window.electronAPI.cronGetStatus?.().then((status) => {
      if (status) setCronStatus(status);
    });
    return () => {
      if (cleanupCountdown) cleanupCountdown();
      if (cleanupReady) cleanupReady();
      if (cleanupCron) cleanupCron();
    };
  }, []);

  // Save settings when they change
  useEffect(() => {
    if (!window.electronAPI) return;
    const timer = setTimeout(() => {
      window.electronAPI.saveSettings({
        theme,
        zoomLevel,
        sidebarCollapsed,
        repoUrl,
        commitMultiplier,
        selectedYears,
        selectedPattern,
        savedRepos,
        lastGitName: gitConfig.name,
        lastGitEmail: gitConfig.email,
        excludedCells,
        excludedDates,
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [theme, zoomLevel, sidebarCollapsed, repoUrl, commitMultiplier, selectedYears, selectedPattern, savedRepos, gitConfig, excludedCells, excludedDates]);

  // Update grid when mode/inputs change
  const updateGrid = useCallback(() => {
    if (mode === 'draw') return;
    let newGrid;
    switch (mode) {
      case 'text':
        newGrid = autoFit ? generateAutoFitTextGrid(text) : generateTextGrid(text, fontStyle);
        break;
      case 'random':
        newGrid = generateRandomGrid(intensity);
        break;
      case 'pattern':
        newGrid = patterns[selectedPattern] || patterns.heart;
        break;
      default:
        newGrid = emptyGrid();
    }
    // Overlay mode: merge with random background
    if (overlayMode && mode !== 'draw') {
      const bg = generateRandomGrid('low');
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (newGrid[r][c] > 0) continue;
          newGrid[r][c] = bg[r][c];
        }
      }
    }
    setGrid(newGrid);
    pushHistory(newGrid);
  }, [mode, text, fontStyle, intensity, selectedPattern, overlayMode, autoFit]);

  useEffect(() => {
    updateGrid();
  }, [updateGrid]);

  // Initialize history
  useEffect(() => {
    if (history.length === 0) {
      const initial = generateTextGrid('ZAFRAN');
      setHistory([cloneGrid(initial)]);
      setHistoryIndex(0);
    }
  }, []);

  // Draw mode handlers
  const handleCellClick = useCallback((row, col) => {
    // Curve mode: collect points
    if (curveMode) {
      if (curvePoints.length < 4) {
        setCurvePoints(prev => [...prev, { row, col }]);
      }
      return;
    }

    // Stamp mode: place stamp
    if (stampMode && activeStamp) {
      const newGrid = placeStamp(grid, activeStamp, row, col);
      setGrid(newGrid);
      pushHistory(newGrid);
      if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
      else setBackgroundGrid(cloneGrid(newGrid));
      addToast('Stamp placed!', 'info');
      return;
    }

    if (mode !== 'draw') setMode('draw');
    setGrid((prev) => {
      const newGrid = cloneGrid(prev);
      newGrid[row][col] = prev[row][col] === drawIntensity ? 0 : drawIntensity;
      // Mirror mode
      if (mirrorMode) {
        const mirrored = getMirroredCell(row, col, mirrorAxis);
        if (mirrored) {
          newGrid[mirrored.row][mirrored.col] = newGrid[row][col];
        }
      }
      pushHistory(newGrid);
      // Update active layer
      if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
      else setBackgroundGrid(cloneGrid(newGrid));
      return newGrid;
    });
  }, [mode, drawIntensity, pushHistory, activeLayer, curveMode, curvePoints, stampMode, activeStamp, grid, mirrorMode, mirrorAxis, addToast]);

  const handleCellDrag = useCallback((row, col) => {
    if (curveMode || stampMode) return;
    setGrid((prev) => {
      const newGrid = cloneGrid(prev);
      newGrid[row][col] = drawIntensity;
      // Mirror mode
      if (mirrorMode) {
        const mirrored = getMirroredCell(row, col, mirrorAxis);
        if (mirrored) {
          newGrid[mirrored.row][mirrored.col] = drawIntensity;
        }
      }
      return newGrid;
    });
  }, [drawIntensity, curveMode, stampMode, mirrorMode, mirrorAxis]);

  const handleDragEnd = useCallback(() => {
    setGrid((prev) => {
      pushHistory(prev);
      if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(prev));
      else setBackgroundGrid(cloneGrid(prev));
      return prev;
    });
  }, [pushHistory, activeLayer]);

  // Eraser mode: toggle cell exclusion
  const handleCellErase = useCallback((row, col) => {
    const key = `${row}-${col}`;
    setExcludedCells((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
      } else {
        next[key] = true;
      }
      return next;
    });
  }, []);

  const handleClearExclusions = useCallback(() => {
    setExcludedCells({});
    addToast('All cell exclusions cleared', 'info');
  }, [addToast]);

  const handleFlex = useCallback(() => {
    const newGrid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(4));
    setGrid(newGrid);
    pushHistory(newGrid);
    addToast('FLEX MODE ACTIVATED', 'success');
  }, [pushHistory, addToast]);

  const handleClear = useCallback(() => {
    const newGrid = emptyGrid();
    setGrid(newGrid);
    pushHistory(newGrid);
    addToast('Grid cleared', 'info');
  }, [pushHistory, addToast]);

  const handleSave = useCallback(() => {
    if (window.electronAPI) {
      window.electronAPI.savePattern(grid).then((result) => {
        if (result.success) addToast('Pattern saved!', 'success');
        else if (!result.cancelled) addToast('Failed to save: ' + result.error, 'error');
      });
    }
  }, [grid, addToast]);

  const handleLoad = useCallback(() => {
    if (window.electronAPI) {
      window.electronAPI.loadPattern().then((result) => {
        if (result.success) {
          setGrid(result.grid);
          pushHistory(result.grid);
          setMode('draw');
          addToast('Pattern loaded!', 'success');
        } else if (!result.cancelled) addToast('Failed to load: ' + result.error, 'error');
      });
    }
  }, [pushHistory, addToast]);

  const handleExportPng = useCallback(() => {
    if (window.electronAPI) {
      window.electronAPI.exportPng(grid).then((result) => {
        if (result.success) addToast('PNG exported!', 'success');
        else if (!result.cancelled) addToast('Export failed: ' + result.error, 'error');
      });
    }
  }, [grid, addToast]);

  const handleImportGitHub = useCallback(async () => {
    if (!window.electronAPI) return;
    if (!ghUsername) {
      addToast('No GitHub user detected. Run "gh auth login" first.', 'error');
      return;
    }
    const year = selectedYears[selectedYears.length - 1] || 2026;
    addToast(`Importing contributions for ${ghUsername} (${year})...`, 'info');
    const result = await window.electronAPI.importContributions({ username: ghUsername, year });
    if (result.success) {
      setGrid(result.grid);
      pushHistory(result.grid);
      setMode('draw');
      addToast('Contributions imported!', 'success');
    } else {
      addToast('Import failed: ' + result.error, 'error');
    }
  }, [ghUsername, selectedYears, pushHistory, addToast]);

  const handleUndoPush = useCallback(async () => {
    if (!window.electronAPI || !lastPushInfo) {
      addToast('No previous push info found.', 'error');
      return;
    }
    addToast('Reverting last push...', 'info');
    const result = await window.electronAPI.undoPush({
      remoteUrl: lastPushInfo.remoteUrl,
      previousHash: lastPushInfo.previousHash,
    });
    if (result.success) {
      addToast('Last push reverted successfully!', 'success');
      setLastPushInfo(null);
      window.electronAPI.savePushInfo(null);
    } else {
      addToast('Revert failed: ' + result.error, 'error');
    }
  }, [lastPushInfo, addToast]);

  // Feature 1: Import Image
  const handleImportImage = useCallback(async () => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.importImage();
    if (result.success) {
      setGrid(result.grid);
      pushHistory(result.grid);
      setMode('draw');
      addToast('Image imported!', 'success');
    } else if (!result.cancelled) {
      addToast('Import failed: ' + (result.error || 'Unknown error'), 'error');
    }
  }, [pushHistory, addToast]);

  // Feature 3: Share - import grid from code
  const handleImportGrid = useCallback((newGrid) => {
    setGrid(newGrid);
    pushHistory(newGrid);
    setMode('draw');
    addToast('Pattern imported from code!', 'success');
  }, [pushHistory, addToast]);

  // Feature 5: Fetch real heatmap
  const handleFetchHeatmap = useCallback(async () => {
    if (showHeatmap) {
      setShowHeatmap(false);
      setRealHeatmap(null);
      return;
    }
    if (!window.electronAPI || !ghUsername) {
      addToast('No GitHub user detected.', 'error');
      return;
    }
    const year = selectedYears[selectedYears.length - 1] || 2026;
    addToast(`Fetching contribution graph for ${year}...`, 'info');
    const result = await window.electronAPI.fetchHeatmap({ username: ghUsername, year });
    if (result.success) {
      setRealHeatmap(result.grid);
      setShowHeatmap(true);
      addToast('Heatmap loaded!', 'success');
    } else {
      addToast('Failed to fetch heatmap: ' + result.error, 'error');
    }
  }, [showHeatmap, ghUsername, selectedYears, addToast]);

  // Feature 7: Surprise Me - random interesting pattern
  const handleSurpriseMe = useCallback(() => {
    const techniques = [
      // Random symmetric pattern
      () => {
        const grid = emptyGrid();
        const half = Math.floor(GRID_COLS / 2);
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c <= half; c++) {
            const val = Math.random() < 0.4 ? Math.ceil(Math.random() * 4) : 0;
            grid[r][c] = val;
            grid[r][GRID_COLS - 1 - c] = val;
          }
        }
        return grid;
      },
      // Random text with random font
      () => {
        const words = ['HELLO', 'CODE', 'HACK', 'GIT', 'DEV', 'PUSH', 'YOLO', 'EPIC', 'COOL', 'FIRE', 'VIBE', 'SHIP'];
        const word = words[Math.floor(Math.random() * words.length)];
        return generateTextGrid(word, ['regular', 'bold', 'thin', 'wide'][Math.floor(Math.random() * 4)]);
      },
      // Random existing pattern
      () => {
        const keys = Object.keys(patterns);
        const key = keys[Math.floor(Math.random() * keys.length)];
        return patterns[key];
      },
      // Vertical symmetric with gradient
      () => {
        const grid = emptyGrid();
        const centerRow = 3;
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < GRID_COLS; c++) {
            const distFromCenter = Math.abs(r - centerRow);
            const chance = 0.5 - distFromCenter * 0.1;
            if (Math.random() < chance) {
              grid[r][c] = Math.max(1, 4 - distFromCenter);
              // Mirror vertically
              grid[GRID_ROWS - 1 - r][c] = grid[r][c];
            }
          }
        }
        return grid;
      },
      // Diagonal wave pattern
      () => {
        const grid = emptyGrid();
        const freq = 0.1 + Math.random() * 0.3;
        const amp = 1 + Math.random() * 2;
        for (let c = 0; c < GRID_COLS; c++) {
          const center = 3 + amp * Math.sin(c * freq);
          for (let r = 0; r < GRID_ROWS; r++) {
            const dist = Math.abs(r - center);
            if (dist < 1) grid[r][c] = 4;
            else if (dist < 2) grid[r][c] = 3;
            else if (dist < 3) grid[r][c] = Math.random() < 0.5 ? 2 : 1;
          }
        }
        return grid;
      },
      // Random clusters
      () => {
        const grid = emptyGrid();
        const numClusters = 3 + Math.floor(Math.random() * 5);
        for (let i = 0; i < numClusters; i++) {
          const cr = Math.floor(Math.random() * GRID_ROWS);
          const cc = Math.floor(Math.random() * GRID_COLS);
          const radius = 2 + Math.floor(Math.random() * 4);
          for (let r = 0; r < GRID_ROWS; r++) {
            for (let c = 0; c < GRID_COLS; c++) {
              const dist = Math.sqrt(Math.pow(r - cr, 2) + Math.pow((c - cc) * 0.3, 2));
              if (dist < radius) {
                const level = Math.max(1, 4 - Math.floor(dist));
                grid[r][c] = Math.max(grid[r][c], level);
              }
            }
          }
        }
        return grid;
      },
    ];

    const technique = techniques[Math.floor(Math.random() * techniques.length)];
    const newGrid = technique();
    setGrid(newGrid);
    pushHistory(newGrid);
    setMode('draw');
    addToast('🎲 Surprise!', 'success');
  }, [pushHistory, addToast]);

  // --- Layer merge logic ---
  const mergedGrid = useMemo(() => {
    const result = emptyGrid();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const bgVisible = layers.find(l => l.id === 'background')?.visible;
        const fgVisible = layers.find(l => l.id === 'foreground')?.visible;
        const bg = bgVisible ? (backgroundGrid[r]?.[c] || 0) : 0;
        const fg = fgVisible ? (foregroundGrid[r]?.[c] || 0) : 0;
        result[r][c] = fg > 0 ? fg : bg;
      }
    }
    return result;
  }, [backgroundGrid, foregroundGrid, layers]);

  // Sync grid with layers - when grid changes from non-layer operations, update active layer
  useEffect(() => {
    // Only sync if layers are both empty (initial state) and grid has content
    const gridHasContent = grid.some(row => row.some(cell => cell > 0));
    const fgEmpty = foregroundGrid.every(row => row.every(cell => cell === 0));
    const bgEmpty = backgroundGrid.every(row => row.every(cell => cell === 0));
    if (gridHasContent && fgEmpty && bgEmpty) {
      setForegroundGrid(cloneGrid(grid));
    }
  }, []); // Only on mount

  // --- Selection handlers ---
  const handleSelectionStart = useCallback((row, col) => {
    setSelection(null);
  }, []);

  const handleSelectionMove = useCallback((row, col) => {
    // Visual feedback handled by Grid component
  }, []);

  const handleSelectionEnd = useCallback((dragInfo) => {
    const { startRow, startCol, endRow, endCol } = dragInfo;
    const minRow = Math.min(startRow, endRow);
    const maxRow = Math.max(startRow, endRow);
    const minCol = Math.min(startCol, endCol);
    const maxCol = Math.max(startCol, endCol);
    setSelection({
      minRow, maxRow, minCol, maxCol,
      width: maxCol - minCol + 1,
      height: maxRow - minRow + 1,
    });
  }, []);

  const handleSelectionFill = useCallback(() => {
    if (!selection) return;
    const newGrid = cloneGrid(grid);
    for (let r = selection.minRow; r <= selection.maxRow; r++) {
      for (let c = selection.minCol; c <= selection.maxCol; c++) {
        newGrid[r][c] = drawIntensity;
      }
    }
    setGrid(newGrid);
    pushHistory(newGrid);
    if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
    else setBackgroundGrid(cloneGrid(newGrid));
    addToast('Selection filled', 'success');
  }, [selection, grid, drawIntensity, pushHistory, activeLayer, addToast]);

  const handleSelectionClear = useCallback(() => {
    if (!selection) return;
    const newGrid = cloneGrid(grid);
    for (let r = selection.minRow; r <= selection.maxRow; r++) {
      for (let c = selection.minCol; c <= selection.maxCol; c++) {
        newGrid[r][c] = 0;
      }
    }
    setGrid(newGrid);
    pushHistory(newGrid);
    if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
    else setBackgroundGrid(cloneGrid(newGrid));
    addToast('Selection cleared', 'info');
  }, [selection, grid, pushHistory, activeLayer, addToast]);

  const handleSelectionCopy = useCallback(() => {
    if (!selection) return;
    const snippet = [];
    for (let r = selection.minRow; r <= selection.maxRow; r++) {
      const row = [];
      for (let c = selection.minCol; c <= selection.maxCol; c++) {
        row.push(grid[r]?.[c] || 0);
      }
      snippet.push(row);
    }
    setClipboard(snippet);
    addToast('Selection copied', 'success');
  }, [selection, grid, addToast]);

  const handleSelectionPaste = useCallback(() => {
    if (!clipboard || !selection) return;
    const newGrid = cloneGrid(grid);
    for (let r = 0; r < clipboard.length; r++) {
      for (let c = 0; c < clipboard[r].length; c++) {
        const targetRow = selection.minRow + r;
        const targetCol = selection.minCol + c;
        if (targetRow < GRID_ROWS && targetCol < GRID_COLS) {
          newGrid[targetRow][targetCol] = clipboard[r][c];
        }
      }
    }
    setGrid(newGrid);
    pushHistory(newGrid);
    if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
    else setBackgroundGrid(cloneGrid(newGrid));
    addToast('Pasted!', 'success');
  }, [clipboard, selection, grid, pushHistory, activeLayer, addToast]);

  const handleSelectionInvert = useCallback(() => {
    if (!selection) return;
    const newGrid = cloneGrid(grid);
    for (let r = selection.minRow; r <= selection.maxRow; r++) {
      for (let c = selection.minCol; c <= selection.maxCol; c++) {
        newGrid[r][c] = newGrid[r][c] > 0 ? 0 : drawIntensity;
      }
    }
    setGrid(newGrid);
    pushHistory(newGrid);
    if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
    else setBackgroundGrid(cloneGrid(newGrid));
    addToast('Selection inverted', 'success');
  }, [selection, grid, drawIntensity, pushHistory, activeLayer, addToast]);

  const handleCancelSelection = useCallback(() => {
    setSelection(null);
    setSelectMode(false);
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectMode(true);
    setSelection({
      minRow: 0, maxRow: GRID_ROWS - 1,
      minCol: 0, maxCol: GRID_COLS - 1,
      width: GRID_COLS, height: GRID_ROWS,
    });
  }, []);

  // --- Layer handlers ---
  const handleToggleLayerVisibility = useCallback((layerId) => {
    setLayers(prev => prev.map(l => l.id === layerId ? { ...l, visible: !l.visible } : l));
  }, []);

  const handleSetActiveLayer = useCallback((layerId) => {
    setActiveLayer(layerId);
  }, []);

  // --- GIF Export ---
  const handleExportGif = useCallback(async () => {
    if (!window.electronAPI) return;
    addToast('Generating GIF...', 'info');
    try {
      const delay = Math.round(gifFrameDelay / 10); // Convert ms to centiseconds
      const gifData = createAnimatedGif(grid, delay);
      // Convert to array for IPC
      const result = await window.electronAPI.saveGif(Array.from(gifData));
      if (result.success) {
        addToast('GIF exported!', 'success');
      } else if (!result.cancelled) {
        addToast('GIF export failed: ' + result.error, 'error');
      }
    } catch (err) {
      addToast('GIF export error: ' + err.message, 'error');
    }
  }, [grid, gifFrameDelay, addToast]);

  // --- History timeline restore ---
  const handleHistoryRestore = useCallback((index) => {
    if (index >= 0 && index < history.length) {
      isUndoRedo.current = true;
      setHistoryIndex(index);
      setGrid(cloneGrid(history[index]));
      setForegroundGrid(cloneGrid(history[index]));
    }
  }, [history]);

  // --- Drawing Tools Handlers ---

  // Bezier Curve
  const handleClearCurvePoints = useCallback(() => {
    setCurvePoints([]);
  }, []);

  const handleApplyCurve = useCallback(() => {
    if (curvePoints.length < 3) return;
    const cells = rasterizeBezier(curvePoints, drawIntensity);
    if (cells.length === 0) return;
    const newGrid = cloneGrid(grid);
    cells.forEach(({ row, col, intensity }) => {
      if (row >= 0 && row < GRID_ROWS && col >= 0 && col < GRID_COLS) {
        newGrid[row][col] = intensity;
      }
    });
    setGrid(newGrid);
    pushHistory(newGrid);
    if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
    else setBackgroundGrid(cloneGrid(newGrid));
    setCurvePoints([]);
    addToast('Curve drawn!', 'success');
  }, [curvePoints, drawIntensity, grid, pushHistory, activeLayer, addToast]);

  // Gradient Fill
  const handleApplyGradient = useCallback(() => {
    if (!selection) {
      addToast('Select a region first (S key)', 'error');
      return;
    }
    const cells = generateGradient(selection, gradientDirection);
    const newGrid = cloneGrid(grid);
    cells.forEach(({ row, col, intensity }) => {
      newGrid[row][col] = intensity;
    });
    setGrid(newGrid);
    pushHistory(newGrid);
    if (activeLayer === 'foreground') setForegroundGrid(cloneGrid(newGrid));
    else setBackgroundGrid(cloneGrid(newGrid));
    addToast('Gradient applied!', 'success');
  }, [selection, gradientDirection, grid, pushHistory, activeLayer, addToast]);

  // Stamp: save selection as stamp
  const handleSaveStamp = useCallback((name) => {
    if (!selection) {
      addToast('Select a region first', 'error');
      return;
    }
    const stampData = extractStamp(grid, selection);
    const newStamp = { name, ...stampData };
    setStamps(prev => [...prev, newStamp]);
    // Persist stamps
    if (window.electronAPI) {
      window.electronAPI.loadSettings().then(settings => {
        window.electronAPI.saveSettings({ ...settings, userStamps: [...(settings.userStamps || []), newStamp] });
      });
    }
    addToast(`Stamp "${name}" saved!`, 'success');
  }, [selection, grid, addToast]);

  const handleDeleteStamp = useCallback((index) => {
    setStamps(prev => {
      const next = prev.filter((_, i) => i !== index);
      // Persist
      if (window.electronAPI) {
        window.electronAPI.loadSettings().then(settings => {
          window.electronAPI.saveSettings({ ...settings, userStamps: next });
        });
      }
      return next;
    });
    addToast('Stamp deleted', 'info');
  }, [addToast]);

  // Load user stamps on mount
  useEffect(() => {
    if (!window.electronAPI) return;
    window.electronAPI.loadSettings().then((settings) => {
      if (settings.userStamps && settings.userStamps.length > 0) {
        setStamps(settings.userStamps);
      }
    });
  }, []);

  // Feature 8: Seasonal pick
  const handleSeasonalPick = useCallback(() => {
    const month = new Date().getMonth();
    const suggestions = seasonalPatterns[month] || ['heart'];
    const pick = suggestions[Math.floor(Math.random() * suggestions.length)];
    const newGrid = patterns[pick];
    if (newGrid) {
      setGrid(newGrid);
      pushHistory(newGrid);
      setMode('draw');
      addToast(`Seasonal: ${pick}`, 'success');
    }
  }, [pushHistory, addToast]);

  // --- Analytics & Automation handlers ---

  // Save goal/cron settings
  const handleSaveGoalSettings = useCallback((newSettings) => {
    const merged = { ...goalSettings, ...cronSettings, ...newSettings };
    setGoalSettings(merged);
    setCronSettings(merged);
    if (window.electronAPI) {
      window.electronAPI.loadSettings().then((existing) => {
        window.electronAPI.saveSettings({ ...existing, ...newSettings });
      });
    }
  }, [goalSettings, cronSettings]);

  // Auto-fill handler
  const handleApplyAutoFill = useCallback((newGrid) => {
    setGrid(newGrid);
    pushHistory(newGrid);
    setMode('draw');
    setForegroundGrid(cloneGrid(newGrid));
    addToast('Future dates auto-filled with organic pattern!', 'success');
  }, [pushHistory, addToast]);

  // Cron start/stop
  const handleStartCron = useCallback(async (settings) => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.cronStart(settings);
    if (result?.success) {
      setCronStatus(result.status);
      addToast('Auto-commit started!', 'success');
    }
  }, [addToast]);

  const handleStopCron = useCallback(async () => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.cronStop();
    if (result?.success) {
      setCronStatus(result.status);
      addToast('Auto-commit stopped.', 'info');
    }
  }, [addToast]);

  // Batch push handler
  const handleBatchPush = useCallback(async ({ repoUrls, gitName, gitEmail, wipeFirst }) => {
    if (!window.electronAPI) return;

    // Build dates array from current grid
    const dates = [];
    const year = selectedYears[selectedYears.length - 1] || new Date().getFullYear();
    const startDate = getFirstSunday(year);
    for (let week = 0; week < 52; week++) {
      for (let day = 0; day < 7; day++) {
        const level = grid[day]?.[week] || 0;
        if (level > 0) {
          const date = new Date(startDate);
          date.setDate(date.getDate() + week * 7 + day);
          const dateStr = date.toISOString().split('T')[0];
          dates.push({ date: dateStr, count: level * commitMultiplier });
        }
      }
    }

    if (dates.length === 0) {
      addToast('Grid is empty, nothing to push.', 'error');
      return;
    }

    setIsGenerating(true);
    addToast(`Batch pushing to ${repoUrls.length} repos...`, 'info');

    const cleanupBatch = window.electronAPI.onBatchProgress?.((data) => {
      if (data.done) return;
      setPushStatus(`Repo ${data.current}/${data.total}: ${data.currentRepo}`);
    });

    const result = await window.electronAPI.batchPush({ dates, repoUrls, gitName, gitEmail, wipeFirst });

    if (result?.success) {
      const succeeded = result.results.filter(r => r.success).length;
      const failed = result.results.filter(r => !r.success).length;
      if (failed > 0) {
        addToast(`Batch push: ${succeeded} succeeded, ${failed} failed.`, 'error');
      } else {
        addToast(`Batch push complete! All ${succeeded} repos updated.`, 'success');
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2500);
      }
    } else {
      addToast('Batch push failed.', 'error');
    }

    if (cleanupBatch) cleanupBatch();
    setPushStatus('');
    setIsGenerating(false);
    setShowBatchPush(false);
  }, [grid, selectedYears, commitMultiplier, addToast]);

  // Feature 9: Fill gaps
  const handleFillGaps = useCallback(() => {
    const newGrid = cloneGrid(grid);
    // Find first and last active day in linear order
    let firstActive = -1;
    let lastActive = -1;
    for (let col = 0; col < GRID_COLS; col++) {
      for (let row = 0; row < GRID_ROWS; row++) {
        const idx = col * GRID_ROWS + row;
        if (newGrid[row][col] > 0) {
          if (firstActive < 0) firstActive = idx;
          lastActive = idx;
        }
      }
    }
    if (firstActive < 0) return;
    // Fill all gaps between first and last active with level 1
    for (let col = 0; col < GRID_COLS; col++) {
      for (let row = 0; row < GRID_ROWS; row++) {
        const idx = col * GRID_ROWS + row;
        if (idx >= firstActive && idx <= lastActive && newGrid[row][col] === 0) {
          newGrid[row][col] = 1;
        }
      }
    }
    setGrid(newGrid);
    pushHistory(newGrid);
    addToast('Gaps filled! Continuous streak achieved.', 'success');
  }, [grid, pushHistory, addToast]);

  // Fun features: apply grid from QR/Game of Life/Snake/Gallery
  const handleFunApplyGrid = useCallback((newGrid) => {
    setGrid(newGrid);
    pushHistory(newGrid);
    setMode('draw');
    setForegroundGrid(cloneGrid(newGrid));
    addToast('Pattern applied to grid!', 'success');
  }, [pushHistory, addToast]);

  // Snake high score save
  const handleSaveSnakeHighScore = useCallback((score) => {
    setSnakeHighScore(score);
    if (window.electronAPI) {
      window.electronAPI.loadSettings().then((settings) => {
        window.electronAPI.saveSettings({ ...settings, snakeHighScore: score });
      });
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
      else if (e.ctrlKey && e.key === 'y') { e.preventDefault(); redo(); }
      else if (e.ctrlKey && e.key === 's') { e.preventDefault(); handleSave(); }
      else if (e.ctrlKey && e.key === 'o') { e.preventDefault(); handleLoad(); }
      else if (e.ctrlKey && e.key === 'e') { e.preventDefault(); handleExportPng(); }
      else if (e.ctrlKey && e.key === 'g') { e.preventDefault(); handleExportGif(); }
      else if (e.ctrlKey && e.key === 'a') { e.preventDefault(); handleSelectAll(); }
      else if (e.ctrlKey && e.key === 'c') { if (selection) { e.preventDefault(); handleSelectionCopy(); } }
      else if (e.ctrlKey && e.key === 'v') { if (clipboard) { e.preventDefault(); handleSelectionPaste(); } }
      else if (e.key === 'Delete') { if (selection) { e.preventDefault(); handleSelectionClear(); } }
      else if (e.key === '?' || (e.shiftKey && e.key === '/')) { e.preventDefault(); setShowShortcuts((p) => !p); }
      else if (e.key === 'Escape') { 
        if (selection || selectMode) { handleCancelSelection(); }
        else { setShowShortcuts(false); setShowStatsModal(false); }
      }
      else if (e.key === 's' && !e.ctrlKey) { e.preventDefault(); setSelectMode(prev => !prev); if (selectMode) setSelection(null); }
      else if (e.key === 'e' && !e.ctrlKey) { e.preventDefault(); setEraserMode(prev => !prev); }
      else if (e.key === '1') { e.preventDefault(); setDrawIntensity(1); setMode('draw'); }
      else if (e.key === '2') { e.preventDefault(); setDrawIntensity(2); setMode('draw'); }
      else if (e.key === '3') { e.preventDefault(); setDrawIntensity(3); setMode('draw'); }
      else if (e.key === '4') { e.preventDefault(); setDrawIntensity(4); setMode('draw'); }
      else if (e.key === ' ') { e.preventDefault(); setShowAnimation(prev => !prev); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, handleSave, handleLoad, handleExportPng, handleExportGif, handleSelectAll, handleSelectionCopy, handleSelectionPaste, handleSelectionClear, handleCancelSelection, selection, selectMode, clipboard]);

  // Push handler
  const handlePush = async ({ repoUrl: modalRepoUrl, createNew, repoName, isPrivate, gitName, gitEmail, wipeFirst, scheduleDelay, multiRepo, multiRepoUrls }) => {
    const finalRepoUrl = modalRepoUrl || repoUrl;
    if (!finalRepoUrl && !createNew && !multiRepo) {
      addToast('Please enter a repo URL', 'error');
      return;
    }

    if (multiRepo && multiRepoUrls.length < 2) {
      addToast('Need at least 2 repos for multi-repo split', 'error');
      return;
    }

    // If schedule delay is set, schedule instead of immediate push
    if (scheduleDelay && scheduleDelay > 0) {
      const delayMs = scheduleDelay * 60 * 1000;
      await window.electronAPI.schedulePush({
        delayMs,
        pushData: { repoUrl: finalRepoUrl, createNew, repoName, isPrivate, gitName, gitEmail, wipeFirst },
      });
      addToast(`Push scheduled in ${scheduleDelay} minutes`, 'success');
      setShowPushModal(false);
      return;
    }

    setIsGenerating(true);
    setProgress({ completed: 0, total: 0 });

    try {
      const cleanup = window.electronAPI.onProgress((data) => setProgress(data));

      // Build dates array
      const dates = [];
      const sortedYears = [...selectedYears].sort();
      for (const year of sortedYears) {
        const isLatestYear = year === sortedYears[sortedYears.length - 1];
        const startDate = getFirstSunday(year);
        for (let week = 0; week < 52; week++) {
          for (let day = 0; day < 7; day++) {
            // Skip cells excluded by eraser
            if (excludedCells[`${day}-${week}`]) continue;

            let level;
            if (isLatestYear) {
              level = grid[day]?.[week] || 0;
            } else {
              level = Math.random() < 0.4 ? Math.ceil(Math.random() * 3) : 0;
            }
            if (level > 0) {
              const date = new Date(startDate);
              date.setDate(date.getDate() + week * 7 + day);
              const dateStr = date.toISOString().split('T')[0];

              // Skip dates excluded by date picker
              if (excludedDates.includes(dateStr)) continue;

              dates.push({ date: dateStr, count: level * commitMultiplier });
            }
          }
        }
      }

      // Multi-repo split: distribute commits across repos
      if (multiRepo && multiRepoUrls.length >= 2) {
        const repoCount = multiRepoUrls.length;
        setPushStatus(`Splitting across ${repoCount} repos...`);

        for (let repoIdx = 0; repoIdx < repoCount; repoIdx++) {
          const repoUrl = multiRepoUrls[repoIdx];
          if (!repoUrl.trim()) continue;

          setPushStatus(`Repo ${repoIdx + 1}/${repoCount}: Generating commits...`);

          // Each repo gets a fraction of commits per cell
          const repoDates = dates.map(d => ({
            date: d.date,
            count: Math.max(1, Math.round(d.count / repoCount)),
          }));

          let repoPath = await window.electronAPI.getTempPath();

          if (wipeFirst) {
            const wipeResult = await window.electronAPI.wipeRemote({ repoPath, remoteUrl: repoUrl });
            if (!wipeResult.success) addToast(`Warning: Could not wipe repo ${repoIdx + 1}: ${wipeResult.error}`, 'error');
          }

          const result = await window.electronAPI.generateCommits({
            dates: repoDates,
            repoPath,
            gitName: gitName || gitConfig.name,
            gitEmail: gitEmail || gitConfig.email,
          });

          if (!result.success) {
            addToast(`Error generating commits for repo ${repoIdx + 1}: ${result.error}`, 'error');
            continue;
          }

          setPushStatus(`Repo ${repoIdx + 1}/${repoCount}: Pushing...`);
          const pushResult = await window.electronAPI.push({ repoPath, remoteUrl: repoUrl });
          if (!pushResult.success) {
            addToast(`Error pushing to repo ${repoIdx + 1}: ${pushResult.error}`, 'error');
          } else {
            addToast(`Repo ${repoIdx + 1} pushed successfully!`, 'success');
          }
        }

        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2500);
        addToast(`Multi-repo push complete! ${repoCount} repos updated.`, 'success');
        setPushStatus('');
        cleanup();
        setIsGenerating(false);
        setShowPushModal(false);
        return;
      }

      // Single repo push (existing logic)
      let repoPath = await window.electronAPI.getTempPath();
      let remoteUrl = finalRepoUrl;

      if (!createNew) {
        const headResult = await window.electronAPI.getRemoteHead({ remoteUrl });
        if (headResult?.success && headResult.hash) {
          setLastPushInfo({ remoteUrl, previousHash: headResult.hash, timestamp: Date.now() });
          await window.electronAPI.savePushInfo({ remoteUrl, previousHash: headResult.hash, timestamp: Date.now() });
        }
      }

      if (wipeFirst && remoteUrl && !createNew) {
        setPushStatus('Wiping remote repository...');
        const wipeResult = await window.electronAPI.wipeRemote({ repoPath, remoteUrl });
        if (!wipeResult.success) addToast('Warning: Could not wipe remote: ' + wipeResult.error, 'error');
      }

      const result = await window.electronAPI.generateCommits({
        dates,
        repoPath,
        gitName: gitName || gitConfig.name,
        gitEmail: gitEmail || gitConfig.email,
      });

      if (!result.success) {
        addToast('Error generating commits: ' + result.error, 'error');
        cleanup();
        setIsGenerating(false);
        return;
      }

      if (createNew) {
        const createResult = await window.electronAPI.createRepo({ name: repoName, isPrivate });
        if (!createResult.success) {
          addToast('Error creating repo: ' + createResult.error, 'error');
          cleanup();
          setIsGenerating(false);
          return;
        }
        remoteUrl = createResult.url;
        setLastPushInfo({ remoteUrl, previousHash: null, timestamp: Date.now() });
        await window.electronAPI.savePushInfo({ remoteUrl, previousHash: null, timestamp: Date.now() });
      }

      setPushStatus('Pushing to GitHub...');
      const cleanupPush = window.electronAPI.onPushProgress?.((data) => {
        setPushStatus(data.message || `Pushing... ${data.percent > 0 ? data.percent + '%' : ''}`);
      });

      const pushResult = await window.electronAPI.push({ repoPath, remoteUrl });
      if (!pushResult.success) {
        addToast('Error pushing: ' + pushResult.error, 'error');
      } else {
        addToast('Successfully pushed! Check your GitHub profile.', 'success');
        // Show confetti + stats modal
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2500);
        const totalCommits = dates.reduce((sum, d) => sum + d.count, 0);
        const dateRange = dates.length > 0 ? `${dates[0].date} to ${dates[dates.length - 1].date}` : '';
        setLastPushStats({ totalCommits, dateRange, username: ghUsername });
        setShowStatsModal(true);
        // Save repo to list
        if (remoteUrl && !savedRepos.includes(remoteUrl)) {
          setSavedRepos(prev => [...prev.slice(-9), remoteUrl]);
        }
      }

      setPushStatus('');
      if (cleanupPush) cleanupPush();
      cleanup();
    } catch (err) {
      addToast('Unexpected error: ' + err.message, 'error');
    }

    setIsGenerating(false);
    setShowPushModal(false);
  };

  // Stats
  const stats = useMemo(() => {
    let totalCommits = 0;
    let activeDays = 0;
    const weekTotals = Array(52).fill(0);
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const level = grid[row]?.[col] || 0;
        if (level > 0) {
          totalCommits += level * commitMultiplier;
          activeDays++;
          weekTotals[col] += level * commitMultiplier;
        }
      }
    }
    const busiestWeek = weekTotals.indexOf(Math.max(...weekTotals)) + 1;
    return { totalCommits, activeDays, busiestWeek };
  }, [grid, commitMultiplier]);

  // Profile link handler
  const handleViewProfile = useCallback(() => {
    if (ghUsername && window.electronAPI) {
      window.electronAPI.openExternal(`https://github.com/${ghUsername}`);
    }
  }, [ghUsername]);

  const handleBootComplete = useCallback(() => {
    setBooting(false);
  }, []);

  if (booting) {
    return <BootScreen onComplete={handleBootComplete} />;
  }

  return (
    <div className="h-screen flex flex-col bg-gh-bg animate-crt-on">
      {showConfetti && <Confetti />}
      <TitleBar
        username={ghUsername}
        theme={theme}
        setTheme={setTheme}
      />
      {/* Tools banner */}
      {(!toolsStatus.git || !toolsStatus.gh) && (
        <ToolsBanner toolsStatus={toolsStatus} />
      )}
      {/* Update banner */}
      {updateInfo && (
        <div className="flex items-center justify-between px-4 py-2 bg-term-green/5 border-b border-term-green/30 animate-slide-down">
          <span className="text-xs text-term-green font-mono glow-sm">[UPDATE] v{updateInfo.version} available</span>
          <button
            onClick={() => window.electronAPI?.openExternal(updateInfo.url)}
            className="text-xs text-term-green hover:text-term-green-bright font-mono btn-press"
          >
            [DOWNLOAD]
          </button>
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          mode={mode}
          setMode={setMode}
          text={text}
          setText={setText}
          fontStyle={fontStyle}
          setFontStyle={setFontStyle}
          intensity={intensity}
          setIntensity={setIntensity}
          selectedPattern={selectedPattern}
          setSelectedPattern={setSelectedPattern}
          drawIntensity={drawIntensity}
          setDrawIntensity={setDrawIntensity}
          onFlex={handleFlex}
          onClear={handleClear}
          onSave={handleSave}
          onLoad={handleLoad}
          onExportPng={handleExportPng}
          onExportGif={handleExportGif}
          onUndo={undo}
          onRedo={redo}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          commitMultiplier={commitMultiplier}
          setCommitMultiplier={setCommitMultiplier}
          onImportGitHub={handleImportGitHub}
          ghUsername={ghUsername}
          existingRepoPath={repoUrl}
          onSelectRepoPath={setRepoUrl}
          lastPushInfo={lastPushInfo}
          onUndoPush={handleUndoPush}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          overlayMode={overlayMode}
          setOverlayMode={setOverlayMode}
          savedRepos={savedRepos}
          setSavedRepos={setSavedRepos}
          eraserMode={eraserMode}
          setEraserMode={setEraserMode}
          excludedCellCount={Object.keys(excludedCells).length}
          onClearExclusions={handleClearExclusions}
          onOpenDatePicker={() => setShowDatePicker(true)}
          excludedDateCount={excludedDates.length}
          // Power feature props
          onImportImage={handleImportImage}
          onShare={() => setShowShareModal(true)}
          onSurpriseMe={handleSurpriseMe}
          onToggleAnimation={() => setShowAnimation(prev => !prev)}
          showAnimation={showAnimation}
          onToggleHeatmap={() => setShowHeatmap(prev => !prev)}
          showHeatmap={showHeatmap}
          onFetchHeatmap={handleFetchHeatmap}
          grid={grid}
          onFillGaps={handleFillGaps}
          autoFit={autoFit}
          setAutoFit={setAutoFit}
          onSeasonalPick={handleSeasonalPick}
          // New QoL props
          selectMode={selectMode}
          setSelectMode={setSelectMode}
          layers={layers}
          activeLayer={activeLayer}
          onToggleLayerVisibility={handleToggleLayerVisibility}
          onSetActiveLayer={handleSetActiveLayer}
          gifFrameDelay={gifFrameDelay}
          setGifFrameDelay={setGifFrameDelay}
          // Drawing tools props
          curveMode={curveMode}
          setCurveMode={setCurveMode}
          curvePoints={curvePoints}
          onClearCurvePoints={handleClearCurvePoints}
          onApplyCurve={handleApplyCurve}
          gradientMode={gradientMode}
          setGradientMode={setGradientMode}
          gradientDirection={gradientDirection}
          setGradientDirection={setGradientDirection}
          onApplyGradient={handleApplyGradient}
          mirrorMode={mirrorMode}
          setMirrorMode={setMirrorMode}
          mirrorAxis={mirrorAxis}
          setMirrorAxis={setMirrorAxis}
          stampMode={stampMode}
          setStampMode={setStampMode}
          stamps={stamps}
          activeStamp={activeStamp}
          setActiveStamp={setActiveStamp}
          onSaveStamp={handleSaveStamp}
          onDeleteStamp={handleDeleteStamp}
          hasSelection={!!selection}
          // Analytics & Automation props
          onOpenYearComparison={() => setShowYearComparison(true)}
          goalSettings={goalSettings}
          onSaveGoalSettings={handleSaveGoalSettings}
          onApplyAutoFill={handleApplyAutoFill}
          cronStatus={cronStatus}
          onStartCron={handleStartCron}
          onStopCron={handleStopCron}
          cronSettings={cronSettings}
          onOpenBatchPush={() => setShowBatchPush(true)}
          // Fun features props
          onOpenQRCode={() => setShowQRCode(true)}
          onOpenGameOfLife={() => setShowGameOfLife(true)}
          onOpenSnake={() => setShowSnake(true)}
          onOpenGallery={() => setShowGallery(true)}
        />
        <main className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto grid-bg-paper">
          {showPreview ? (
            <GitHubPreview grid={grid} selectedYears={selectedYears} commitMultiplier={commitMultiplier} />
          ) : showAnimation ? (
            <AnimationPreview grid={grid} zoomLevel={zoomLevel} />
          ) : (
            <Grid
              grid={grid}
              onCellClick={handleCellClick}
              onCellDrag={handleCellDrag}
              onDragEnd={handleDragEnd}
              selectedYears={selectedYears}
              zoomLevel={zoomLevel}
              commitMultiplier={commitMultiplier}
              eraserMode={eraserMode}
              excludedCells={excludedCells}
              onCellErase={handleCellErase}
              selectMode={selectMode}
              selection={selection}
              onSelectionStart={handleSelectionStart}
              onSelectionMove={handleSelectionMove}
              onSelectionEnd={handleSelectionEnd}
              mirrorMode={mirrorMode}
              mirrorAxis={mirrorAxis}
              curveMode={curveMode}
              curvePoints={curvePoints}
              stampMode={stampMode}
              activeStamp={activeStamp}
            />
          )}
          {/* Selection toolbar */}
          {selectMode && selection && (
            <SelectionToolbar
              selection={selection}
              onFill={handleSelectionFill}
              onClear={handleSelectionClear}
              onCopy={handleSelectionCopy}
              onPaste={handleSelectionPaste}
              onInvert={handleSelectionInvert}
              onCancel={handleCancelSelection}
              canPaste={!!clipboard}
            />
          )}
          {/* Heatmap comparison */}
          {showHeatmap && realHeatmap && !showPreview && !showAnimation && (
            <div className="mt-4 w-full max-w-4xl">
              <HeatmapComparison currentGrid={grid} realGrid={realHeatmap} zoomLevel={zoomLevel} />
            </div>
          )}
          {/* History Timeline */}
          {!showPreview && !showAnimation && (
            <HistoryTimeline
              history={history}
              historyIndex={historyIndex}
              onRestore={handleHistoryRestore}
            />
          )}
          {/* Zoom controls */}
          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={() => setZoomLevel(z => Math.max(8, z - 2))}
              className="w-7 h-7 flex items-center justify-center rounded bg-term-surface border border-term-border text-term-green-muted hover:text-term-green text-sm btn-press transition-all font-mono"
              aria-label="Zoom out"
            >-</button>
            <span className="text-xs text-term-green-muted w-10 text-center font-mono">{zoomLevel}px</span>
            <button
              onClick={() => setZoomLevel(z => Math.min(20, z + 2))}
              className="w-7 h-7 flex items-center justify-center rounded bg-term-surface border border-term-border text-term-green-muted hover:text-term-green text-sm btn-press transition-all font-mono"
              aria-label="Zoom in"
            >+</button>
            <button
              onClick={() => setZoomLevel(12)}
              className="px-2.5 h-7 flex items-center justify-center rounded bg-term-surface border border-term-border text-term-green-muted hover:text-term-green text-xs btn-press transition-all font-mono tracking-wider"
              aria-label="Reset zoom"
            >RST</button>
          </div>
          <StatsBar stats={stats} />
          {/* Schedule countdown */}
          {scheduleCountdown && (
            <div className="mt-3 flex items-center gap-3 px-4 py-2.5 bg-term-surface border border-term-border rounded animate-fade-in">
              <span className="text-xs text-term-green-muted font-mono">SCHEDULED:</span>
              <span className="text-sm font-mono text-term-green font-bold animate-glow px-2 py-0.5 rounded bg-term-green/10 glow-sm">
                {Math.ceil(scheduleCountdown.remaining / 1000)}s
              </span>
              <button
                onClick={() => { window.electronAPI?.cancelSchedule(); setScheduleCountdown(null); addToast('Schedule cancelled', 'info'); }}
                className="text-xs text-term-red hover:text-red-300 btn-press font-mono"
              >[CANCEL]</button>
            </div>
          )}
          {isGenerating && (
            <div className="mt-6 w-full max-w-md animate-fade-in">
              <div className="flex justify-between text-sm text-term-green-muted mb-2.5 font-mono">
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-term-green" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  <span className="glow-sm">{pushStatus || '> Generating commits...'}</span>
                </span>
                {!pushStatus && <span className="text-xs">{progress.completed}/{progress.total}</span>}
              </div>
              <div className="w-full bg-term-bg rounded h-2.5 overflow-hidden border border-term-border">
                <div
                  className="progress-gradient h-full rounded transition-all duration-300 ease-out"
                  style={{ width: `${progress.total ? (progress.completed / progress.total) * 100 : 0}%` }}
                />
              </div>
              {!pushStatus && progress.total > 0 && (
                <div className="flex justify-center mt-2">
                  <span className="text-xs text-term-green-muted font-mono">
                    {Math.round((progress.completed / progress.total) * 100)}%
                  </span>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
      <BottomBar
        selectedYears={selectedYears}
        setSelectedYears={setSelectedYears}
        onPush={() => setShowPushModal(true)}
        isGenerating={isGenerating}
        onShowShortcuts={() => setShowShortcuts(true)}
        gitEmail={gitConfig.email}
        showPreview={showPreview}
        setShowPreview={setShowPreview}
        ghUsername={ghUsername}
        onViewProfile={handleViewProfile}
        appVersion={appVersion}
      />
      {showPushModal && (
        <PushModal
          onClose={() => setShowPushModal(false)}
          onPush={handlePush}
          isGenerating={isGenerating}
          ghUsername={ghUsername}
          gitConfig={gitConfig}
          defaultRepoUrl={repoUrl}
          savedRepos={savedRepos}
        />
      )}
      {showShortcuts && <KeyboardShortcuts onClose={() => setShowShortcuts(false)} />}
      {showDatePicker && (
        <DatePickerModal
          onClose={() => setShowDatePicker(false)}
          excludedDates={excludedDates}
          setExcludedDates={setExcludedDates}
          selectedYears={selectedYears}
        />
      )}
      {showShareModal && (
        <ShareModal
          grid={grid}
          onClose={() => setShowShareModal(false)}
          onImportGrid={handleImportGrid}
        />
      )}
      {showStatsModal && lastPushStats && (
        <StatsModal
          stats={lastPushStats}
          onClose={() => setShowStatsModal(false)}
          ghUsername={ghUsername}
        />
      )}
      {showYearComparison && (
        <YearComparisonModal
          onClose={() => setShowYearComparison(false)}
          ghUsername={ghUsername}
        />
      )}
      {showBatchPush && (
        <BatchPushModal
          onClose={() => setShowBatchPush(false)}
          onBatchPush={handleBatchPush}
          isGenerating={isGenerating}
          ghUsername={ghUsername}
          gitConfig={gitConfig}
        />
      )}
      {showQRCode && (
        <QRCodeModal
          onClose={() => setShowQRCode(false)}
          onApplyGrid={handleFunApplyGrid}
        />
      )}
      {showGameOfLife && (
        <GameOfLifeModal
          initialGrid={grid}
          onClose={() => setShowGameOfLife(false)}
          onApplyGrid={handleFunApplyGrid}
        />
      )}
      {showSnake && (
        <SnakeGameModal
          onClose={() => setShowSnake(false)}
          onApplyGrid={handleFunApplyGrid}
          onSaveHighScore={handleSaveSnakeHighScore}
          highScore={snakeHighScore}
        />
      )}
      {showGallery && (
        <GalleryModal
          onClose={() => setShowGallery(false)}
          onApplyGrid={handleFunApplyGrid}
          currentGrid={grid}
        />
      )}
      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
        {toasts.map((toast) => (
          <Toast key={toast.id} message={toast.message} type={toast.type} />
        ))}
      </div>
    </div>
  );
}

function getFirstSunday(year) {
  const jan1 = new Date(year, 0, 1);
  const day = jan1.getDay();
  const offset = -day;
  return new Date(year, 0, 1 + offset);
}
