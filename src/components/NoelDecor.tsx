import React, { useMemo } from 'react';
import { SiteTheme } from '../types';

interface SeasonalDecorProps {
  theme: SiteTheme;
  enabled?: boolean;
}

// Deterministic pseudo-random helper so particles never jump on re-render
function seeded(i: number, salt: number) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const TET_COLORS = [
  'linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)', // hoa mai vàng
  'linear-gradient(135deg, #fecdd3 0%, #fb7185 100%)', // hoa đào hồng
  'linear-gradient(135deg, #fef08a 0%, #fbbf24 100%)', // mai nhạt
  'linear-gradient(135deg, #fda4af 0%, #f43f5e 100%)', // đào thắm
];

const VALENTINE_EMOJIS = ['💖', '💕', '💗', '🌹'];
const TRUNGTHU_EMOJIS = ['🏮', '✨', '🌕', '⭐'];
const HALLOWEEN_EMOJIS = ['🎃', '🦇', '✨', '👻'];
const QUOCKHANH_EMOJIS = ['⭐', '✨', '🌟', '🎊'];

export const NoelDecor: React.FC<SeasonalDecorProps> = ({ theme, enabled = true }) => {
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

  const petals = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const width = 6 + seeded(i, 11) * 5;
        const height = width * (0.62 + seeded(i, 12) * 0.22);
        const left = seeded(i, 13) * 100;
        const duration = 10 + seeded(i, 14) * 10;
        const delay = -seeded(i, 15) * 18;
        const drift = (seeded(i, 16) - 0.35) * 90;
        const opacity = 0.38 + seeded(i, 17) * 0.42;
        const background = TET_COLORS[i % TET_COLORS.length];
        return { id: i, width, height, left, duration, delay, drift, opacity, background };
      }),
    []
  );

  const icons = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const left = seeded(i, 21) * 100;
        const duration = 13 + seeded(i, 22) * 12;
        const delay = -seeded(i, 23) * 20;
        const drift = (seeded(i, 24) - 0.5) * 80;
        const opacity = 0.22 + seeded(i, 25) * 0.42;
        const size = 10 + seeded(i, 26) * 8;
        return { id: i, left, duration, delay, drift, opacity, size };
      }),
    []
  );

  if (!enabled || theme === 'default') return null;

  const emojiSet =
    theme === 'valentine'
      ? VALENTINE_EMOJIS
      : theme === 'trungthu'
      ? TRUNGTHU_EMOJIS
      : theme === 'halloween'
      ? HALLOWEEN_EMOJIS
      : theme === 'quockhanh'
      ? QUOCKHANH_EMOJIS
      : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden="true">
      {theme === 'noel' &&
        flakes.map((f) => (
          <span
            key={`s-${f.id}`}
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

      {theme === 'tet' &&
        petals.map((p) => (
          <span
            key={`p-${p.id}`}
            className="tet-petal"
            style={
              {
                left: `${p.left.toFixed(2)}%`,
                width: `${p.width.toFixed(1)}px`,
                height: `${p.height.toFixed(1)}px`,
                background: p.background,
                boxShadow: '0 0 8px rgba(251, 191, 36, 0.25)',
                '--petal-duration': `${p.duration.toFixed(2)}s`,
                '--petal-delay': `${p.delay.toFixed(2)}s`,
                '--petal-drift': `${p.drift.toFixed(1)}px`,
                '--petal-opacity': p.opacity.toFixed(2),
              } as React.CSSProperties
            }
          />
        ))}

      {emojiSet &&
        icons.map((it) => (
          <span
            key={`e-${theme}-${it.id}`}
            className="noel-snowflake flex items-center justify-center select-none"
            style={
              {
                left: `${it.left.toFixed(2)}%`,
                fontSize: `${it.size.toFixed(0)}px`,
                background: 'none',
                boxShadow: 'none',
                '--snow-duration': `${it.duration.toFixed(2)}s`,
                '--snow-delay': `${it.delay.toFixed(2)}s`,
                '--snow-drift': `${it.drift.toFixed(1)}px`,
                '--snow-opacity': it.opacity.toFixed(2),
              } as React.CSSProperties
            }
          >
            {emojiSet[it.id % emojiSet.length]}
          </span>
        ))}
    </div>
  );
};
