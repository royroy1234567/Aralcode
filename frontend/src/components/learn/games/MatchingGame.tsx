import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { shuffleArray } from '../../../data/learnGames';
import { GameShell } from './GameShell';

export interface MatchingGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  pairCount: number;
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

export function MatchingGame({
  deckId,
  deckTitle,
  cards,
  pairCount,
  onComplete,
  onExit,
}: MatchingGameProps) {
  const [startedAt] = useState(() => Date.now());
  const sessionPairs = useMemo(() => cards.slice(0, Math.min(pairCount, cards.length)), [cards, pairCount]);
  const [shuffledTerms] = useState(() => shuffleArray(sessionPairs));
  const [shuffledAnswers] = useState(() => shuffleArray(sessionPairs));

  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'match' | 'miss' | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const evaluatePair = (termId: string, answerId: string) => {
    if (termId === answerId) {
      const nextMatched = [...matchedIds, termId];
      const nextScore = score + 30;
      setMatchedIds(nextMatched);
      setScore(nextScore);
      setFeedback('match');
      setSelectedTermId(null);
      setSelectedAnswerId(null);

      if (nextMatched.length >= sessionPairs.length) {
        const totalAttempts = nextMatched.length + mistakes;
        window.setTimeout(() => {
          onComplete({
            gameId: 'matching-game',
            deckId,
            deckTitle,
            score: nextScore,
            correctCount: nextMatched.length,
            incorrectCount: mistakes,
            totalCount: sessionPairs.length,
            accuracy:
              totalAttempts > 0 ? Math.round((nextMatched.length / totalAttempts) * 100) : 100,
            durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
          });
        }, 350);
      }
    } else {
      setMistakes((m) => m + 1);
      setFeedback('miss');
      window.setTimeout(() => {
        setSelectedTermId(null);
        setSelectedAnswerId(null);
        setFeedback(null);
      }, 450);
    }
  };

  const handleSelectTerm = (id: string) => {
    if (matchedIds.includes(id)) return;
    setFeedback(null);
    if (selectedAnswerId) {
      setSelectedTermId(id);
      evaluatePair(id, selectedAnswerId);
    } else {
      setSelectedTermId((prev) => (prev === id ? null : id));
    }
  };

  const handleSelectAnswer = (id: string) => {
    if (matchedIds.includes(id)) return;
    setFeedback(null);
    if (selectedTermId) {
      setSelectedAnswerId(id);
      evaluatePair(selectedTermId, id);
    } else {
      setSelectedAnswerId((prev) => (prev === id ? null : id));
    }
  };

  return (
    <GameShell
      gameTitle="Matching Game"
      deckTitle={deckTitle}
      currentStep={matchedIds.length}
      totalSteps={sessionPairs.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <span className="text-ink-muted">
          {mistakes} {mistakes === 1 ? 'miss' : 'misses'}
        </span>
      }
    >
      <div className="space-y-3">
        <p className="text-xs font-bold text-ink-secondary text-center">
          {feedback === 'miss'
            ? 'Not a match — try another pair!'
            : feedback === 'match'
              ? 'Great match!'
              : 'Tap a term on the left, then its matching answer on the right.'}
        </p>

        <div className="grid grid-cols-2 gap-3">
          {/* Left column: Terms */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted px-1">
              Terms
            </p>
            {shuffledTerms.map((card) => {
              const isMatched = matchedIds.includes(card.id);
              const isSelected = selectedTermId === card.id;
              return (
                <button
                  key={`term-${card.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectTerm(card.id)}
                  className={[
                    'w-full min-h-[64px] rounded-2xl border p-3 text-left text-xs sm:text-sm font-extrabold transition-all duration-150 flex items-center justify-between gap-2',
                    isMatched
                      ? 'bg-green-2/60 border-green-4 text-green-8 opacity-75'
                      : isSelected
                        ? 'bg-green-2 border-2 border-green-6 text-green-9 shadow-sm'
                        : 'bg-white border-border-subtle text-ink-primary hover:border-green-4',
                  ].join(' ')}
                >
                  <span className="leading-snug">{card.question}</span>
                  {isMatched && <Check className="w-4 h-4 text-green-7 shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Right column: Answers */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted px-1">
              Definitions
            </p>
            {shuffledAnswers.map((card) => {
              const isMatched = matchedIds.includes(card.id);
              const isSelected = selectedAnswerId === card.id;
              return (
                <button
                  key={`ans-${card.id}`}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectAnswer(card.id)}
                  className={[
                    'w-full min-h-[64px] rounded-2xl border p-3 text-left text-xs sm:text-sm font-bold transition-all duration-150 flex items-center justify-between gap-2',
                    isMatched
                      ? 'bg-green-2/60 border-green-4 text-green-8 opacity-75'
                      : isSelected
                        ? 'bg-green-2 border-2 border-green-6 text-green-9 shadow-sm'
                        : 'bg-white border-border-subtle text-ink-secondary hover:border-green-4 hover:text-ink-primary',
                  ].join(' ')}
                >
                  <span className="leading-snug">{card.answer}</span>
                  {isMatched && <Check className="w-4 h-4 text-green-7 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
