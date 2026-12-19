import { useState } from 'react';
import { Check, RotateCw, X } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { Button } from '../../common/Button';
import { GameShell } from './GameShell';

export interface FlashcardReviewGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

export function FlashcardReviewGame({
  deckId,
  deckTitle,
  cards,
  onComplete,
  onExit,
}: FlashcardReviewGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentCard = cards[index];

  const handleGrade = (wasCorrect: boolean) => {
    const nextCorrect = wasCorrect ? correct + 1 : correct;
    const nextIncorrect = wasCorrect ? incorrect : incorrect + 1;
    const nextScore = wasCorrect ? score + 20 : score;

    if (index + 1 >= cards.length) {
      const total = cards.length;
      onComplete({
        gameId: 'flashcard-review',
        deckId,
        deckTitle,
        score: nextScore,
        correctCount: nextCorrect,
        incorrectCount: nextIncorrect,
        totalCount: total,
        accuracy: total > 0 ? Math.round((nextCorrect / total) * 100) : 0,
        durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      });
      return;
    }

    setCorrect(nextCorrect);
    setIncorrect(nextIncorrect);
    setScore(nextScore);
    setIsFlipped(false);
    setIndex((prev) => prev + 1);
  };

  if (!currentCard) return null;

  return (
    <GameShell
      gameTitle="Flashcard Review"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={cards.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
    >
      <div className="space-y-5">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsFlipped((f) => !f);
            }
          }}
          className="min-h-[260px] flex flex-col items-center justify-center rounded-3xl bg-white p-7 text-center shadow-soft border border-border-subtle hover:border-green-5 cursor-pointer transition-all duration-150 select-none"
        >
          <span className="text-xs font-extrabold uppercase tracking-wider text-green-7 mb-3">
            {isFlipped ? 'Term' : 'Definition'}
          </span>
          <p className="text-2xl sm:text-3xl font-black text-ink-primary leading-snug">
            {isFlipped ? currentCard.question : currentCard.answer}
          </p>
          <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted">
            <RotateCw className="w-3.5 h-3.5" />
            {isFlipped ? 'Tap to see definition' : 'Tap card to reveal term'}
          </span>
        </div>

        {isFlipped ? (
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="lg"
              leftIcon={<X className="w-4 h-4" />}
              onClick={() => handleGrade(false)}
            >
              Missed It
            </Button>
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Check className="w-4 h-4 stroke-[2.75]" />}
              onClick={() => handleGrade(true)}
            >
              Got It!
            </Button>
          </div>
        ) : (
          <Button variant="primary" size="lg" fullWidth onClick={() => setIsFlipped(true)}>
            Reveal Term
          </Button>
        )}
      </div>
    </GameShell>
  );
}
