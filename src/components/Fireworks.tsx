const COLORS = ['#ffc44d', '#ff6b81', '#5eb8ff', '#b78bff', '#5eead4', '#ffffff', '#ff9f4d'];

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function Burst({ cx, cy, delay, size }: { cx: number; cy: number; delay: number; size: number }) {
  const count = 18 + Math.round(size * 8);
  const particles = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + randomBetween(-0.15, 0.15);
    const dist = (70 + randomBetween(0, 50)) * size;
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      color: COLORS[i % COLORS.length],
    };
  });
  return (
    <div className="firework-burst" style={{ left: `${cx}%`, top: `${cy}%`, animationDelay: `${delay}s` }}>
      {particles.map((p, i) => (
        <span
          key={i}
          className="firework-particle"
          style={
            {
              '--dx': `${p.x}px`,
              '--dy': `${p.y}px`,
              background: p.color,
              animationDelay: `${delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

function StarField() {
  const stars = Array.from({ length: 24 }, () => ({
    left: randomBetween(4, 96),
    top: randomBetween(4, 90),
    delay: randomBetween(0, 1.6),
    size: randomBetween(2, 4),
  }));
  return (
    <>
      {stars.map((s, i) => (
        <span
          key={i}
          className="firework-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </>
  );
}

export default function Fireworks({ headline, caption }: { headline: string; caption?: string }) {
  const bursts = Array.from({ length: 6 }, (_, i) => ({
    cx: randomBetween(12, 88),
    cy: randomBetween(14, 68),
    delay: i * 0.22 + randomBetween(0, 0.08),
    size: randomBetween(0.75, 1.15),
  }));

  return (
    <div className="fireworks-overlay">
      <div className="fireworks-scrim" />
      <StarField />
      {bursts.map((b, i) => (
        <Burst key={i} cx={b.cx} cy={b.cy} delay={b.delay} size={b.size} />
      ))}
      <div className="fireworks-caption">
        {headline}
        {caption && <div className="fireworks-caption-sub">{caption}</div>}
      </div>
    </div>
  );
}
