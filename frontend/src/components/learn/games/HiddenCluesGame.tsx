import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, FastForward, Lock } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { isAnswerMatch } from '../../../data/learnGames';
import { buildProgressiveClues } from '../../../data/puzzleUtils';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { Input } from '../../common/Input';
import { GameShell } from './GameShell';

export interface HiddenCluesGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface HiddenClueItem {
  id: string;
  term: string;
  clues: string[];
}

const CLUE_POINTS = [35, 25, 15] as const;

export function HiddenCluesGame({
  deckId,
  deckTitle,
  cards,
  onComplete,
  onExit,
}: HiddenCluesGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [items] = useState<HiddenClueItem[]>(() =>
    cards.map((card) => ({
      id: card.id,
      term: card.question,
      clues: buildProgressiveClues(card.answer, card.question),
    })),
  );

  const [index, setIndex] = useState(0);
  const [revealedClues, setRevealedClues] = useState(1);
  const [guess, setGuess] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [wasSkipped, setWasSkipped] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const current = items[index];
  if (!current) return null;

  const potentialPoints = CLUE_POINTS[Math.min(revealedClues - 1, CLUE_POINTS.length - 1)];
  const canRevealMore = revealedClues < current.clues.length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitted || !guess.trim()) return;

    const matched = isAnswerMatch(guess, current.term, 'lenient');
    setSubmitted(true);
    setWasCorrect(matched);

    if (matched) {
      setCorrect((c) => c + 1);
      setScore((s) => s + potentialPoints);
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleSkip = () => {
    if (submitted) return;
    setSubmitted(true);
    setWasSkipped(true);
    setWasCorrect(false);
    setIncorrect((i) => i + 1);
  };

  const handleNext = () => {
    if (index + 1 >= items.length) {
      const total = items.length;
      onComplete({
        gameId: 'hidden-clues',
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

    setRevealedClues(1);
    setGuess('');
    setSubmitted(false);
    setWasCorrect(false);
    setWasSkipped(false);
    setIndex((prev) => prev + 1);
  };

  return (
    <GameShell
      gameTitle="Hidden Clues"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={items.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <Badge variant="due">+{potentialPoints} pts</Badge>
      }
    >
      <div className="space-y-4">
        {/* Hidden Term Card */}
        <Card padding="lg" className="rounded-3xl text-center space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Hidden Term
          </span>
          <p className="text-2xl font-black tracking-widest text-ink-primary">
            {submitted
              ? current.term
              : current.term
                  .split('')
                  .map((ch) => (ch === ' ' ? '  ' : '•'))
                  .join(' ')}
          </p>
          <p className="text-xs font-semibold text-ink-secondary">
            Guess with fewer clues to earn more points.
          </p>
        </Card>

        {/* Progressive Clues */}
        <Card padding="md" className="rounded-3xl space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Clues ({revealedClues} / {current.clues.length})
            </span>
            {canRevealMore && !submitted && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Eye className="w-3.5 h-3.5 text-green-7" />}
                onClick={() => setRevealedClues((c) => Math.min(current.clues.length, c + 1))}
              >
                Unlock Clue {revealedClues + 1}
              </Button>
            )}
          </div>

          <div className="space-y-2">
            {current.clues.map((clueText, idx) => {
              const isUnlocked = idx < revealedClues || submitted;
              return (
                <div
                  key={`clue-${idx}`}
                  className={[
                    'rounded-2xl px-3.5 py-3 text-xs sm:text-sm font-semibold border transition-colors',
                    isUnlocked
                      ? 'bg-green-1/70 border-green-3 text-ink-primary'
                      : 'bg-surface-subtle/70 border-border-subtle text-ink-muted flex items-center gap-2',
                  ].join(' ')}
                >
                  {isUnlocked ? (
                    <>
                      <span className="font-extrabold text-green-7 mr-1.5">Clue {idx + 1}:</span>
                      {clueText}
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>Clue {idx + 1} locked</span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Guess Form or Feedback */}
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="Type your guess for the hidden term..."
              aria-label="Guess hidden term"
              autoFocus
            />
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="md"
                leftIcon={<FastForward className="w-4 h-4" />}
                onClick={handleSkip}
              >
                Skip
              </Button>
              <Button type="submit" variant="primary" size="md" fullWidth disabled={!guess.trim()}>
                Submit Guess
              </Button>
            </div>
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
                  ? `Solved in ${revealedClues} ${revealedClues === 1 ? 'clue' : 'clues'}! (+${potentialPoints} pts)`
                  : wasSkipped
                    ? 'Skipped — here is the hidden term.'
                    : 'Not quite right.'}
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
              {index + 1 >= items.length ? 'See Results' : 'Next Hidden Term'}
            </Button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
