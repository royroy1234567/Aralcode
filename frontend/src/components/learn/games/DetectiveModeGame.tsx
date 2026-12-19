import { useState } from 'react';
import { ArrowRight, CheckCircle2, FileSearch, ShieldAlert, XCircle } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { buildChoiceOptions } from '../../../data/learnGames';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { GameShell } from './GameShell';

export interface DetectiveModeGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  allDeckCards: Flashcard[];
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface CaseStage {
  id: string;
  definitionClue: string;
  correctSuspect: string;
  suspects: string[];
}

export function DetectiveModeGame({
  deckId,
  deckTitle,
  cards,
  allDeckCards,
  onComplete,
  onExit,
}: DetectiveModeGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [cases] = useState<CaseStage[]>(() =>
    cards.map((card) => ({
      id: card.id,
      definitionClue: card.answer,
      correctSuspect: card.question.trim(),
      suspects: buildChoiceOptions(card, allDeckCards, 4, 'question'),
    })),
  );

  const [index, setIndex] = useState(0);
  const [pickedSuspect, setPickedSuspect] = useState<string | null>(null);
  const [solvedCases, setSolvedCases] = useState<string[]>([]);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentCase = cases[index];
  if (!currentCase) return null;

  const isAnswered = pickedSuspect !== null;
  const wasCorrect = isAnswered && pickedSuspect === currentCase.correctSuspect;

  const handlePickSuspect = (suspect: string) => {
    if (isAnswered) return;
    setPickedSuspect(suspect);
    if (suspect === currentCase.correctSuspect) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 35);
      setSolvedCases((prev) => [...prev, currentCase.correctSuspect]);
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= cases.length) {
      const total = cases.length;
      onComplete({
        gameId: 'detective-mode',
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

    setPickedSuspect(null);
    setIndex((prev) => prev + 1);
  };

  return (
    <GameShell
      gameTitle="Detective Mode"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={cases.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <span className="font-extrabold text-green-7">
          Case {index + 1} of {cases.length}
        </span>
      }
    >
      <div className="space-y-4">
        {/* Case File Evidence Card */}
        <Card tone="dark" padding="lg" className="rounded-3xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-green-4">
              <FileSearch className="w-4 h-4" />
              Case File #{index + 1}
            </span>
            <Badge variant="due" className="bg-white/15 text-arcade-gold">
              {solvedCases.length} solved
            </Badge>
          </div>

          <p className="text-xs font-bold uppercase tracking-wider text-white/60">
            Evidence Statement
          </p>
          <h2 className="text-lg sm:text-xl font-black text-white leading-snug">
            &ldquo;{currentCase.definitionClue}&rdquo;
          </h2>
        </Card>

        {/* Suspect Lineup */}
        <div className="space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted px-1">
            Identify the matching suspect term
          </p>

          {currentCase.suspects.map((suspect, idx) => {
            const isCorrectOption = suspect === currentCase.correctSuspect;
            const isSelected = pickedSuspect === suspect;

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
                key={suspect}
                type="button"
                disabled={isAnswered}
                onClick={() => handlePickSuspect(suspect)}
                className={[
                  'w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm sm:text-base font-bold transition-all duration-150',
                  styleClass,
                ].join(' ')}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-xs font-black text-ink-secondary">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="truncate">{suspect}</span>
                </span>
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

        {/* Investigation Feedback */}
        {isAnswered && (
          <div className="space-y-3">
            <div
              className={[
                'rounded-2xl p-4 border text-sm font-bold flex items-start gap-2.5',
                wasCorrect
                  ? 'bg-green-2/70 border-green-5 text-green-9'
                  : 'bg-surface-subtle border-border-subtle text-ink-primary',
              ].join(' ')}
            >
              {wasCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-green-7 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-ink-secondary shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-extrabold">
                  {wasCorrect
                    ? 'Lead confirmed! Next piece of the mystery unlocked.'
                    : 'False lead! Review the true suspect above.'}
                </p>
                {!wasCorrect && (
                  <p className="mt-0.5 text-xs font-semibold text-ink-secondary">
                    Correct term:{' '}
                    <span className="text-ink-primary font-extrabold">
                      {currentCase.correctSuspect}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={handleNext}
            >
              {index + 1 >= cases.length ? 'Close Case & View Report' : 'Next Case File'}
            </Button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
