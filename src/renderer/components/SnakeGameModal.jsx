import React, { useState, useCallback, useEffect, useRef } from 'react';

const GRID_ROWS = 7;
const GRID_COLS = 52;

const COLORS = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

const FOOD_COLOR = '#ffb000'; // Amber for food
const SNAKE_HEAD_COLOR = '#39d353';
const SNAKE_BODY_COLOR = '#26a641';

function emptyGrid() {
  return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));
}

function randomFoodPosition(snake) {
  const occupied = new Set(snake.map(s => `${s.row}-${s.col}`));
  let attempts = 0;
  while (attempts < 500) {
    const row = Math.floor(Math.random() * GRID_ROWS);
    const col = Math.floor(Math.random() * GRID_COLS);
    if (!occupied.has(`${row}-${col}`)) {
      return { row, col };
    }
    attempts++;
  }
  return null;
}

export default function SnakeGameModal({ onClose, onApplyGrid, onSaveHighScore, highScore = 0 }) {
  const [snake, setSnake] = useState([
    { row: 3, col: 26 },
    { row: 3, col: 25 },
    { row: 3, col: 24 },
  ]);
  const [food, setFood] = useState({ row: 3, col: 35 });
  const [direction, setDirection] = useState({ row: 0, col: 1 }); // Moving right
  const [gameState, setGameState] = useState('ready'); // ready, playing, over
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(200);
  const [trail, setTrail] = useState([]); // Record path for "apply to grid"

  const dirRef = useRef(direction);
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const gameStateRef = useRef(gameState);
  const scoreRef = useRef(score);
  const speedRef = useRef(speed);
  const trailRef = useRef(trail);
  const intervalRef = useRef(null);

  dirRef.current = direction;
  snakeRef.current = snake;
  foodRef.current = food;
  gameStateRef.current = gameState;
  scoreRef.current = score;
  speedRef.current = speed;
  trailRef.current = trail;

  const startGame = useCallback(() => {
    const initialSnake = [
      { row: 3, col: 26 },
      { row: 3, col: 25 },
      { row: 3, col: 24 },
    ];
    setSnake(initialSnake);
    setFood(randomFoodPosition(initialSnake));
    setDirection({ row: 0, col: 1 });
    setScore(0);
    setSpeed(200);
    setTrail([]);
    setGameState('playing');
  }, []);

  const gameOver = useCallback(() => {
    setGameState('over');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    // Save high score
    if (scoreRef.current > highScore && onSaveHighScore) {
      onSaveHighScore(scoreRef.current);
    }
  }, [highScore, onSaveHighScore]);

  const tick = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;

    const currentSnake = snakeRef.current;
    const currentDir = dirRef.current;
    const currentFood = foodRef.current;

    // Calculate new head position
    const head = currentSnake[0];
    const newHead = {
      row: head.row + currentDir.row,
      col: head.col + currentDir.col,
    };

    // Wall collision (no wrap)
    if (newHead.row < 0 || newHead.row >= GRID_ROWS || newHead.col < 0 || newHead.col >= GRID_COLS) {
      gameOver();
      return;
    }

    // Self collision
    for (let i = 0; i < currentSnake.length; i++) {
      if (currentSnake[i].row === newHead.row && currentSnake[i].col === newHead.col) {
        gameOver();
        return;
      }
    }

    const newSnake = [newHead, ...currentSnake];
    let newFood = currentFood;
    let newScore = scoreRef.current;
    let newSpeed = speedRef.current;

    // Check food
    if (newHead.row === currentFood.row && newHead.col === currentFood.col) {
      // Eat food - don't remove tail
      newScore += 10;
      newFood = randomFoodPosition(newSnake);
      // Speed up every 3 foods
      if (newScore % 30 === 0 && newSpeed > 80) {
        newSpeed -= 20;
      }
      setScore(newScore);
      setSpeed(newSpeed);
      setFood(newFood);
    } else {
      // Remove tail
      newSnake.pop();
    }

    // Record trail
    setTrail(prev => [...prev, newHead]);
    setSnake(newSnake);
  }, [gameOver]);

  // Game loop
  useEffect(() => {
    if (gameState === 'playing') {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(tick, speed);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [gameState, speed, tick]);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e) => {
      if (gameStateRef.current !== 'playing') {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          startGame();
        }
        return;
      }

      const currentDir = dirRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          if (currentDir.row !== 1) setDirection({ row: -1, col: 0 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          if (currentDir.row !== -1) setDirection({ row: 1, col: 0 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          if (currentDir.col !== 1) setDirection({ row: 0, col: -1 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          if (currentDir.col !== -1) setDirection({ row: 0, col: 1 });
          break;
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [startGame]);

  // Apply snake trail to grid
  const handleApply = useCallback(() => {
    const grid = emptyGrid();
    // Draw the snake's final position and trail
    const allPositions = [...trail, ...snake];
    const posCount = {};
    allPositions.forEach(p => {
      const key = `${p.row}-${p.col}`;
      posCount[key] = (posCount[key] || 0) + 1;
    });

    // Draw trail with varying intensity
    trail.forEach((p, i) => {
      const intensity = Math.min(4, 1 + Math.floor((i / trail.length) * 3));
      grid[p.row][p.col] = Math.max(grid[p.row][p.col], intensity);
    });

    // Draw final snake position
    snake.forEach((p, i) => {
      grid[p.row][p.col] = i === 0 ? 4 : 3;
    });

    onApplyGrid(grid);
    onClose();
  }, [trail, snake, onApplyGrid, onClose]);

  // Build display grid
  const displayGrid = emptyGrid();
  // Draw snake
  snake.forEach((p, i) => {
    if (p.row >= 0 && p.row < GRID_ROWS && p.col >= 0 && p.col < GRID_COLS) {
      displayGrid[p.row][p.col] = i === 0 ? 4 : 3;
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-term-surface border border-term-border rounded-lg p-6 max-w-[95vw] shadow-layered-lg">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-mono text-term-green tracking-wider glow-sm">[SNAKE]</h2>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-term-green-muted">SCORE: <span className="text-term-green glow-sm">{score}</span></span>
            <span className="text-xs font-mono text-term-amber">HI: <span className="glow-sm">{Math.max(score, highScore)}</span></span>
            <button
              onClick={onClose}
              className="text-term-green-muted hover:text-term-green text-sm font-mono btn-press"
            >
              [X]
            </button>
          </div>
        </div>

        {/* Game Grid */}
        <div className="bg-term-bg border border-term-border rounded p-3 mb-4 relative">
          {/* Game over overlay */}
          {gameState === 'over' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 rounded">
              <div className="text-lg font-mono text-term-red glow-sm mb-2">GAME OVER</div>
              <div className="text-sm font-mono text-term-green mb-3">Score: {score}</div>
              <button
                onClick={startGame}
                className="px-4 py-2 rounded text-xs font-mono tracking-wider btn-press bg-term-green/20 text-term-green border border-term-green/50 hover:bg-term-green/30"
              >
                [PLAY AGAIN]
              </button>
            </div>
          )}

          {/* Ready overlay */}
          {gameState === 'ready' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 z-10 rounded">
              <div className="text-sm font-mono text-term-green glow-sm mb-2">SNAKE</div>
              <div className="text-xs font-mono text-term-green-muted mb-3">Arrow keys to move. Don't hit walls or yourself.</div>
              <button
                onClick={startGame}
                className="px-4 py-2 rounded text-xs font-mono tracking-wider btn-press bg-term-green/20 text-term-green border border-term-green/50 hover:bg-term-green/30"
              >
                [START]
              </button>
            </div>
          )}

          <div className="flex gap-[2px] justify-center">
            {Array.from({ length: GRID_COLS }, (_, col) => (
              <div key={col} className="flex flex-col gap-[2px]">
                {Array.from({ length: GRID_ROWS }, (_, row) => {
                  const isSnakeHead = snake[0]?.row === row && snake[0]?.col === col;
                  const isSnakeBody = !isSnakeHead && snake.some(s => s.row === row && s.col === col);
                  const isFood = food?.row === row && food?.col === col;

                  let bgColor = COLORS[0];
                  let shadow = 'none';
                  let border = '1px solid rgba(26, 58, 26, 0.3)';

                  if (isSnakeHead) {
                    bgColor = SNAKE_HEAD_COLOR;
                    shadow = '0 0 8px rgba(57, 211, 83, 0.8)';
                    border = '1px solid rgba(57, 211, 83, 0.6)';
                  } else if (isSnakeBody) {
                    bgColor = SNAKE_BODY_COLOR;
                    shadow = '0 0 4px rgba(38, 166, 65, 0.5)';
                    border = '1px solid transparent';
                  } else if (isFood) {
                    bgColor = FOOD_COLOR;
                    shadow = '0 0 8px rgba(255, 176, 0, 0.7)';
                    border = '1px solid rgba(255, 176, 0, 0.5)';
                  }

                  return (
                    <div
                      key={row}
                      className="rounded-[2px]"
                      style={{
                        width: '10px',
                        height: '10px',
                        backgroundColor: bgColor,
                        boxShadow: shadow,
                        border,
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Controls info */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs font-mono text-term-green-muted">
            ↑↓←→ or WASD to move | Speed: {speed}ms
          </div>
          <div className="text-xs font-mono text-term-green-muted">
            Length: {snake.length}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleApply}
            disabled={trail.length === 0}
            className="flex-1 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all bg-term-green/20 text-term-green border border-term-green/50 hover:bg-term-green/30 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            [APPLY TRAIL TO GRID]
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded text-sm font-mono tracking-wider btn-press transition-all text-term-green-muted hover:bg-term-border/40 border border-transparent"
          >
            [EXIT]
          </button>
        </div>
      </div>
    </div>
  );
}
