import React, { useMemo } from 'react';

const COLORS = ['#4e8c57', '#d9a036', '#a56638', '#6a5a96', '#3b698a', '#e07a9a'];

export const Confetti: React.FC<{ active: boolean }> = ({ active }) => {
  const pieces = useMemo(() => {
    return Array.from({ length: 34 }, (_, i) => ({
      id: i,
      left: `${(i * 31) % 98}%`,
      delay: `${(i % 7) * 0.08}s`,
      duration: `${1.8 + (i % 5) * 0.35}s`,
      color: COLORS[i % COLORS.length],
    }));
  }, []);

  if (!active) return null;
  return (
    <div className="confetti-layer" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            background: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
};
