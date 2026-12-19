import { Play } from 'lucide-react';

export interface DailyGoalCardProps {
  completed: number;
  target: number;
  deckTitle: string;
  deckMastery: number;
  onContinue: () => void;
}

export function DailyGoalCard({
  completed,
  target,
  deckTitle,
  deckMastery,
  onContinue,
}: DailyGoalCardProps) {
  const safeTarget = target <= 0 ? 1 : target;
  const percentage = Math.min(100, Math.round((completed / safeTarget) * 100));

  return (
    <div className="rounded-3xl bg-green-8 p-5 sm:p-6 text-white shadow-elevated">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-green-4">
          Today&apos;s Goal
        </span>
        <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-extrabold text-arcade-gold">
          {percentage}%
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2 mb-3">
        <p className="text-xl sm:text-2xl font-black text-white tracking-tight">
          {completed}{' '}
          <span className="text-sm sm:text-base font-bold text-green-2/85">/ {target} cards</span>
        </p>
        <span className="text-xs font-semibold text-green-2/85 truncate">
          Last studied: {deckTitle} ({deckMastery}%)
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Daily study goal progress"
        aria-valuenow={completed}
        aria-valuemin={0}
        aria-valuemax={safeTarget}
        className="w-full h-3 rounded-full bg-green-6/80 overflow-hidden mb-5"
      >
        <div
          className="h-full rounded-full bg-arcade-gold transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-arcade-gold hover:bg-arcade-gold-hover active:scale-[0.99] px-6 py-3.5 text-sm sm:text-base font-extrabold text-green-9 shadow-sm transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-arcade-gold focus-visible:ring-offset-2 focus-visible:ring-offset-green-8"
      >
        <span className="truncate">Continue: {deckTitle}</span>
        <Play className="w-4 h-4 fill-current shrink-0" />
      </button>
    </div>
  );
}
