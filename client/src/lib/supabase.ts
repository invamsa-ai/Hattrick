/**
 * Supabase Client Configuration
 * Design: Digital Gold in the Dark - Hattrick Investment Platform
 *
 * Configure via environment variables:
 * VITE_SUPABASE_URL - Your Supabase project URL
 * VITE_SUPABASE_ANON_KEY - Your Supabase anonymous key
 */
import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ==========================================
// Database Types (matching schema)
// ==========================================

export interface Package {
  id: number;
  title: string;
  daily_profit_percentage: number;
  min_deposit: number;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  referral_code: string;
  referred_by: number | null;
  is_referral_paid: boolean;
  created_at: string;
  crypto_wallet_address?: string;
}

export interface Wallet {
  id: number;
  user_id: number;
  investment_balance: number;
  withdrawable_balance: number;
  updated_at: string;
}

export interface Deposit {
  id: number;
  user_id: number;
  package_id: number;
  amount: number;
  status: "active" | "completed";
  tx_hash: string | null;
  created_at: string;
  packages?: Package;
}

export interface Withdrawal {
  id: number;
  user_id: number;
  amount: number;
  fee_deducted: number;
  crypto_address: string;
  status: "pending" | "approved" | "rejected";
  tx_hash: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  users?: User;
}

export interface DailyTask {
  id: number;
  title: string;
  task_type: "click" | "watch" | "share";
  url: string | null;
  status: "active" | "inactive";
  created_at: string;
}

export interface UserTaskCompletion {
  id: number;
  user_id: number;
  task_date: string;
  is_completed: boolean;
  completed_at: string | null;
}

export interface MarketingRank {
  id: number;
  rank_name: string;
  required_active_referrals: number;
  required_team_turnover: number;
  bonus_amount: number;
  created_at: string;
}

export interface UserRank {
  id: number;
  user_id: number;
  rank_id: number;
  achieved_at: string;
  marketing_ranks?: MarketingRank;
}

export interface TransactionLog {
  id: number;
  user_id: number;
  amount: number;
  type: "daily_profit" | "referral_bonus" | "rank_bonus" | "share_bonus";
  reference_id: number | null;
  created_at: string;
}

export interface AdminNotification {
  id: number;
  title: string;
  message: string;
  target_audience: "all" | "active" | "inactive";
  sent_at: string;
}
