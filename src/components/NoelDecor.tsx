import React, { useMemo } from 'react';

interface NoelDecorProps {
  enabled: boolean;
}

// Deterministic pseudo-random helper so snowflakes never jump on re-render
function seeded(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export const NoelDecor: React.FC<NoelDecorProps> = ({ enabled }) => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const size = 2.5 + seeded(i, 1) * 4.5;
        const left = seeded(i, 2) * 100;
        const duration = 11 + seeded(i, 3) * 13;
        const delay = -seeded(i, 4) * 20;
        const drift = (seeded(i, 5) - 0.5) * 70;
        const opacity = 0.25 + seeded(i, 6) * 0.55;
        const blur = size < 3.6 ? 0.6 : 0;
        return { id: i, size, left, duration, delay, drift, opacity, blur };
      }),
    []
  );

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden="true">
      {/* Subtle falling snowflakes */}
      {flakes.map((f) => (
        <span
          key={f.id}
          className="noel-snowflake"
          style={
            {
              left: `${f.left.toFixed(2)}%`,
              width: `${f.size.toFixed(1)}px`,
              height: `${f.size.toFixed(1)}px`,
              filter: f.blur ? `blur(${f.blur}px)` : undefined,
              '--snow-duration': `${f.duration.toFixed(2)}s`,
              '--snow-delay': `${f.delay.toFixed(2)}s`,
              '--snow-drift': `${f.drift.toFixed(1)}px`,
              '--snow-opacity': f.opacity.toFixed(2),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
