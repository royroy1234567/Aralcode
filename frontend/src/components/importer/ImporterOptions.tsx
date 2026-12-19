import type { CardCountOption } from '../../types/study';
import { Toggle } from '../common/Toggle';

export interface ImporterOptionsProps {
  cardCount: CardCountOption;
  onCardCountChange: (count: CardCountOption) => void;
  optimizeShortAnswers: boolean;
  onOptimizeChange: (checked: boolean) => void;
}

const CARD_COUNTS: CardCountOption[] = [10, 20, 30];

export function ImporterOptions({
  cardCount,
  onCardCountChange,
  optimizeShortAnswers,
  onOptimizeChange,
}: ImporterOptionsProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-extrabold text-ink-primary mb-2.5">Number of cards</p>
        <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="Number of cards">
          {CARD_COUNTS.map((count) => {
            const isSelected = cardCount === count;
            return (
              <button
                key={count}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onCardCountChange(count)}
                className={[
                  'rounded-2xl py-3 text-base font-extrabold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                  isSelected
                    ? 'bg-green-2/70 text-green-7 border-2 border-green-6 shadow-sm'
                    : 'bg-white text-ink-primary border border-border-subtle hover:bg-surface-subtle',
                ].join(' ')}
              >
                {count}
              </button>
            );
          })}
        </div>
      </div>

      <Toggle
        checked={optimizeShortAnswers}
        onChange={onOptimizeChange}
        label="Optimize for short answers"
        description="Keeps answers to 1-4 words so Hangman and Lane Runner work well"
      />
    </div>
  );
}
