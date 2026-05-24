import React, { useEffect, useState } from 'react';

const COLORS = ['#39d353', '#26a641', '#006d32', '#ff6b6b', '#ffd93d', '#6bcbff', '#c084fc', '#fb923c'];

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

export default function Confetti({ duration = 2000 }) {
  const [pieces, setPieces] = useState([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const newPieces = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: randomBetween(20, 80),
      y: randomBetween(-10, 10),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: randomBetween(0, 360),
      delay: randomBetween(0, 0.5),
      dx: randomBetween(-120, 120),
      dy: randomBetween(60, 160),
      size: randomBetween(6, 10),
    }));
    setPieces(newPieces);

    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  return (
    <div className="confetti-container">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            transform: `rotate(${p.rotation}deg)`,
            animationDelay: `${p.delay}s`,
            '--dx': `${p.dx}px`,
            '--dy': `${p.dy}px`,
          }}
        />
      ))}
    </div>
  );
}
