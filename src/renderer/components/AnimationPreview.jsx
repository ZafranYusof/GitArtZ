import React, { useState, useEffect, useRef, useCallback } from 'react';

const COLORS = {
  0: '#0a0f0a',
  1: '#0e4429',
  2: '#006d32',
  3: '#26a641',
  4: '#39d353',
};

const GLOW_COLORS = {
  0: 'none',
  1: '0 0 2px rgba(14, 68, 41, 0.4)',
  2: '0 0 3px rgba(0, 109, 50, 0.4)',
  3: '0 0 5px rgba(38, 166, 65, 0.5)',
  4: '0 0 7px rgba(57, 211, 83, 0.5)',
};

export default function AnimationPreview({ grid, zoomLevel = 12 }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentCol, setCurrentCol] = useState(-1);
  const [speed, setSpeed] = useState(50);
  const animRef = useRef(null);
  const lastTimeRef = useRef(0);

  const cellSize = zoomLevel;
  const gap = Math.max(2, Math.floor(zoomLevel / 4));

  const play = useCallback(() => {
    setIsPlaying(true);
    setCurrentCol(0);
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentCol(-1);
    if (animRef.current) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) return;

    const animate = (timestamp) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const elapsed = timestamp - lastTimeRef.current;

      if (elapsed >= speed) {
        lastTimeRef.current = timestamp;
        setCurrentCol((prev) => {
          if (prev >= 51) {
            setIsPlaying(false);
            return 51;
          }
          return prev + 1;
        });
      }

      if (isPlaying) {
        animRef.current = requestAnimationFrame(animate);
      }
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      if (animRef.current) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
      lastTimeRef.current = 0;
    };
  }, [isPlaying, speed]);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Animation grid */}
      <div className="flex select-none grid-bg-paper p-3 rounded" style={{ gap: `${gap}px` }}>
        {Array.from({ length: 52 }, (_, week) => (
          <div key={week} className="flex flex-col" style={{ gap: `${gap}px` }}>
            {Array.from({ length: 7 }, (_, day) => {
              const level = (currentCol === -1 || week <= currentCol) ? (grid[day]?.[week] || 0) : 0;
              return (
                <div
                  key={`${week}-${day}`}
                  className="rounded-[2px] transition-all duration-150"
                  style={{
                    backgroundColor: COLORS[level],
                    width: `${cellSize}px`,
                    height: `${cellSize}px`,
                    opacity: week <= currentCol || currentCol === -1 ? 1 : 0.2,
                    boxShadow: (week <= currentCol || currentCol === -1) ? GLOW_COLORS[level] : 'none',
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mt-2">
        {!isPlaying ? (
          <button
            onClick={play}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-term-green/10 text-term-green border border-term-green/40 text-sm btn-press hover:bg-term-green/20 transition-all font-mono tracking-wider"
            aria-label="Play animation"
          >
            [▶ PLAY]
          </button>
        ) : (
          <button
            onClick={pause}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-term-amber/10 text-term-amber border border-term-amber/40 text-sm btn-press hover:bg-term-amber/20 transition-all font-mono tracking-wider"
            aria-label="Pause animation"
          >
            [⏸ PAUSE]
          </button>
        )}
        <button
          onClick={reset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-term-surface text-term-green-muted border border-term-border text-sm btn-press hover:text-term-green transition-all font-mono tracking-wider"
          aria-label="Reset animation"
        >
          [⏹ RESET]
        </button>

        {/* Speed slider */}
        <div className="flex items-center gap-2 ml-3">
          <span className="text-[10px] text-term-green-muted font-mono">SLO</span>
          <input
            type="range"
            min="10"
            max="200"
            value={210 - speed}
            onChange={(e) => setSpeed(210 - parseInt(e.target.value))}
            className="w-20 cursor-pointer"
            aria-label="Animation speed"
          />
          <span className="text-[10px] text-term-green-muted font-mono">FST</span>
        </div>

        {/* Progress indicator */}
        {currentCol >= 0 && (
          <span className="text-xs text-term-green-muted font-mono ml-2 glow-sm">
            {Math.min(currentCol + 1, 52)}/52
          </span>
        )}
      </div>
    </div>
  );
}
