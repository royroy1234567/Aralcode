import { Check, Plus, Trash2 } from 'lucide-react';
import type { ManualCardDraft } from '../../types/study';
import { Button } from '../common/Button';
import { IconButton } from '../common/IconButton';
import { Input } from '../common/Input';

export interface ManualCardEntryProps {
  deckTitle: string;
  onDeckTitleChange: (title: string) => void;
  cards: ManualCardDraft[];
  onUpdateCard: (id: string, field: 'question' | 'answer', value: string) => void;
  onAddCard: () => void;
  onRemoveCard: (id: string) => void;
  onCreateDeck: () => void;
}

export function ManualCardEntry({
  deckTitle,
  onDeckTitleChange,
  cards,
  onUpdateCard,
  onAddCard,
  onRemoveCard,
  onCreateDeck,
}: ManualCardEntryProps) {
  const filledCardsCount = cards.filter(
    (c) => c.question.trim().length > 0 && c.answer.trim().length > 0,
  ).length;

  return (
    <div className="space-y-4">
      <Input
        placeholder="Deck title (e.g., Cell Division Basics)"
        value={deckTitle}
        onChange={(e) => onDeckTitleChange(e.target.value)}
        aria-label="Deck title"
      />

      <div className="flex items-center justify-between gap-2 pt-1">
        <p className="text-sm font-extrabold text-ink-primary">Cards ({cards.length})</p>
        <p
          className={
            cards.length >= 4
              ? 'text-xs font-bold text-green-7'
              : 'text-xs font-semibold text-ink-muted'
          }
        >
          {cards.length >= 4 ? 'Ready to play games!' : 'Add at least 4 to play games'}
        </p>
      </div>

      <div className="space-y-3">
        {cards.map((card, index) => (
          <div
            key={card.id}
            className="flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-soft border border-border-subtle"
          >
            <div className="mt-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-xs font-extrabold text-ink-secondary">
              {index + 1}
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              <Input
                value={card.question}
                onChange={(e) => onUpdateCard(card.id, 'question', e.target.value)}
                placeholder="Term"
                aria-label={`Card ${index + 1} term`}
              />
              <Input
                value={card.answer}
                onChange={(e) => onUpdateCard(card.id, 'answer', e.target.value)}
                placeholder="Definition"
                aria-label={`Card ${index + 1} definition`}
              />
            </div>

            <IconButton
              icon={<Trash2 className="w-4 h-4" />}
              label={`Remove card ${index + 1}`}
              variant="ghost"
              size="sm"
              disabled={cards.length <= 1}
              onClick={() => onRemoveCard(card.id)}
              className="mt-1"
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onAddCard}
        className="flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-border-subtle bg-white py-3.5 text-sm font-extrabold text-ink-primary hover:border-green-5 hover:text-green-7 hover:bg-green-1 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>Add card</span>
      </button>

      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={filledCardsCount === 0}
        onClick={onCreateDeck}
        leftIcon={<Check className="w-4 h-4 stroke-[2.75]" />}
      >
        Create Deck
      </Button>
    </div>
  );
}
