import { useState } from 'react';
import { Compass, Flag, Navigation, ShieldAlert, Trophy } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { buildChoiceOptions } from '../../../data/learnGames';
import { generateMazePath } from '../../../data/puzzleUtils';
import { Badge } from '../../common/Badge';
import { Card } from '../../common/Card';
import { GameShell } from './GameShell';

export interface QuizMazeGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  allDeckCards: Flashcard[];
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface MazeDecision {
  id: string;
  definition: string;
  correctTerm: string;
  paths: Array<{ directionLabel: string; term: string }>;
}

const DIRECTION_LABELS = ['North Path', 'East Path', 'South Path', 'West Path'];

export function QuizMazeGame({
  deckId,
  deckTitle,
  cards,
  allDeckCards,
  onComplete,
  onExit,
}: QuizMazeGameProps) {
  const [startedAt] = useState(() => Date.now());

  const [mazeData] = useState(() => {
    const usableCards = cards.slice(0, Math.min(cards.length, 10));
    const maze = generateMazePath(usableCards.length);
    const decisionCount = maze.path.length - 1;
    const decisions: MazeDecision[] = usableCards.slice(0, decisionCount).map((card) => {
      const termChoices = buildChoiceOptions(card, allDeckCards, 3, 'question');
      return {
        id: card.id,
        definition: card.answer,
        correctTerm: card.question.trim(),
        paths: termChoices.map((term, idx) => ({
          directionLabel: DIRECTION_LABELS[idx % DIRECTION_LABELS.length],
          term,
        })),
      };
    });
    return { ...maze, decisions };
  });

  const [stepIndex, setStepIndex] = useState(0);
  const [deadEndTerms, setDeadEndTerms] = useState<string[]>([]);
  const [wrongTurns, setWrongTurns] = useState(0);
  const [correctSteps, setCorrectSteps] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'dead-end' | 'advanced' | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const currentDecision = mazeData.decisions[stepIndex];
  const totalDecisions = mazeData.decisions.length;

  if (!currentDecision) return null;

  const pathIndexMap = new Map<string, number>();
  mazeData.path.forEach((coord, idx) => {
    pathIndexMap.set(`${coord.row},${coord.col}`, idx);
  });

  const handleChoosePath = (term: string) => {
    if (deadEndTerms.includes(term)) return;

    if (term === currentDecision.correctTerm) {
      const nextCorrect = correctSteps + 1;
      const nextScore = score + (deadEndTerms.length === 0 ? 30 : 15);
      setCorrectSteps(nextCorrect);
      setScore(nextScore);
      setDeadEndTerms([]);
      setFeedback('advanced');

      if (stepIndex + 1 >= totalDecisions) {
        const totalAttempts = nextCorrect + wrongTurns;
        window.setTimeout(() => {
          onComplete({
            gameId: 'quiz-maze',
            deckId,
            deckTitle,
            score: nextScore + 25,
            correctCount: nextCorrect,
            incorrectCount: wrongTurns,
            totalCount: totalDecisions,
            accuracy:
              totalAttempts > 0 ? Math.round((nextCorrect / totalAttempts) * 100) : 100,
            durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
          });
        }, 350);
        return;
      }

      setStepIndex((prev) => prev + 1);
    } else {
      setWrongTurns((w) => w + 1);
      setDeadEndTerms((prev) => [...prev, term]);
      setFeedback('dead-end');
    }
  };

  return (
    <GameShell
      gameTitle="Quiz Maze"
      deckTitle={deckTitle}
      currentStep={stepIndex + 1}
      totalSteps={totalDecisions}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <span className="text-ink-muted">
          {wrongTurns} dead {wrongTurns === 1 ? 'end' : 'ends'}
        </span>
      }
    >
      <div className="space-y-4">
        {/* Visual Maze Grid */}
        <Card padding="sm" className="rounded-3xl">
          <div className="flex items-center justify-between gap-2 mb-2.5 px-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              <Compass className="w-3.5 h-3.5 text-green-7" />
              Maze Map
            </span>
            <Badge variant="due">
              Step {stepIndex + 1} / {totalDecisions}
            </Badge>
          </div>

          <div
            className="mx-auto grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${mazeData.cols}, minmax(0, 1fr))`,
              maxWidth: '280px',
            }}
          >
            {Array.from({ length: mazeData.rows }).flatMap((_, r) =>
              Array.from({ length: mazeData.cols }).map((__, c) => {
                const key = `${r},${c}`;
                const pathIdx = pathIndexMap.get(key);
                const isOnPath = pathIdx !== undefined;
                const isStart = pathIdx === 0;
                const isExit = pathIdx === mazeData.path.length - 1;
                const isCurrent = pathIdx === stepIndex;
                const isVisited = pathIdx !== undefined && pathIdx < stepIndex;

                return (
                  <div
                    key={key}
                    className={[
                      'aspect-square rounded-xl flex items-center justify-center text-xs font-black transition-all duration-200 border',
                      isCurrent
                        ? 'bg-green-6 border-green-7 text-white shadow-sm scale-105'
                        : isExit
                          ? 'bg-arcade-gold/25 border-arcade-gold text-ink-primary'
                          : isVisited
                            ? 'bg-green-2 border-green-4 text-green-8'
                            : isOnPath
                              ? 'bg-white border-border-subtle text-ink-muted'
                              : 'bg-surface-subtle/70 border-transparent text-transparent',
                    ].join(' ')}
                  >
                    {isCurrent ? (
                      <Navigation className="w-4 h-4 fill-current" />
                    ) : isExit ? (
                      <Trophy className="w-4 h-4 text-amber-600" />
                    ) : isStart ? (
                      <Flag className="w-3.5 h-3.5" />
                    ) : isOnPath ? (
                      <span>•</span>
                    ) : null}
                  </div>
                );
              }),
            )}
          </div>
        </Card>

        {/* Decision Fork Question */}
        <Card padding="md" className="rounded-3xl text-center space-y-1.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Choose the right path to advance
          </span>
          <h2 className="text-lg sm:text-xl font-black text-ink-primary leading-snug">
            {currentDecision.definition}
          </h2>
        </Card>

        {feedback === 'dead-end' && (
          <div className="flex items-center gap-2 rounded-2xl bg-status-error-soft border border-status-error/25 px-3.5 py-2.5 text-xs font-bold text-status-error">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Dead end! That path is blocked — pick another term.</span>
          </div>
        )}

        {/* Path Choices */}
        <div className="space-y-2.5">
          {currentDecision.paths.map((pathOption) => {
            const isBlocked = deadEndTerms.includes(pathOption.term);
            return (
              <button
                key={pathOption.term}
                type="button"
                disabled={isBlocked}
                onClick={() => handleChoosePath(pathOption.term)}
                className={[
                  'w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                  isBlocked
                    ? 'bg-surface-subtle border-border-subtle text-ink-muted line-through opacity-60 cursor-not-allowed'
                    : 'bg-white border-border-subtle text-ink-primary hover:border-green-5 hover:bg-green-1/60 shadow-soft',
                ].join(' ')}
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-green-7">
                    {pathOption.directionLabel}
                  </p>
                  <p className="text-sm sm:text-base font-extrabold truncate">{pathOption.term}</p>
                </div>
                {isBlocked && <Badge variant="neutral">Dead End</Badge>}
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
