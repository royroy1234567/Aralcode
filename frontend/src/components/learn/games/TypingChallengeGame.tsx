import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, Timer } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { isAnswerMatch } from '../../../data/learnGames';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { Input } from '../../common/Input';
import { GameShell } from './GameShell';

export interface TypingChallengeGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  timeLimitSeconds: number;
  spellingTolerance: 'strict' | 'lenient';
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

export function TypingChallengeGame({
  deckId,
  deckTitle,
  cards,
  timeLimitSeconds,
  spellingTolerance,
  onComplete,
  onExit,
}: TypingChallengeGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState('');
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentCard = cards[index];

  useEffect(() => {
    if (isPaused || submitted || !currentCard) return;

    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setTimedOut(true);
          setSubmitted(true);
          setWasCorrect(false);
          setIncorrect((i) => i + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isPaused, submitted, currentCard]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitted || !currentCard || !value.trim()) return;

    const matched = isAnswerMatch(value, currentCard.question, spellingTolerance);
    setSubmitted(true);
    setWasCorrect(matched);

    if (matched) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 30 + timeLeft);
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= cards.length) {
      const total = cards.length;
      onComplete({
        gameId: 'typing-challenge',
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

    setValue('');
    setSubmitted(false);
    setWasCorrect(false);
    setTimedOut(false);
    setTimeLeft(timeLimitSeconds);
    setIndex((prev) => prev + 1);
  };

  if (!currentCard) return null;

  return (
    <GameShell
      gameTitle="Typing Challenge"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={cards.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <span className="inline-flex items-center gap-1 font-extrabold text-green-7">
          <Timer className="w-3.5 h-3.5" />
          {timeLeft}s
        </span>
      }
    >
      <div className="space-y-5">
        <Card padding="lg" className="rounded-3xl text-center space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Type the matching term ({spellingTolerance})
          </span>
          <h2 className="text-2xl font-black text-ink-primary">{currentCard.answer}</h2>
        </Card>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Type the matching term..."
              aria-label="Typed term"
              autoFocus
            />
            <Button type="submit" variant="primary" size="lg" fullWidth disabled={!value.trim()}>
              Submit Answer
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
                {wasCorrect
                  ? 'Fast and accurate!'
                  : timedOut
                    ? 'Time ran out!'
                    : 'Not an exact match.'}
              </p>
              <p className="mt-1 text-xs font-semibold text-ink-secondary">
                Correct term: <span className="text-ink-primary">{currentCard.question}</span>
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={handleNext}
            >
              {index + 1 >= cards.length ? 'See Results' : 'Next Challenge'}
            </Button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
