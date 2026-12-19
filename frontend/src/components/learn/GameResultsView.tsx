import { CheckCircle2, CircleDollarSign, Clock, Gamepad2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import type { GameSessionResult } from '../../types/learn';
import { LEARN_GAMES } from '../../data/learnGames';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { ProgressBar } from '../common/ProgressBar';

export interface GameResultsViewProps {
  result: GameSessionResult;
  onPlayAgain: () => void;
  onChooseAnotherGame: () => void;
  onReturnToLearn: () => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

function getPerformanceMessage(accuracy: number): { title: string; summary: string } {
  if (accuracy >= 90) {
    return {
      title: 'Outstanding Mastery!',
      summary: 'You nailed almost every question. Your recall on this deck is super sharp.',
    };
  }
  if (accuracy >= 70) {
    return {
      title: 'Great Session!',
      summary: 'Solid progress! A quick follow-up round will lock in the remaining cards.',
    };
  }
  return {
    title: 'Good Practice!',
    summary: 'Every mistake strengthens memory. Try another round to boost your accuracy.',
  };
}

export function GameResultsView({
  result,
  onPlayAgain,
  onChooseAnotherGame,
  onReturnToLearn,
}: GameResultsViewProps) {
  const gameTitle = LEARN_GAMES.find((g) => g.id === result.gameId)?.title ?? 'Study Game';
  const feedback = getPerformanceMessage(result.accuracy);

  return (
    <div className="min-h-screen bg-green-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <main className="mx-auto w-full max-w-2xl px-4 pt-6 sm:px-6 sm:pt-8 space-y-5">
        {/* Hero Score Card */}
        <div className="rounded-3xl bg-green-8 p-6 text-center text-white shadow-elevated space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-arcade-gold text-green-9 shadow-sm">
            <Trophy className="w-7 h-7" />
          </div>

          <div className="space-y-1">
            <Badge variant="due" className="bg-white/15 text-green-2">
              {gameTitle} · {result.deckTitle}
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">{feedback.title}</h1>
            <p className="text-xs sm:text-sm font-semibold text-green-2/90 max-w-md mx-auto">
              {feedback.summary}
            </p>
          </div>

          <div className="pt-2 space-y-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-green-4">
                Final Score
              </p>
              <p className="text-4xl font-black text-arcade-gold">{result.score}</p>
            </div>

            {typeof result.coinsEarned === 'number' && result.coinsEarned > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-extrabold text-white">
                <CircleDollarSign className="w-4 h-4 text-arcade-gold" />
                <span>+{result.coinsEarned} coins earned</span>
              </div>
            )}
          </div>
        </div>

        {/* Accuracy Bar */}
        <Card padding="md" className="rounded-3xl space-y-2.5">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span className="text-ink-primary">Accuracy</span>
            <span className="text-green-7">{result.accuracy}%</span>
          </div>
          <ProgressBar value={result.accuracy} max={100} heightClass="h-3" label="Accuracy" />
        </Card>

        {/* Breakdown Grid */}
        <div className="grid grid-cols-3 gap-3">
          <Card padding="md" className="text-center">
            <CheckCircle2 className="w-5 h-5 text-green-7 mx-auto mb-1.5" />
            <p className="text-xl font-black text-ink-primary">{result.correctCount}</p>
            <p className="text-xs font-semibold text-ink-secondary">Correct</p>
          </Card>

          <Card padding="md" className="text-center">
            <XCircle className="w-5 h-5 text-ink-muted mx-auto mb-1.5" />
            <p className="text-xl font-black text-ink-primary">{result.incorrectCount}</p>
            <p className="text-xs font-semibold text-ink-secondary">Incorrect</p>
          </Card>

          <Card padding="md" className="text-center">
            <Clock className="w-5 h-5 text-ink-secondary mx-auto mb-1.5" />
            <p className="text-xl font-black text-ink-primary">
              {formatDuration(result.durationSeconds)}
            </p>
            <p className="text-xs font-semibold text-ink-secondary">Time Spent</p>
          </Card>
        </div>

        {/* Actions */}
        <div className="space-y-2.5 pt-1">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={onPlayAgain}
          >
            Play Again
          </Button>
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Gamepad2 className="w-4 h-4 text-ink-secondary" />}
              onClick={onChooseAnotherGame}
            >
              Another Game
            </Button>
            <Button variant="secondary" size="md" onClick={onReturnToLearn}>
              Return to Learn
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
