import { useState, type FormEvent } from 'react';
import { ArrowRight, Lightbulb, RotateCcw, Shuffle } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { shuffleArray } from '../../../data/learnGames';
import { buildScrambledTiles, type ScrambleTile } from '../../../data/puzzleUtils';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { Input } from '../../common/Input';
import { GameShell } from './GameShell';

export interface WordScrambleGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  hintsEnabled: boolean;
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface ScrambleQuestion {
  id: string;
  term: string;
  definition: string;
  targetCompact: string;
  tiles: ScrambleTile[];
}

export function WordScrambleGame({
  deckId,
  deckTitle,
  cards,
  hintsEnabled,
  onComplete,
  onExit,
}: WordScrambleGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [questions, setQuestions] = useState<ScrambleQuestion[]>(() =>
    cards
      .filter((c) => c.question.replace(/[^a-zA-Z0-9]/g, '').length >= 2)
      .map((card) => {
        const { targetCompact, tiles } = buildScrambledTiles(card.question);
        return {
          id: card.id,
          term: card.question,
          definition: card.answer,
          targetCompact,
          tiles,
        };
      }),
  );

  const [index, setIndex] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [usedTileIds, setUsedTileIds] = useState<string[]>([]);
  const [hintCount, setHintCount] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const current = questions[index];

  if (!current) {
    return (
      <GameShell
        gameTitle="Word Scramble"
        deckTitle={deckTitle}
        currentStep={0}
        totalSteps={1}
        score={0}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        onExit={onExit}
      >
        <Card padding="lg" className="rounded-3xl text-center space-y-3">
          <p className="text-base font-extrabold text-ink-primary">Not enough scrambleable terms</p>
          <p className="text-xs font-medium text-ink-secondary">
            Add cards with terms of at least 2 letters to play Word Scramble.
          </p>
          <Button variant="primary" size="md" onClick={onExit}>
            Return
          </Button>
        </Card>
      </GameShell>
    );
  }

  const handleTileTap = (tile: ScrambleTile) => {
    if (submitted || usedTileIds.includes(tile.id)) return;
    setUsedTileIds((prev) => [...prev, tile.id]);
    setTypedAnswer((prev) => prev + tile.char);
  };

  const handleClear = () => {
    if (submitted) return;
    setUsedTileIds([]);
    setTypedAnswer('');
  };

  const handleShuffle = () => {
    if (submitted) return;
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === index ? { ...q, tiles: shuffleArray(q.tiles) } : q)),
    );
  };

  const handleHint = () => {
    if (submitted) return;
    const cleanTyped = typedAnswer.toUpperCase().replace(/[^A-Z0-9]/g, '');
    let prefixLen = 0;
    while (
      prefixLen < cleanTyped.length &&
      prefixLen < current.targetCompact.length &&
      cleanTyped[prefixLen] === current.targetCompact[prefixLen]
    ) {
      prefixLen++;
    }
    const nextPrefix = current.targetCompact.slice(0, Math.min(current.targetCompact.length, prefixLen + 1));
    setTypedAnswer(nextPrefix);
    setUsedTileIds([]);
    setHintCount((h) => h + 1);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitted || !typedAnswer.trim()) return;

    const cleanInput = typedAnswer.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const matched = cleanInput === current.targetCompact;
    setSubmitted(true);
    setWasCorrect(matched);

    if (matched) {
      setCorrect((c) => c + 1);
      setScore((s) => s + Math.max(10, 25 - hintCount * 5));
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const total = questions.length;
      onComplete({
        gameId: 'word-scramble',
        deckId,
        deckTitle,
        score,
        correctCount: correct,
        incorrectCount: incorrect,
        totalCount: total,
        accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
        durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      });
      return;
    }

    setTypedAnswer('');
    setUsedTileIds([]);
    setHintCount(0);
    setSubmitted(false);
    setWasCorrect(false);
    setIndex((prev) => prev + 1);
  };

  return (
    <GameShell
      gameTitle="Word Scramble"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={questions.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
    >
      <div className="space-y-4">
        {/* Definition Clue */}
        <Card padding="lg" className="rounded-3xl text-center space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Definition Clue
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-ink-primary leading-snug">
            {current.definition}
          </h2>
          {current.term.includes(' ') && (
            <p className="text-xs font-semibold text-ink-muted">
              ({current.term.split(/\s+/).length} words · spaces optional)
            </p>
          )}
        </Card>

        {/* Scrambled Letter Tiles */}
        <Card padding="md" className="rounded-3xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Scrambled Letters
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Shuffle className="w-3.5 h-3.5" />}
                onClick={handleShuffle}
                disabled={submitted}
              >
                Shuffle
              </Button>
              {hintsEnabled && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Lightbulb className="w-3.5 h-3.5 text-green-7" />}
                  onClick={handleHint}
                  disabled={submitted}
                >
                  Hint
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 py-1">
            {current.tiles.map((tile) => {
              const isUsed = usedTileIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={submitted || isUsed}
                  onClick={() => handleTileTap(tile)}
                  className={[
                    'h-11 min-w-[40px] px-2.5 rounded-xl font-black text-base transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                    isUsed
                      ? 'bg-surface-subtle text-disabled border border-border-subtle scale-95'
                      : 'bg-green-1 text-ink-primary border-2 border-green-4 hover:bg-green-2 hover:border-green-6 active:scale-95 shadow-soft',
                  ].join(' ')}
                >
                  {tile.char}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Input & Submit */}
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center gap-2">
              <Input
                value={typedAnswer}
                onChange={(e) => {
                  setTypedAnswer(e.target.value.toUpperCase());
                  setUsedTileIds([]);
                }}
                placeholder="Tap tiles or type the term..."
                aria-label="Unscrambled term"
                className="uppercase tracking-wider font-extrabold"
              />
              {typedAnswer && (
                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                  onClick={handleClear}
                >
                  Clear
                </Button>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth disabled={!typedAnswer.trim()}>
              Check Answer
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <div
              className={[
                'rounded-2xl p-4 border text-sm font-bold',
                wasCorrect
                  ? 'bg-green-2/70 border-green-5 text-green-9'
                  : 'bg-surface-subtle border-border-subtle text-ink-primary',
              ].join(' ')}
            >
              <p className="font-extrabold">
                {wasCorrect ? 'Unscrambled perfectly!' : 'Not quite right.'}
              </p>
              <p className="mt-1 text-xs font-semibold text-ink-secondary">
                Term: <span className="text-ink-primary font-extrabold">{current.term}</span>
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={handleNext}
            >
              {index + 1 >= questions.length ? 'See Results' : 'Next Scramble'}
            </Button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
