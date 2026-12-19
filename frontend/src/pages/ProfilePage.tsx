import { Award, BookOpen, CheckCircle2, CircleDollarSign, Settings, Unlock, User } from 'lucide-react';
import type { StudyDeck, StudyStatsData } from '../types/study';
import type { CoinTransaction, LearnGameId } from '../types/learn';
import { LEARN_GAMES } from '../data/learnGames';
import { getDeckMetrics } from '../data/mockData';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { IconButton } from '../components/common/IconButton';
import { ProgressBar } from '../components/common/ProgressBar';
import { StudyStats } from '../components/dashboard/StudyStats';

export interface ProfilePageProps {
  stats: StudyStatsData;
  decks: StudyDeck[];
  unlockedGameIds: LearnGameId[];
  transactions: CoinTransaction[];
  avatarDataUrl?: string | null;
  onOpenSettings: () => void;
}

export function ProfilePage({
  stats,
  decks,
  unlockedGameIds,
  transactions,
  avatarDataUrl = null,
  onOpenSettings,
}: ProfilePageProps) {
  const totalCards = decks.reduce((sum, deck) => sum + getDeckMetrics(deck).totalCards, 0);
  const totalDue = decks.reduce((sum, deck) => sum + getDeckMetrics(deck).dueCards, 0);
  const averageMastery =
    decks.length > 0
      ? Math.round(
          decks.reduce((sum, deck) => sum + getDeckMetrics(deck).masteryPercent, 0) / decks.length,
        )
      : 0;

  return (
    <div className="min-h-screen bg-green-1 pb-28">
      <main className="mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6 sm:pt-4 space-y-5 sm:space-y-6">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-green-6 text-white shadow-soft overflow-hidden">
              {avatarDataUrl ? (
                <img
                  src={avatarDataUrl}
                  alt={stats.userName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="w-8 h-8" />
              )}
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-black text-ink-primary tracking-tight truncate">
                {stats.userName}
              </h1>
              <p className="text-sm font-semibold text-ink-secondary">
                Daily learner · Active study streak
              </p>
            </div>
          </div>

          <IconButton
            icon={<Settings className="w-5 h-5" />}
            label="Open settings"
            variant="outline"
            size="lg"
            onClick={onOpenSettings}
          />
        </header>

        <StudyStats streakDays={stats.streakDays} points={stats.points} />

        <Card padding="lg" title="Daily Goal Progress">
          <div className="flex items-center justify-between text-sm font-bold text-ink-secondary mb-2.5">
            <span>Cards reviewed today</span>
            <span className="text-ink-primary font-extrabold">
              {stats.dailyGoalCompleted} / {stats.dailyGoalTarget}
            </span>
          </div>
          <ProgressBar
            value={stats.dailyGoalCompleted}
            max={stats.dailyGoalTarget}
            heightClass="h-3"
            label="Daily study goal progress"
          />
        </Card>

        <div className="grid grid-cols-3 gap-3">
          <Card padding="md" className="text-center">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-surface-subtle text-ink-primary">
              <BookOpen className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-ink-primary">{totalCards}</p>
            <p className="text-xs font-semibold text-ink-secondary">Total cards</p>
          </Card>

          <Card padding="md" className="text-center">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-green-2 text-green-7">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-ink-primary">{averageMastery}%</p>
            <p className="text-xs font-semibold text-ink-secondary">Avg mastery</p>
          </Card>

          <Card padding="md" className="text-center">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-surface-subtle text-ink-primary">
              <Award className="w-4 h-4" />
            </div>
            <p className="text-xl font-black text-ink-primary">{totalDue}</p>
            <p className="text-xs font-semibold text-ink-secondary">Due now</p>
          </Card>
        </div>

        <Card padding="lg" title="Study Preferences">
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-ink-secondary">Daily target</span>
              <Badge variant="neutral">{stats.dailyGoalTarget} cards / day</Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-ink-secondary">Decks created</span>
              <Badge variant="mastered">{decks.length} active</Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-ink-secondary">Games unlocked</span>
              <Badge variant="due">
                {unlockedGameIds.length} / {LEARN_GAMES.length}
              </Badge>
            </div>
          </div>
        </Card>

        {/* Coin & Purchase History */}
        <Card padding="lg" title="Coin History">
          {transactions.length === 0 ? (
            <p className="text-xs font-semibold text-ink-secondary">
              Complete games or unlock new modes to see your coin history here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {transactions.slice(0, 10).map((tx) => {
                const isSpend = tx.amount < 0;
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-surface-subtle/70 border border-border-subtle px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={[
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                          isSpend
                            ? 'bg-white text-ink-primary border border-border-subtle'
                            : 'bg-green-2 text-green-7',
                        ].join(' ')}
                      >
                        {isSpend ? (
                          <Unlock className="w-4 h-4" />
                        ) : (
                          <CircleDollarSign className="w-4 h-4 text-amber-500" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-ink-primary truncate">
                          {tx.title}
                        </p>
                        <p className="text-xs font-semibold text-ink-secondary truncate">
                          {tx.subtitle}
                        </p>
                      </div>
                    </div>

                    <span
                      className={[
                        'text-sm font-black shrink-0',
                        isSpend ? 'text-ink-primary' : 'text-green-7',
                      ].join(' ')}
                    >
                      {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
