import type { PointEvent, Resistance } from '../types';

export const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

export interface WeekdayGradeCounts {
  day: string;
  normal: number;
  rare: number;
  gold: number;
  total: number;
}

export function computeWeekdayBreakdown(events: PointEvent[]): WeekdayGradeCounts[] {
  const buckets: WeekdayGradeCounts[] = WEEKDAY_LABELS.map((day) => ({
    day,
    normal: 0,
    rare: 0,
    gold: 0,
    total: 0,
  }));
  for (const e of events) {
    if (e.sourceType !== 'todo') continue;
    const day = new Date(e.createdAt).getDay();
    buckets[day][e.resistance as Resistance] += 1;
    buckets[day].total += 1;
  }
  return buckets;
}

export function computeHourlyRestraintCounts(events: PointEvent[]): number[] {
  const hours = new Array(24).fill(0) as number[];
  for (const e of events) {
    if (e.sourceType !== 'restraint') continue;
    const hour = new Date(e.createdAt).getHours();
    hours[hour] += 1;
  }
  return hours;
}

export interface GradeTotals {
  normal: number;
  rare: number;
  gold: number;
}

export function computeGradeTotals(events: PointEvent[]): GradeTotals {
  const totals: GradeTotals = { normal: 0, rare: 0, gold: 0 };
  for (const e of events) {
    if (e.sourceType !== 'todo') continue;
    totals[e.resistance as Resistance] += 1;
  }
  return totals;
}

export interface SummaryStats {
  totalCompletions: number;
  totalRestraints: number;
  totalPoints: number;
  bonusHits: number;
  bonusRate: number;
}

export function computeSummary(events: PointEvent[]): SummaryStats {
  let totalCompletions = 0;
  let totalRestraints = 0;
  let totalPoints = 0;
  let bonusHits = 0;
  for (const e of events) {
    totalPoints += e.points;
    if (e.sourceType === 'todo') {
      totalCompletions += 1;
      if (e.bonusMultiplier) bonusHits += 1;
    } else {
      totalRestraints += 1;
    }
  }
  const bonusRate = totalCompletions > 0 ? bonusHits / totalCompletions : 0;
  return { totalCompletions, totalRestraints, totalPoints, bonusHits, bonusRate };
}
