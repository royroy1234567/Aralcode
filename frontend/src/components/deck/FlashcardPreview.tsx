import { ChevronDown, ChevronUp, Pencil } from 'lucide-react';
import type { CardStatus, Flashcard } from '../../types/study';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export interface FlashcardPreviewProps {
  card: Flashcard;
  isExpanded: boolean;
  showStatusBadge?: boolean;
  onToggleExpand: () => void;
  onEdit: (card: Flashcard) => void;
}

const STATUS_LABELS: Record<CardStatus, string> = {
  due: 'Due',
  learning: 'Learning',
  mastered: 'Mastered',
};

export function FlashcardPreview({
  card,
  isExpanded,
  showStatusBadge = false,
  onToggleExpand,
  onEdit,
}: FlashcardPreviewProps) {
  return (
    <div className="rounded-2xl bg-white shadow-soft border border-border-subtle overflow-hidden transition-all duration-150">
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-3 px-4 py-4 sm:px-5 text-left hover:bg-surface-subtle/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-6"
      >
        <span className="text-base font-extrabold text-ink-primary truncate">{card.question}</span>

        <div className="flex items-center gap-2.5 shrink-0">
          {showStatusBadge && <Badge variant={card.status}>{STATUS_LABELS[card.status]}</Badge>}
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-ink-secondary" />
          ) : (
            <ChevronDown className="w-4 h-4 text-ink-secondary" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2 space-y-3 border-t border-border-subtle">
          <p className="text-sm font-semibold text-ink-secondary leading-relaxed">
            - {card.answer}
          </p>

          <div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Pencil className="w-3.5 h-3.5 text-ink-secondary" />}
              onClick={() => onEdit(card)}
            >
              Edit card
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
