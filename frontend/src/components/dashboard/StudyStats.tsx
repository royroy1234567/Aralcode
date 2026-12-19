import { CircleDollarSign, Flame } from 'lucide-react';

export interface StudyStatsProps {
  streakDays: number;
  points: number;
}

export function StudyStats({ streakDays, points }: StudyStatsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-soft border border-border-subtle">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-2">
          <Flame className="w-4 h-4 fill-orange-400 text-orange-500" />
        </span>
        <span className="text-sm font-extrabold text-ink-primary">{streakDays}</span>
        <span className="text-sm font-semibold text-ink-secondary">day streak</span>
      </div>

      <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-soft border border-border-subtle">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-2">
          <CircleDollarSign className="w-4 h-4 text-amber-500" />
        </span>
        <span className="text-sm font-extrabold text-ink-primary">{points}</span>
      </div>
    </div>
  );
}
