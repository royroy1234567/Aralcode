import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Flashcard } from '../../types/study';
import { IconButton } from '../common/IconButton';
import { FlashcardPreview } from './FlashcardPreview';

export interface FlashcardListProps {
  cards: Flashcard[];
  totalCountLabel: number;
  showStatusBadges?: boolean;
  onEditCard: (card: Flashcard) => void;
  onAddCard?: () => void;
}

export function FlashcardList({
  cards,
  totalCountLabel,
  showStatusBadges = false,
  onEditCard,
  onAddCard,
}: FlashcardListProps) {
  const [selectedExpandedId, setSelectedExpandedId] = useState<string | null | undefined>(
    undefined,
  );

  const expandedId =
    selectedExpandedId === null
      ? null
      : selectedExpandedId && cards.some((c) => c.id === selectedExpandedId)
        ? selectedExpandedId
        : (cards[0]?.id ?? null);

  return (
    <section aria-labelledby="card-preview-heading">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2 id="card-preview-heading" className="text-base sm:text-lg font-black text-ink-primary">
            Card preview
          </h2>
          <span className="text-xs sm:text-sm font-semibold text-ink-secondary">
            ({totalCountLabel} {totalCountLabel === 1 ? 'card' : 'cards'})
          </span>
        </div>

        {onAddCard && (
          <IconButton
            icon={<Plus className="w-4 h-4 stroke-[2.75]" />}
            label="Add new card"
            variant="primary"
            size="sm"
            onClick={onAddCard}
          />
        )}
      </div>

      {cards.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-center shadow-soft border border-border-subtle">
          <p className="text-sm font-extrabold text-ink-primary">All caught up!</p>
          <p className="mt-1 text-xs font-medium text-ink-secondary">
            No cards currently need review in this deck.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {cards.map((card) => (
            <FlashcardPreview
              key={card.id}
              card={card}
              isExpanded={expandedId === card.id}
              showStatusBadge={showStatusBadges}
              onToggleExpand={() =>
                setSelectedExpandedId(expandedId === card.id ? null : card.id)
              }
              onEdit={onEditCard}
            />
          ))}
        </div>
      )}
    </section>
  );
}
