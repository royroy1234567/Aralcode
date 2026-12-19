import type { ReactNode } from 'react';
import { Layers, Route, Type, Zap } from 'lucide-react';
import type { GameModeId, GameOption } from '../../types/study';
import { Card } from '../common/Card';

export interface GameOptionCardProps {
  game: GameOption;
  selected?: boolean;
  onSelect: (gameId: GameModeId) => void;
}

const GAME_ICON_MAP: Record<GameModeId, ReactNode> = {
  flashcards: <Layers className="w-5 h-5" />,
  'lane-runner': <Route className="w-5 h-5" />,
  'word-rescue': <Type className="w-5 h-5" />,
  'speed-match': <Zap className="w-5 h-5" />,
};

export function GameOptionCard({ game, selected = false, onSelect }: GameOptionCardProps) {
  const icon = GAME_ICON_MAP[game.id];

  return (
    <Card
      interactive
      padding="md"
      role="button"
      tabIndex={0}
      onClick={() => onSelect(game.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(game.id);
        }
      }}
      className={[
        'flex flex-col items-start text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
        selected ? 'ring-2 ring-green-6 border-green-6 bg-green-1' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className={[
          'mb-3.5 flex h-11 w-11 items-center justify-center rounded-xl transition-colors',
          selected ? 'bg-green-2 text-green-7' : 'bg-surface-subtle text-ink-primary',
        ].join(' ')}
      >
        {icon}
      </div>

      <h3 className="text-base font-extrabold text-ink-primary leading-snug">{game.title}</h3>
      <p className="mt-1 text-xs sm:text-sm font-medium text-ink-secondary leading-snug">
        {game.description}
      </p>
    </Card>
  );
}
