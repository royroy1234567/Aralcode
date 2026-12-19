import { useMemo, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { GameShell } from './GameShell';

export interface TrueOrFalseGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  allDeckCards: Flashcard[];
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface StatementItem {
  term: string;
  shownAnswer: string;
  actualAnswer: string;
  isTrue: boolean;
}

export function TrueOrFalseGame({
  deckId,
  deckTitle,
  cards,
  allDeckCards,
  onComplete,
  onExit,
}: TrueOrFalseGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const statements = useMemo<StatementItem[]>(() => {
    return cards.map((card, i) => {
      const makeTrue = i % 2 === 0;
      if (makeTrue) {
        return {
          term: card.question,
          shownAnswer: card.answer,
          actualAnswer: card.answer,
          isTrue: true,
        };
      }
      const alt =
        card.wrongAnswers[0] ??
        allDeckCards.find((c) => c.id !== card.id)?.answer ??
        'Unrelated concept';
      return {
        term: card.question,
        shownAnswer: alt,
        actualAnswer: card.answer,
        isTrue: false,
      };
    });
  }, [cards, allDeckCards]);

  const current = statements[index];
  const isAnswered = picked !== null;
  const wasRight = isAnswered && current ? picked === current.isTrue : false;

  const handleAnswer = (answer: boolean) => {
    if (isAnswered || !current) return;
    setPicked(answer);
    if (answer === current.isTrue) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 20);
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= statements.length) {
      const total = statements.length;
      onComplete({
        gameId: 'true-or-false',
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

    setPicked(null);
    setIndex((prev) => prev + 1);
  };

  if (!current) return null;

  return (
    <GameShell
      gameTitle="True or False"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={statements.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
    >
      <div className="space-y-5">
        <Card padding="lg" className="rounded-3xl text-center space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Is this match correct?
          </span>
          <h2 className="text-2xl font-black text-ink-primary">{current.term}</h2>
          <div className="mx-auto h-px w-16 bg-border-subtle" />
          <p className="text-lg font-bold text-ink-secondary">{current.shownAnswer}</p>
        </Card>

        {!isAnswered ? (
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="lg"
              leftIcon={<X className="w-5 h-5" />}
              onClick={() => handleAnswer(false)}
              className="py-5 text-base"
            >
              False
            </Button>
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Check className="w-5 h-5 stroke-[2.75]" />}
              onClick={() => handleAnswer(true)}
              className="py-5 text-base"
            >
              True
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={[
                'rounded-2xl p-4 border text-sm font-bold',
                wasRight
                  ? 'bg-green-2/70 border-green-5 text-green-9'
                  : 'bg-surface-subtle border-border-subtle text-ink-primary',
              ].join(' ')}
            >
              <p className="font-extrabold">
                {wasRight ? 'Correct!' : 'Not quite right.'}
              </p>
              {!current.isTrue && (
                <p className="mt-1 text-xs font-semibold text-ink-secondary">
                  Correct answer: <span className="text-ink-primary">{current.actualAnswer}</span>
                </p>
              )}
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={handleNext}
            >
              {index + 1 >= statements.length ? 'See Results' : 'Next Statement'}
            </Button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
