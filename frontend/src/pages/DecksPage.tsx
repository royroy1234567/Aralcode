import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { DeckSortOption, StudyDeck } from '../types/study';
import { getDeckMetrics } from '../data/mockData';
import { Input } from '../components/common/Input';
import { DeckList } from '../components/dashboard/DeckList';

export interface DecksPageProps {
  decks: StudyDeck[];
  sortBy: DeckSortOption;
  onSortChange: (sort: DeckSortOption) => void;
  onSelectDeck: (deckId: string) => void;
}

export function DecksPage({
  decks,
  sortBy,
  onSortChange,
  onSelectDeck,
}: DecksPageProps) {
  const [query, setQuery] = useState('');

  const filteredAndSortedDecks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = normalized
      ? decks.filter(
          (deck) =>
            deck.title.toLowerCase().includes(normalized) ||
            deck.category.toLowerCase().includes(normalized),
        )
      : [...decks];

    filtered.sort((a, b) => {
      const mA = getDeckMetrics(a);
      const mB = getDeckMetrics(b);
      switch (sortBy) {
        case 'most-due':
          return mB.dueCards - mA.dueCards;
        case 'least-mastered':
          return mA.masteryPercent - mB.masteryPercent;
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'most-cards':
          return mB.totalCards - mA.totalCards;
      }
    });
    return filtered;
  }, [decks, query, sortBy]);

  const totalDue = useMemo(
    () => decks.reduce((sum, deck) => sum + getDeckMetrics(deck).dueCards, 0),
    [decks],
  );

  return (
    <div className="min-h-screen bg-green-1 pb-28">
      <main className="mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6 sm:pt-4 space-y-5 sm:space-y-6">
        <header>
          <p className="text-sm font-semibold text-ink-secondary">
            {decks.length} {decks.length === 1 ? 'deck' : 'decks'} · {totalDue} cards due
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-ink-primary tracking-tight leading-tight">
            Deck Library
          </h1>
        </header>

        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search decks or subjects..."
            aria-label="Search decks"
            className="pl-10"
          />
        </div>

        <DeckList
          decks={filteredAndSortedDecks}
          sortBy={sortBy}
          onSortChange={onSortChange}
          onSelectDeck={onSelectDeck}
        />
      </main>
    </div>
  );
}
