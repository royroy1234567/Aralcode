import { ChevronRight, Clock } from 'lucide-react';
import type { StudyDeck } from '../../types/study';
import { getDeckMetrics } from '../../data/mockData';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';
import { ProgressBar } from '../common/ProgressBar';

export interface RecentDecksSectionProps {
  decks: StudyDeck[];
  maxItems?: number;
  onSelectDeck: (deckId: string) => void;
  onViewAll: () => void;
}

export function RecentDecksSection({
  decks,
  maxItems = 2,
  onSelectDeck,
  onViewAll,
}: RecentDecksSectionProps) {
  const recentDecks = decks.slice(0, maxItems);

  return (
    <section aria-labelledby="recent-decks-heading">
      <div className="flex items-end justify-between gap-3 mb-3.5">
        <div>
          <h2
            id="recent-decks-heading"
            className="text-base sm:text-lg font-black text-ink-primary tracking-tight"
          >
            Recent Decks
          </h2>
          <p className="text-xs font-semibold text-ink-secondary">
            Pick up where you left off.
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-0.5 text-sm font-extrabold text-green-7 hover:text-green-8 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 rounded-lg px-1 py-0.5 shrink-0"
        >
          <span>View All</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {recentDecks.length === 0 ? (
        <Card padding="md" className="text-center">
          <p className="text-sm font-bold text-ink-primary">No recent decks yet</p>
          <p className="mt-1 text-xs text-ink-secondary">
            Tap the + button below to create your first study deck.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {recentDecks.map((deck) => {
            const { totalCards, masteryPercent } = getDeckMetrics(deck);

            return (
              <Card
                key={deck.id}
                interactive
                padding="sm"
                role="button"
                tabIndex={0}
                onClick={() => onSelectDeck(deck.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDeck(deck.id);
                  }
                }}
                className="flex flex-col justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Badge variant="category" category={deck.category} className="mb-1.5">
                      {deck.category}
                    </Badge>
                    <h3 className="text-sm sm:text-base font-extrabold text-ink-primary leading-snug truncate">
                      {deck.title}
                    </h3>
                  </div>

                  <span className="text-xs font-extrabold text-green-7 shrink-0 pt-0.5">
                    {masteryPercent}%
                  </span>
                </div>

                <div className="space-y-2">
                  <ProgressBar
                    value={masteryPercent}
                    max={100}
                    heightClass="h-2"
                    label={`${deck.title} mastery progress`}
                  />

                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-ink-secondary">
                    <span>{totalCards} cards</span>
                    {deck.lastStudied && (
                      <span className="inline-flex items-center gap-1 text-ink-muted truncate">
                        <Clock className="w-3 h-3 shrink-0" />
                        {deck.lastStudied}
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
