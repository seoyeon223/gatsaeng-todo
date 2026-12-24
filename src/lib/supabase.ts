import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured ? createClient(url, anonKey) : null;

export interface SharedGoal {
  id: string;
  title: string;
  target_points: number;
  counterpart_name: string | null;
  counterpart_reward: string | null;
  submitted_at: string | null;
  achieved_at: string | null;
}

// 표를 직접 읽고 쓰는 권한은 막혀 있고, supabase/schema.sql의 함수로만 접근합니다.

export async function createSharedGoal(ownerToken: string, title: string, targetPoints: number): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('create_shared_goal', {
    p_owner_token: ownerToken,
    p_title: title,
    p_target_points: targetPoints,
  });
  return error ? null : (data as string);
}

export async function getSharedGoal(id: string): Promise<SharedGoal | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('get_shared_goal', { p_id: id }).maybeSingle();
  return error ? null : (data as SharedGoal | null);
}

export async function submitSharedReward(id: string, name: string, reward: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc('submit_shared_reward', { p_id: id, p_name: name, p_reward: reward });
  return !error;
}

export async function achieveSharedGoal(id: string, ownerToken: string): Promise<void> {
  if (!supabase) return;
  await supabase.rpc('achieve_shared_goal', { p_id: id, p_owner_token: ownerToken });
}
