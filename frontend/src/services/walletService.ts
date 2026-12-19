import { supabase } from '../lib/supabase';
import { FREE_GAME_IDS } from '../data/learnGames';
import { toDateKey } from '../data/mockActivityData';
import type { UserCoinWallet } from '../data/coinService';
import type { CoinTransaction, GameSessionResult, LearnGameId, LearnGameMeta } from '../types/learn';

interface WalletRow {
  user_id: string;
  balance: number;
  daily_reward_date: string;
  daily_reward_total: number;
}

interface UnlockedGameRow {
  game_id: LearnGameId;
}

interface CoinTxRow {
  id: string;
  tx_type: CoinTransaction['type'];
  amount: number;
  title: string;
  subtitle: string;
  balance_after: number;
  created_at: string;
}

export async function fetchUserWalletFromSupabase(
  userId: string,
): Promise<{ wallet: UserCoinWallet | null; error: string | null }> {
  if (!supabase) return { wallet: null, error: null };

  const [walletRes, unlocksRes, txRes] = await Promise.all([
    supabase
      .from('wallets')
      .select('user_id, balance, daily_reward_date, daily_reward_total')
      .eq('user_id', userId)
      .maybeSingle<WalletRow>(),
    supabase
      .from('unlocked_games')
      .select('game_id')
      .eq('user_id', userId),
    supabase
      .from('coin_transactions')
      .select('id, tx_type, amount, title, subtitle, balance_after, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  if (walletRes.error || unlocksRes.error || txRes.error) {
    return {
      wallet: null,
      error: walletRes.error?.message || unlocksRes.error?.message || txRes.error?.message || null,
    };
  }

  const today = toDateKey(new Date());
  const dbUnlocked = ((unlocksRes.data ?? []) as UnlockedGameRow[]).map((r) => r.game_id);
  const mergedUnlocks = Array.from(new Set([...FREE_GAME_IDS, ...dbUnlocked]));

  const transactions: CoinTransaction[] = ((txRes.data ?? []) as CoinTxRow[]).map((row) => ({
    id: row.id,
    type: row.tx_type,
    amount: row.amount,
    title: row.title,
    subtitle: row.subtitle,
    timestamp: row.created_at,
    balanceAfter: row.balance_after,
  }));

  const wallet: UserCoinWallet = {
    userId,
    balance: walletRes.data?.balance ?? 240,
    unlockedGameIds: mergedUnlocks,
    transactions,
    rewardedSessionIds: [],
    dailyRewardDate: walletRes.data?.daily_reward_date ?? today,
    dailyRewardTotal:
      walletRes.data?.daily_reward_date === today ? (walletRes.data?.daily_reward_total ?? 0) : 0,
  };

  return { wallet, error: null };
}

export async function unlockGameInSupabase(
  game: LearnGameMeta,
): Promise<{ success: boolean; balance?: number; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase not configured.' };

  const { data, error } = await supabase.rpc('unlock_game_with_coins', {
    p_game_id: game.id,
    p_game_title: game.title,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  const res = data as { success?: boolean; balance?: number; error?: string } | null;
  if (!res?.success) {
    return { success: false, error: res?.error ?? 'Could not unlock game.' };
  }

  return { success: true, balance: res.balance };
}

export async function awardSessionCoinsInSupabase(
  result: GameSessionResult,
  sessionKey: string,
): Promise<{
  coinsAwarded: number;
  balance?: number;
  capped?: boolean;
  duplicate?: boolean;
  error?: string;
}> {
  if (!supabase) return { coinsAwarded: 0 };

  const { data, error } = await supabase.rpc('award_study_session_coins', {
    p_session_key: sessionKey,
    p_game_id: result.gameId,
    p_deck_title: result.deckTitle,
    p_correct_count: result.correctCount,
    p_total_count: result.totalCount,
    p_accuracy: Math.round(result.accuracy),
  });

  if (error) {
    return { coinsAwarded: 0, error: error.message };
  }

  const res = data as {
    coins_awarded?: number;
    balance?: number;
    capped?: boolean;
    duplicate?: boolean;
    error?: string;
  } | null;

  return {
    coinsAwarded: res?.coins_awarded ?? 0,
    balance: res?.balance,
    capped: res?.capped,
    duplicate: res?.duplicate,
    error: res?.error,
  };
}
