import type { ReactNode } from 'react';
import {
  CheckSquare,
  CircleDollarSign,
  Clock,
  Compass,
  Eye,
  GitCompareArrows,
  Grid2X2,
  Grid3X3,
  Keyboard,
  Layers,
  ListChecks,
  Lock,
  Play,
  SearchCheck,
  Shuffle,
  TextCursorInput,
  Timer,
} from 'lucide-react';
import type { GameDifficulty, LearnGameId, LearnGameMeta } from '../../types/learn';
import { Badge, type BadgeVariant } from '../common/Badge';
import { Button } from '../common/Button';
import { Card } from '../common/Card';

export interface LearnGameCardProps {
  game: LearnGameMeta;
  isUnlocked?: boolean;
  onSelect: (game: LearnGameMeta) => void;
}

const LEARN_GAME_ICONS: Record<LearnGameId, ReactNode> = {
  'flashcard-review': <Layers className="w-5 h-5" />,
  'multiple-choice': <ListChecks className="w-5 h-5" />,
  'true-or-false': <CheckSquare className="w-5 h-5" />,
  'matching-game': <GitCompareArrows className="w-5 h-5" />,
  'fill-in-the-blank': <TextCursorInput className="w-5 h-5" />,
  'typing-challenge': <Keyboard className="w-5 h-5" />,
  'timed-quiz': <Timer className="w-5 h-5" />,
  'memory-match': <Grid2X2 className="w-5 h-5" />,
  'word-scramble': <Shuffle className="w-5 h-5" />,
  'crossword-challenge': <Grid3X3 className="w-5 h-5" />,
  'hidden-clues': <Eye className="w-5 h-5" />,
  'detective-mode': <SearchCheck className="w-5 h-5" />,
  'quiz-maze': <Compass className="w-5 h-5" />,
};

const DIFFICULTY_META: Record<
  GameDifficulty,
  { label: string; variant: BadgeVariant; dotClass: string }
> = {
  easy: { label: 'Easy', variant: 'difficulty-easy', dotClass: 'bg-green-6' },
  medium: { label: 'Medium', variant: 'difficulty-medium', dotClass: 'bg-amber-500' },
  hard: { label: 'Hard', variant: 'difficulty-hard', dotClass: 'bg-red-500' },
};

export function LearnGameCard({
  game,
  isUnlocked = true,
  onSelect,
}: LearnGameCardProps) {
  const difficulty = DIFFICULTY_META[game.defaultDifficulty];
  const isLocked = !game.isFree && !isUnlocked;

  return (
    <Card
      padding="md"
      className={[
        'flex flex-col justify-between gap-4 transition-colors',
        isLocked
          ? 'bg-white/90 border-border-subtle hover:border-ink-muted/60'
          : 'hover:border-green-4',
      ].join(' ')}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div
            className={[
              'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
              isLocked
                ? 'bg-surface-subtle text-ink-secondary'
                : 'bg-green-2/75 text-green-8',
            ].join(' ')}
          >
            {LEARN_GAME_ICONS[game.id]}
            {isLocked && (
              <span
                aria-label="Locked"
                className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white border border-border-subtle text-ink-primary shadow-soft"
              >
                <Lock className="w-3 h-3" />
              </span>
            )}
          </div>

          <div className="flex flex-col items-end gap-1">
            <Badge variant={difficulty.variant} className="gap-1.5 text-[11px]">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${difficulty.dotClass}`}
              />
              {difficulty.label}
            </Badge>

            {game.isFree ? (
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-green-7">
                Free
              </span>
            ) : isLocked ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-ink-primary">
                <CircleDollarSign className="w-3.5 h-3.5 text-amber-500" />
                {game.coinPrice}
              </span>
            ) : (
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
                Unlocked
              </span>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-base font-extrabold text-ink-primary leading-snug">{game.title}</h3>
          <p className="mt-1 text-xs font-medium text-ink-secondary leading-relaxed">
            {game.description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-muted">
          <Clock className="w-3.5 h-3.5" />
          {game.durationLabel}
        </span>

        {isLocked ? (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Lock className="w-3.5 h-3.5 text-ink-secondary" />}
            onClick={() => onSelect(game)}
          >
            Unlock
          </Button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            rightIcon={<Play className="w-3.5 h-3.5 fill-current" />}
            onClick={() => onSelect(game)}
          >
            Play
          </Button>
        )}
      </div>
    </Card>
  );
}
