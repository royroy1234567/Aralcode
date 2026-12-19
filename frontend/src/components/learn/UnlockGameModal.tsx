import { AlertCircle, CircleDollarSign, Lock, Unlock } from 'lucide-react';
import type { GameDifficulty, LearnGameMeta } from '../../types/learn';
import { Badge, type BadgeVariant } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export interface UnlockGameModalProps {
  game: LearnGameMeta | null;
  currentBalance: number;
  onClose: () => void;
  onConfirmUnlock: (game: LearnGameMeta) => void;
}

const DIFFICULTY_BADGE: Record<
  GameDifficulty,
  { label: string; variant: BadgeVariant; dotClass: string }
> = {
  easy: { label: 'Easy', variant: 'difficulty-easy', dotClass: 'bg-green-6' },
  medium: { label: 'Medium', variant: 'difficulty-medium', dotClass: 'bg-amber-500' },
  hard: { label: 'Hard', variant: 'difficulty-hard', dotClass: 'bg-red-500' },
};

export function UnlockGameModal({
  game,
  currentBalance,
  onClose,
  onConfirmUnlock,
}: UnlockGameModalProps) {
  if (!game) return null;

  const difficulty = DIFFICULTY_BADGE[game.defaultDifficulty];
  const hasEnoughCoins = currentBalance >= game.coinPrice;
  const remainingBalance = currentBalance - game.coinPrice;
  const missingCoins = Math.max(0, game.coinPrice - currentBalance);

  return (
    <Modal
      isOpen={Boolean(game)}
      onClose={onClose}
      title="Unlock Game Mode"
      subtitle="Permanent unlock for your account"
    >
      <div className="space-y-4">
        {/* Game Summary Card */}
        <div className="rounded-2xl bg-white border border-border-subtle p-4 shadow-soft space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-ink-primary">
                <Lock className="w-4 h-4" />
              </span>
              <h3 className="text-base font-black text-ink-primary truncate">{game.title}</h3>
            </div>
            <Badge variant={difficulty.variant} className="gap-1.5 text-[11px] shrink-0">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${difficulty.dotClass}`}
              />
              {difficulty.label}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm font-medium text-ink-secondary leading-relaxed">
            {game.description}
          </p>
        </div>

        {/* Coin Balance Breakdown */}
        <div className="rounded-2xl bg-white border border-border-subtle p-4 shadow-soft space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-ink-secondary">Unlock price</span>
            <span className="inline-flex items-center gap-1.5 font-extrabold text-ink-primary">
              <CircleDollarSign className="w-4 h-4 text-amber-500" />
              {game.coinPrice}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-ink-secondary">Your balance</span>
            <span className="inline-flex items-center gap-1.5 font-extrabold text-ink-primary">
              <CircleDollarSign className="w-4 h-4 text-amber-500" />
              {currentBalance}
            </span>
          </div>

          <div className="h-px bg-border-subtle" />

          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-ink-primary">Remaining after purchase</span>
            <span
              className={[
                'inline-flex items-center gap-1.5 font-black',
                hasEnoughCoins ? 'text-green-7' : 'text-status-error',
              ].join(' ')}
            >
              <CircleDollarSign className="w-4 h-4 text-amber-500" />
              {hasEnoughCoins ? remainingBalance : 0}
            </span>
          </div>
        </div>

        {/* Insufficient Coins Alert */}
        {!hasEnoughCoins && (
          <div className="flex items-start gap-2.5 rounded-2xl bg-status-error-soft border border-status-error/25 px-3.5 py-3 text-xs font-bold text-status-error">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Insufficient coins. You need <strong>{missingCoins} more</strong>{' '}
              {missingCoins === 1 ? 'coin' : 'coins'} to unlock {game.title}. Play free games or
              review flashcards to earn coins!
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2.5 pt-1">
          <Button variant="outline" size="lg" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!hasEnoughCoins}
            leftIcon={<Unlock className="w-4 h-4" />}
            onClick={() => onConfirmUnlock(game)}
          >
            Unlock Game
          </Button>
        </div>
      </div>
    </Modal>
  );
}
