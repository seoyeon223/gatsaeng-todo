import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured ? createClient(url, anonKey) : null;

export interface SharedGoalRow {
  id: string;
  owner_token: string;
  title: string;
  target_points: number;
  counterpart_name: string | null;
  counterpart_reward: string | null;
  submitted_at: string | null;
  achieved_at: string | null;
  created_at: string;
}
