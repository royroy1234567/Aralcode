import type { StudyDeck } from '../../types/study';
import { getDeckMetrics } from '../../data/mockData';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';
import { CircularProgress } from '../common/CircularProgress';

export interface DeckCardProps {
  deck: StudyDeck;
  onSelect: (deckId: string) => void;
}

export function DeckCard({ deck, onSelect }: DeckCardProps) {
  const { totalCards, dueCards, masteryPercent } = getDeckMetrics(deck);

  return (
    <Card
      interactive
      padding="md"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(deck.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(deck.id);
        }
      }}
      className="flex flex-col justify-between min-h-[168px] focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
    >
      <div>
        <Badge variant="category" category={deck.category} className="mb-3">
          {deck.category}
        </Badge>
        <h3 className="text-base sm:text-lg font-extrabold text-ink-primary leading-snug line-clamp-2">
          {deck.title}
        </h3>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <CircularProgress
          percentage={masteryPercent}
          size={52}
          strokeWidth={5.5}
          category={deck.category}
        />
        <div className="text-right leading-tight">
          <p className="text-xs sm:text-sm font-semibold text-ink-secondary">{totalCards} cards</p>
          <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-green-7">
            {dueCards} due
          </p>
        </div>
      </div>
    </Card>
  );
}
