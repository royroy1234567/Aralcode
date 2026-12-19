import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Timer, XCircle } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { buildChoiceOptions } from '../../../data/learnGames';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { GameShell } from './GameShell';

export interface TimedQuizGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  allDeckCards: Flashcard[];
  timeLimitSeconds: number;
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

export function TimedQuizGame({
  deckId,
  deckTitle,
  cards,
  allDeckCards,
  timeLimitSeconds,
  onComplete,
  onExit,
}: TimedQuizGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [index, setIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const optionsPerQuestion = useMemo(
    () => cards.map((card) => buildChoiceOptions(card, allDeckCards, 4)),
    [cards, allDeckCards],
  );

  const currentCard = cards[index];
  const options = optionsPerQuestion[index] ?? [];
  const isAnswered = selectedOption !== null || timedOut;

  useEffect(() => {
    if (isPaused || isAnswered || !currentCard) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setTimedOut(true);
          setIncorrect((i) => i + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPaused, isAnswered, currentCard]);

  const handleSelectOption = (option: string) => {
    if (isAnswered || !currentCard) return;
    setSelectedOption(option);
    if (option === currentCard.answer.trim()) {
      const speedBonus = timeLeft * 2;
      setCorrect((c) => c + 1);
      setScore((s) => s + 25 + speedBonus);
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= cards.length) {
      const total = cards.length;
      onComplete({
        gameId: 'timed-quiz',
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

    setSelectedOption(null);
    setTimedOut(false);
    setTimeLeft(timeLimitSeconds);
    setIndex((prev) => prev + 1);
  };

  if (!currentCard) return null;

  return (
    <GameShell
      gameTitle="Timed Quiz"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={cards.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <span
          className={[
            'inline-flex items-center gap-1 font-extrabold',
            timeLeft <= 4 ? 'text-ink-primary' : 'text-green-7',
          ].join(' ')}
        >
          <Timer className="w-3.5 h-3.5" />
          {timeLeft}s
        </span>
      }
    >
      <div className="space-y-5">
        <Card padding="lg" className="rounded-3xl text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            {timedOut ? 'Time is up!' : 'Answer before the timer runs out'}
          </span>
          <h2 className="mt-2 text-2xl font-black text-ink-primary">{currentCard.question}</h2>
        </Card>

        <div className="space-y-2.5">
          {options.map((option) => {
            const isCorrectOption = option === currentCard.answer.trim();
            const isSelected = selectedOption === option;

            let styleClass =
              'bg-white border-border-subtle text-ink-primary hover:border-green-5 hover:bg-green-1/60';
            if (isAnswered) {
              if (isCorrectOption) {
                styleClass = 'bg-green-2 border-2 border-green-6 text-green-9';
              } else if (isSelected) {
                styleClass = 'bg-surface-subtle border-2 border-ink-primary text-ink-primary';
              } else {
                styleClass = 'bg-white border-border-subtle text-ink-muted opacity-65';
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(option)}
                className={[
                  'w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-left text-sm sm:text-base font-bold transition-all duration-150',
                  styleClass,
                ].join(' ')}
              >
                <span>{option}</span>
                {isAnswered && isCorrectOption && (
                  <CheckCircle2 className="w-5 h-5 text-green-7 shrink-0" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-ink-primary shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={handleNext}
          >
            {index + 1 >= cards.length ? 'See Results' : 'Next Question'}
          </Button>
        )}
      </div>
    </GameShell>
  );
}
