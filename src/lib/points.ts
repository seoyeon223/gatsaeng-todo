import { HABIT_BASE_POINTS, TODO_BASE_POINTS, type Resistance } from '../types';

// 기획서 §3.3: 완료마다 20% 확률로 즉석 보너스 등장, 매번 독립 시행
const BONUS_CHANCE = 0.2;

// 배율 분포: 마이너스 없음, 최소 x1 보장
const MULTIPLIER_TABLE: { mult: number; weight: number }[] = [
  { mult: 1, weight: 50 },
  { mult: 1.5, weight: 30 },
  { mult: 2, weight: 15 },
  { mult: 3, weight: 5 },
];

function rollWeightedMultiplier(): number {
  const total = MULTIPLIER_TABLE.reduce((sum, row) => sum + row.weight, 0);
  let roll = Math.random() * total;
  for (const row of MULTIPLIER_TABLE) {
    if (roll < row.weight) return row.mult;
    roll -= row.weight;
  }
  return MULTIPLIER_TABLE[0].mult;
}

export interface CompletionResult {
  points: number;
  bonusMultiplier: number | null;
}

export function rollTodoCompletion(resistance: Resistance): CompletionResult {
  const base = TODO_BASE_POINTS[resistance];
  const hitBonus = Math.random() < BONUS_CHANCE;
  if (!hitBonus) {
    return { points: base, bonusMultiplier: null };
  }
  const mult = rollWeightedMultiplier();
  return { points: Math.round(base * mult), bonusMultiplier: mult };
}

// 기획서 §4.2: 같은 습관 60분 슬라이딩 윈도우 내 재트리거마다 포인트 절반씩 감소,
// 최소 하한 = base의 10% (0으로 수렴하지 않음), 윈도우 밖이면 base부터 다시 시작
export const RESTRAINT_WINDOW_MS = 60 * 60 * 1000;
const RESTRAINT_MIN_RATIO = 0.1;

export function isWithinRestraintWindow(windowStartAt: number | null, now: number): boolean {
  return windowStartAt !== null && now - windowStartAt <= RESTRAINT_WINDOW_MS;
}

export function computeRestraintPoints(resistance: Resistance, triggerIndexInWindow: number): number {
  const base = HABIT_BASE_POINTS[resistance];
  const decayed = base * Math.pow(0.5, triggerIndexInWindow - 1);
  const floor = base * RESTRAINT_MIN_RATIO;
  return Math.max(Math.round(decayed), Math.round(floor));
}
