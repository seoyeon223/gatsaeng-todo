import type { Reward } from '../types';

export function findNewlyAchievedReward(rewards: Reward[], newTotal: number): Reward | undefined {
  return rewards.find((r) => !r.achievedAt && r.targetPoints <= newTotal);
}

export function markAchievedRewards(rewards: Reward[], newTotal: number, now: number): Reward[] {
  return rewards.map((r) => (!r.achievedAt && r.targetPoints <= newTotal ? { ...r, achievedAt: now } : r));
}
