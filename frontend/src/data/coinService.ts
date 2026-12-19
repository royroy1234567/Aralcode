import type {
  CoinTransaction,
  GameSessionResult,
  LearnGameId,
  LearnGameMeta,
} from '../types/learn';
import { FREE_GAME_IDS, LEARN_GAMES } from './learnGames';
import { toDateKey } from './mockActivityData';

const WALLET_STORAGE_PREFIX = 'aralcade_wallet_v1_';
const DAILY_REWARD_CAP = 300;

export interface UserCoinWallet {
  userId: string;
  balance: number;
  unlockedGameIds: LearnGameId[];
  transactions: CoinTransaction[];
  rewardedSessionIds: string[];
  dailyRewardDate: string;
  dailyRewardTotal: number;
}

export interface UnlockAttemptResult {
  success: boolean;
  wallet: UserCoinWallet;
  error?: string;
}

export interface RewardAttemptResult {
  coinsAwarded: number;
  wallet: UserCoinWallet;
  capped?: boolean;
  duplicate?: boolean;
}

export function loadUserWallet(userId: string, initialBalance: number): UserCoinWallet {
  const key = `${WALLET_STORAGE_PREFIX}${userId.toLowerCase()}`;
  const today = toDateKey(new Date());

  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as UserCoinWallet;
      if (parsed && typeof parsed.balance === 'number' && Array.isArray(parsed.unlockedGameIds)) {
        const mergedUnlocks = Array.from(new Set([...FREE_GAME_IDS, ...parsed.unlockedGameIds]));
        const isSameDay = parsed.dailyRewardDate === today;
        return {
          ...parsed,
          balance: Math.max(0, parsed.balance),
          unlockedGameIds: mergedUnlocks,
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
          rewardedSessionIds: Array.isArray(parsed.rewardedSessionIds)
            ? parsed.rewardedSessionIds
            : [],
          dailyRewardDate: today,
          dailyRewardTotal: isSameDay ? (parsed.dailyRewardTotal ?? 0) : 0,
        };
      }
    }
  } catch {
    // Fallback to initial wallet
  }

  const initial: UserCoinWallet = {
    userId,
    balance: Math.max(0, initialBalance),
    unlockedGameIds: [...FREE_GAME_IDS],
    transactions: [
      {
        id: 'tx-seed-1',
        type: 'flashcard-review-reward',
        amount: 20,
        title: 'Flashcard Review Reward',
        subtitle: 'Vocabulary Set 4 · 5 cards reviewed',
        timestamp: new Date().toISOString(),
        balanceAfter: Math.max(0, initialBalance),
      },
    ],
    rewardedSessionIds: [],
    dailyRewardDate: today,
    dailyRewardTotal: 0,
  };

  saveUserWallet(initial);
  return initial;
}

export function saveUserWallet(wallet: UserCoinWallet): void {
  const key = `${WALLET_STORAGE_PREFIX}${wallet.userId.toLowerCase()}`;
  try {
    window.localStorage.setItem(key, JSON.stringify(wallet));
  } catch {
    // Ignore storage quota errors
  }
}

export function isGameUnlocked(wallet: UserCoinWallet, gameId: LearnGameId): boolean {
  if (FREE_GAME_IDS.includes(gameId)) return true;
  return wallet.unlockedGameIds.includes(gameId);
}

/**
 * Atomically validates balance, prevents duplicate purchases and negative balances,
 * deducts coins, records the transaction, and permanently unlocks the game.
 */
export function unlockGameAtomically(
  wallet: UserCoinWallet,
  game: LearnGameMeta,
): UnlockAttemptResult {
  if (game.isFree || isGameUnlocked(wallet, game.id)) {
    return {
      success: false,
      wallet,
      error: `${game.title} is already unlocked.`,
    };
  }

  if (wallet.balance < game.coinPrice) {
    const needed = game.coinPrice - wallet.balance;
    return {
      success: false,
      wallet,
      error: `Not enough coins. You need ${needed} more coins.`,
    };
  }

  const nextBalance = wallet.balance - game.coinPrice;
  const tx: CoinTransaction = {
    id: `tx-unlock-${game.id}-${Date.now()}`,
    type: 'game-unlock-purchase',
    amount: -game.coinPrice,
    title: `Unlocked ${game.title}`,
    subtitle: 'Permanent game mode unlock',
    timestamp: new Date().toISOString(),
    balanceAfter: nextBalance,
  };

  const nextWallet: UserCoinWallet = {
    ...wallet,
    balance: nextBalance,
    unlockedGameIds: [...wallet.unlockedGameIds, game.id],
    transactions: [tx, ...wallet.transactions].slice(0, 50),
  };

  saveUserWallet(nextWallet);
  return { success: true, wallet: nextWallet };
}

/**
 * Calculates fair, capped coin rewards based on game mode, accuracy, and cards completed.
 */
export function calculateSessionCoinReward(result: GameSessionResult): number {
  if (result.totalCount <= 0) return 0;

  if (result.gameId === 'flashcard-review') {
    const raw = 5 + result.correctCount * 3 + Math.min(result.totalCount, 10);
    return Math.min(35, Math.max(5, raw));
  }

  if (result.accuracy < 30 && result.correctCount === 0) {
    return 0;
  }

  const meta = LEARN_GAMES.find((g) => g.id === result.gameId);
  const difficultyMultiplier =
    meta?.defaultDifficulty === 'hard'
      ? 1.3
      : meta?.defaultDifficulty === 'medium'
        ? 1.15
        : 1.0;

  const base = 10 + Math.round(result.accuracy * 0.25) + Math.min(10, result.correctCount * 2);
  return Math.min(50, Math.round(base * difficultyMultiplier));
}

/**
 * Awards coins for a completed learning session with duplicate-session protection
 * and a daily earning cap to prevent farming.
 */
export function awardSessionCoinsAtomically(
  wallet: UserCoinWallet,
  result: GameSessionResult,
  sessionId: string,
): RewardAttemptResult {
  if (wallet.rewardedSessionIds.includes(sessionId)) {
    return { coinsAwarded: 0, wallet, duplicate: true };
  }

  const today = toDateKey(new Date());
  const currentDailyTotal = wallet.dailyRewardDate === today ? wallet.dailyRewardTotal : 0;
  const remainingDailyCap = Math.max(0, DAILY_REWARD_CAP - currentDailyTotal);

  if (remainingDailyCap <= 0) {
    return { coinsAwarded: 0, wallet, capped: true };
  }

  const calculated = calculateSessionCoinReward(result);
  const coinsAwarded = Math.min(calculated, remainingDailyCap);

  if (coinsAwarded <= 0) {
    return { coinsAwarded: 0, wallet };
  }

  const nextBalance = wallet.balance + coinsAwarded;
  const gameTitle = LEARN_GAMES.find((g) => g.id === result.gameId)?.title ?? 'Study Game';
  const isFlashcard = result.gameId === 'flashcard-review';

  const tx: CoinTransaction = {
    id: `tx-reward-${Date.now()}`,
    type: isFlashcard ? 'flashcard-review-reward' : 'game-reward',
    amount: coinsAwarded,
    title: isFlashcard ? 'Flashcard Review Reward' : `${gameTitle} Reward`,
    subtitle: `${result.deckTitle} · ${result.accuracy}% accuracy`,
    timestamp: new Date().toISOString(),
    balanceAfter: nextBalance,
  };

  const nextWallet: UserCoinWallet = {
    ...wallet,
    balance: nextBalance,
    transactions: [tx, ...wallet.transactions].slice(0, 50),
    rewardedSessionIds: [...wallet.rewardedSessionIds, sessionId].slice(-100),
    dailyRewardDate: today,
    dailyRewardTotal: currentDailyTotal + coinsAwarded,
  };

  saveUserWallet(nextWallet);
  return { coinsAwarded, wallet: nextWallet };
}
