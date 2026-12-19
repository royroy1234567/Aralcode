import { ChevronDown } from 'lucide-react';
import type { DeckSortOption, StudyDeck } from '../../types/study';
import { DeckCard } from './DeckCard';

export interface DeckListProps {
  decks: StudyDeck[];
  sortBy: DeckSortOption;
  onSortChange: (sort: DeckSortOption) => void;
  onSelectDeck: (deckId: string) => void;
}

const SORT_LABELS: Record<DeckSortOption, string> = {
  'most-due': 'Most due',
  'least-mastered': 'Least mastered',
  alphabetical: 'A – Z',
  'most-cards': 'Most cards',
};

export function DeckList({ decks, sortBy, onSortChange, onSelectDeck }: DeckListProps) {
  return (
    <section aria-labelledby="your-decks-heading">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 id="your-decks-heading" className="text-lg sm:text-xl font-black text-ink-primary">
          Your decks
        </h2>

        <div className="relative inline-flex items-center">
          <label htmlFor="deck-sort-select" className="sr-only">
            Sort decks
          </label>
          <select
            id="deck-sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as DeckSortOption)}
            className="appearance-none bg-transparent pr-6 pl-2 py-1 text-sm font-extrabold text-green-7 hover:text-green-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 rounded-lg cursor-pointer"
          >
            {(Object.keys(SORT_LABELS) as DeckSortOption[]).map((option) => (
              <option key={option} value={option} className="bg-white text-ink-primary">
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-green-7 pointer-events-none absolute right-1" />
        </div>
      </div>

      {decks.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center shadow-soft border border-border-subtle">
          <p className="text-base font-bold text-ink-primary">No decks yet</p>
          <p className="mt-1 text-sm text-ink-secondary">
            Tap &ldquo;+ New Deck&rdquo; to create your first study set.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {decks.map((deck) => (
            <DeckCard key={deck.id} deck={deck} onSelect={onSelectDeck} />
          ))}
        </div>
      )}
    </section>
  );
}
