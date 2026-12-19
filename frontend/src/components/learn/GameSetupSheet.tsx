import { useMemo, useState } from 'react';
import { Check, Clock, Play, Search } from 'lucide-react';
import type { StudyDeck } from '../../types/study';
import type {
  GameConfig,
  GameDifficulty,
  LearnGameMeta,
  QuestionCountOption,
} from '../../types/learn';
import { getDeckMetrics } from '../../data/mockData';
import { Badge } from '../common/Badge';
import { BottomSheet } from '../common/BottomSheet';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Toggle } from '../common/Toggle';

export interface GameSetupSheetProps {
  game: LearnGameMeta | null;
  decks: StudyDeck[];
  /** When provided, locks gameplay to this deck and hides deck picker */
  lockedDeck?: StudyDeck | null;
  config: GameConfig | null;
  onUpdateConfig: (patch: Partial<GameConfig>) => void;
  onClose: () => void;
  onStartGame: () => void;
}

const DIFFICULTY_OPTIONS: Array<{ id: GameDifficulty; label: string; hint: string }> = [
  { id: 'easy', label: 'Easy', hint: 'Forgiving pace' },
  { id: 'medium', label: 'Medium', hint: 'Balanced' },
  { id: 'hard', label: 'Hard', hint: 'Strict challenge' },
];

const QUESTION_COUNTS: Array<{ value: QuestionCountOption; label: string }> = [
  { value: 5, label: '5' },
  { value: 10, label: '10' },
  { value: 15, label: '15' },
  { value: 20, label: '20' },
  { value: 'all', label: 'All' },
];

const PAIR_COUNTS: Array<4 | 6 | 8> = [4, 6, 8];
const QUIZ_TIMES: Array<10 | 15 | 20 | 30> = [10, 15, 20, 30];
const TYPING_TIMES: Array<15 | 20 | 30> = [15, 20, 30];

export function GameSetupSheet({
  game,
  decks,
  lockedDeck = null,
  config,
  onUpdateConfig,
  onClose,
  onStartGame,
}: GameSetupSheetProps) {
  const [deckSearch, setDeckSearch] = useState('');

  const filteredDecks = useMemo(() => {
    const q = deckSearch.trim().toLowerCase();
    if (!q) return decks;
    return decks.filter(
      (d) => d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q),
    );
  }, [decks, deckSearch]);

  const isPairBasedGame =
    game?.id === 'matching-game' || game?.id === 'memory-match';

  return (
    <BottomSheet isOpen={Boolean(game && config)} onClose={onClose} title={game?.title ?? ''}>
      {game && config && (
        <div className="space-y-5">
          <p className="text-sm font-medium text-ink-secondary">{game.description}</p>

          {/* Step 1: Select Deck (or show locked deck summary when launched from Deck Details) */}
          {lockedDeck ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-white border border-border-subtle px-4 py-3 shadow-soft">
              <div className="min-w-0">
                <Badge variant="category" category={lockedDeck.category} className="mb-1">
                  {lockedDeck.category}
                </Badge>
                <p className="text-sm font-extrabold text-ink-primary truncate">
                  {lockedDeck.title}
                </p>
              </div>
              <span className="text-xs font-bold text-green-7 shrink-0">
                {getDeckMetrics(lockedDeck).totalCards} cards
              </span>
            </div>
          ) : (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-ink-primary">1. Choose a Deck</h3>
                <span className="text-xs font-semibold text-ink-muted">
                  {decks.length} available
                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-ink-muted pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  value={deckSearch}
                  onChange={(e) => setDeckSearch(e.target.value)}
                  placeholder="Search your decks..."
                  aria-label="Search decks"
                  className="pl-10"
                />
              </div>

              <div className="max-h-52 overflow-y-auto space-y-2 pr-0.5">
                {filteredDecks.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-border-subtle p-4 text-center text-xs font-semibold text-ink-secondary">
                    No matching decks found.
                  </div>
                ) : (
                  filteredDecks.map((deck) => {
                    const isSelected = config.deckId === deck.id;
                    const { totalCards, masteryPercent } = getDeckMetrics(deck);

                    return (
                      <button
                        key={deck.id}
                        type="button"
                        onClick={() => onUpdateConfig({ deckId: deck.id })}
                        aria-pressed={isSelected}
                        className={[
                          'w-full flex items-center justify-between gap-3 rounded-2xl p-3.5 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                          isSelected
                            ? 'bg-green-2/55 border-2 border-green-6 shadow-sm'
                            : 'bg-white border border-border-subtle hover:bg-surface-subtle/60',
                        ].join(' ')}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="category" category={deck.category}>
                              {deck.category}
                            </Badge>
                            {deck.lastStudied && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted truncate">
                                <Clock className="w-3 h-3 shrink-0" />
                                {deck.lastStudied}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-extrabold text-ink-primary truncate">
                            {deck.title}
                          </p>
                          <p className="text-xs font-semibold text-ink-secondary mt-0.5">
                            {totalCards} cards · {masteryPercent}% mastered
                          </p>
                        </div>

                        <div
                          className={[
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                            isSelected
                              ? 'bg-green-6 border-green-6 text-white'
                              : 'bg-white border-border-subtle text-transparent',
                          ].join(' ')}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>
          )}

          {/* Step 2: Difficulty */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-extrabold text-ink-primary">
              {lockedDeck ? 'Difficulty Level' : '2. Difficulty Level'}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const isSelected = config.difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateConfig({ difficulty: opt.id })}
                    className={[
                      'rounded-2xl p-2.5 text-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                      isSelected
                        ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                        : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                    ].join(' ')}
                  >
                    <p className="text-xs sm:text-sm font-extrabold">{opt.label}</p>
                    <p className="text-[10px] font-semibold text-ink-secondary mt-0.5">
                      {opt.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Question / Pair Count */}
          {isPairBasedGame ? (
            <section className="space-y-2.5">
              <h3 className="text-sm font-extrabold text-ink-primary">Number of Pairs</h3>
              <div className="grid grid-cols-3 gap-2">
                {PAIR_COUNTS.map((pairs) => {
                  const isSelected = config.pairCount === pairs;
                  return (
                    <button
                      key={pairs}
                      type="button"
                      onClick={() => onUpdateConfig({ pairCount: pairs })}
                      className={[
                        'rounded-2xl py-2.5 text-sm font-extrabold transition-all',
                        isSelected
                          ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                          : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                      ].join(' ')}
                    >
                      {pairs} pairs
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <section className="space-y-2.5">
              <h3 className="text-sm font-extrabold text-ink-primary">Number of Questions</h3>
              <div className="grid grid-cols-5 gap-1.5">
                {QUESTION_COUNTS.map((opt) => {
                  const isSelected = config.questionCount === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => onUpdateConfig({ questionCount: opt.value })}
                      className={[
                        'rounded-xl py-2.5 text-xs sm:text-sm font-extrabold transition-all',
                        isSelected
                          ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                          : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                      ].join(' ')}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Game-Specific Settings */}
          {game.id === 'flashcard-review' && (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-extrabold text-ink-primary mb-2">Review Mode</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'all', label: 'All Cards' },
                      { id: 'due', label: 'Needs Review Only' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onUpdateConfig({ reviewMode: mode.id })}
                      className={[
                        'rounded-xl py-2.5 text-xs font-extrabold transition-all',
                        config.reviewMode === mode.id
                          ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                          : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                      ].join(' ')}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>
              <Toggle
                checked={config.shuffle}
                onChange={(shuffle) => onUpdateConfig({ shuffle })}
                label="Shuffle card order"
                description="Randomize cards for stronger recall"
              />
            </div>
          )}

          {game.id === 'multiple-choice' && (
            <div>
              <p className="text-sm font-extrabold text-ink-primary mb-2">Number of Choices</p>
              <div className="grid grid-cols-2 gap-2">
                {([3, 4] as const).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onUpdateConfig({ choiceCount: count })}
                    className={[
                      'rounded-xl py-2.5 text-sm font-extrabold transition-all',
                      config.choiceCount === count
                        ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                        : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                    ].join(' ')}
                  >
                    {count} choices
                  </button>
                ))}
              </div>
            </div>
          )}

          {game.id === 'true-or-false' && (
            <Toggle
              checked={config.shuffle}
              onChange={(shuffle) => onUpdateConfig({ shuffle })}
              label="Shuffle statements"
              description="Mix cards in a random sequence"
            />
          )}

          {game.id === 'fill-in-the-blank' && (
            <Toggle
              checked={config.hintsEnabled}
              onChange={(hintsEnabled) => onUpdateConfig({ hintsEnabled })}
              label="Allow hints"
              description="Reveal the first letter and word length when stuck"
            />
          )}

          {game.id === 'word-scramble' && (
            <Toggle
              checked={config.hintsEnabled}
              onChange={(hintsEnabled) => onUpdateConfig({ hintsEnabled })}
              label="Allow letter hints"
              description="Reveal the next correct letter if you get stuck"
            />
          )}

          {game.id === 'typing-challenge' && (
            <div className="space-y-3">
              <div>
                <p className="text-sm font-extrabold text-ink-primary mb-2">Time Limit per Card</p>
                <div className="grid grid-cols-3 gap-2">
                  {TYPING_TIMES.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onUpdateConfig({ timeLimitSeconds: sec })}
                      className={[
                        'rounded-xl py-2.5 text-sm font-extrabold transition-all',
                        config.timeLimitSeconds === sec
                          ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                          : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                      ].join(' ')}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-extrabold text-ink-primary mb-2">Spelling Tolerance</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'lenient', label: 'Lenient (minor typo ok)' },
                      { id: 'strict', label: 'Strict (exact match)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateConfig({ spellingTolerance: opt.id })}
                      className={[
                        'rounded-xl py-2.5 px-2 text-xs font-extrabold transition-all',
                        config.spellingTolerance === opt.id
                          ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                          : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                      ].join(' ')}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {game.id === 'timed-quiz' && (
            <div>
              <p className="text-sm font-extrabold text-ink-primary mb-2">Time per Question</p>
              <div className="grid grid-cols-4 gap-2">
                {QUIZ_TIMES.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateConfig({ timeLimitSeconds: sec })}
                    className={[
                      'rounded-xl py-2.5 text-sm font-extrabold transition-all',
                      config.timeLimitSeconds === sec
                        ? 'bg-green-2/70 border-2 border-green-6 text-green-8'
                        : 'bg-white border border-border-subtle text-ink-primary hover:bg-surface-subtle',
                    ].join(' ')}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Start Game CTA */}
          <div className="pt-2">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!config.deckId}
              onClick={onStartGame}
              rightIcon={<Play className="w-4 h-4 fill-current" />}
            >
              Start Game
            </Button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
