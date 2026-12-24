import { useMemo } from 'react';

const SPARKLE_COUNT = 16;
const GLYPHS = ['✨', '⭐', '👑'];

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export default function SparkleLayer() {
  const sparkles = useMemo(
    () =>
      Array.from({ length: SPARKLE_COUNT }, () => ({
        left: randomBetween(2, 96),
        top: randomBetween(3, 94),
        size: randomBetween(10, 18),
        delay: randomBetween(0, 4),
        duration: randomBetween(2.6, 4.4),
        glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      })),
    []
  );

  return (
    <div className="sparkle-layer" aria-hidden="true">
      {sparkles.map((s, i) => (
        <span
          key={i}
          className="sparkle"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            fontSize: `${s.size}px`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        >
          {s.glyph}
        </span>
      ))}
    </div>
  );
}
