import type { ReactNode } from 'react';
import { Pause, Play, Trophy, X } from 'lucide-react';
import { Button } from '../../common/Button';
import { IconButton } from '../../common/IconButton';
import { Modal } from '../../common/Modal';
import { ProgressBar } from '../../common/ProgressBar';

export interface GameShellProps {
  gameTitle: string;
  deckTitle: string;
  currentStep: number;
  totalSteps: number;
  score: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onExit: () => void;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function GameShell({
  gameTitle,
  deckTitle,
  currentStep,
  totalSteps,
  score,
  isPaused,
  onTogglePause,
  onExit,
  rightSlot,
  children,
}: GameShellProps) {
  return (
    <div className="min-h-screen bg-green-1 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto w-full max-w-2xl px-4 pt-5 sm:px-6 sm:pt-7 space-y-5">
        {/* Top Gameplay Bar */}
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <IconButton
              icon={<Pause className="w-4 h-4" />}
              label="Pause game"
              variant="outline"
              size="md"
              onClick={onTogglePause}
            />

            <div className="min-w-0 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted truncate">
                {deckTitle}
              </p>
              <h1 className="text-base sm:text-lg font-black text-ink-primary truncate">
                {gameTitle}
              </h1>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-border-subtle px-3 py-1.5 shadow-soft shrink-0">
              <Trophy className="w-3.5 h-3.5 text-green-7" />
              <span className="text-xs font-extrabold text-ink-primary">{score}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-ink-secondary">
              <span>
                {Math.min(currentStep, totalSteps)} / {totalSteps}
              </span>
              {rightSlot}
            </div>
            <ProgressBar
              value={Math.min(currentStep, totalSteps)}
              max={Math.max(1, totalSteps)}
              heightClass="h-2.5"
              label="Game progress"
            />
          </div>
        </header>

        {/* Active Gameplay Area */}
        <main>{children}</main>
      </div>

      {/* Pause / Exit Modal */}
      <Modal
        isOpen={isPaused}
        onClose={onTogglePause}
        title="Game Paused"
        subtitle={`${gameTitle} · ${deckTitle}`}
      >
        <div className="space-y-2.5">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<Play className="w-4 h-4 fill-current" />}
            onClick={onTogglePause}
          >
            Resume Game
          </Button>
          <Button
            variant="outline"
            size="lg"
            fullWidth
            leftIcon={<X className="w-4 h-4" />}
            onClick={onExit}
          >
            Exit to Learn
          </Button>
        </div>
      </Modal>
    </div>
  );
}
