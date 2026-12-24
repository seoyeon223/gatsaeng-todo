import { useMemo, type CSSProperties } from 'react';
import type { Resistance } from '../types';

// §4.3 원칙 유지: 등급이 높을수록 파티클 밀도만 소폭 차등, 그 외엔 항상 화려하게 동일한 임팩트
const PARTICLE_COUNT: Record<Resistance, number> = {
  normal: 26,
  rare: 36,
  gold: 48,
};

const CONFETTI_COLORS = ['#ff5e7e', '#ffd166', '#06d6a0', '#4cc9f0', '#b892ff', '#ff9f1c', '#ef476f', '#ffffff'];

const AFFIRMATIONS = [
  '참아냈어요! 💪',
  '오늘도 이겼어요! 🔥',
  '스스로를 믿어보세요! ✨',
  '한 걸음 더 성장했어요! 🌱',
  '대단해요! 👏',
  '충동을 이겨냈어요! 🎉',
];

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function ConfettiPiece({ side }: { side: 'left' | 'right' }) {
  const angleDeg = side === 'left' ? randomBetween(20, 100) : randomBetween(80, 160);
  const angleRad = (angleDeg * Math.PI) / 180;
  const peakDist = randomBetween(160, 340);
  const dx1 = Math.cos(angleRad) * peakDist;
  const dy1 = -Math.sin(angleRad) * peakDist;
  const dx2 = dx1 + Math.cos(angleRad) * randomBetween(20, 60);
  const dy2 = dy1 + randomBetween(170, 270);
  const rot1 = randomBetween(180, 360);
  const rot2 = rot1 + randomBetween(180, 360);
  const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
  const isCircle = Math.random() < 0.35;
  const size = randomBetween(6, 11);
  const delay = randomBetween(0, 0.15);
  const originLeft = side === 'left' ? randomBetween(2, 14) : randomBetween(86, 98);

  return (
    <span
      className={`confetti-piece ${isCircle ? 'circle' : 'rect'}`}
      style={
        {
          left: `${originLeft}%`,
          background: color,
          width: `${isCircle ? size : size * 0.6}px`,
          height: `${isCircle ? size : size * 1.8}px`,
          '--dx1': `${dx1}px`,
          '--dy1': `${dy1}px`,
          '--dx2': `${dx2}px`,
          '--dy2': `${dy2}px`,
          '--rot1': `${rot1}deg`,
          '--rot2': `${rot2}deg`,
          animationDelay: `${delay}s`,
        } as CSSProperties
      }
    />
  );
}

export default function PartyPopper({ resistance, points }: { resistance: Resistance; points: number }) {
  const count = PARTICLE_COUNT[resistance];
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: i,
        side: (i % 2 === 0 ? 'left' : 'right') as 'left' | 'right',
      })),
    [count]
  );
  const affirmation = useMemo(() => AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)], []);

  return (
    <div className="party-popper-layer">
      <div className="party-popper-flash" />
      {pieces.map((p) => (
        <ConfettiPiece key={p.key} side={p.side} />
      ))}
      <div className="party-popper-caption">
        <div>{affirmation}</div>
        <div className="party-popper-caption-points">+{points}p</div>
      </div>
    </div>
  );
}
