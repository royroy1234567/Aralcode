import type { LearnGameId, LearnGameMeta } from '../../types/learn';
import { LEARN_GAMES } from '../../data/learnGames';
import { BottomSheet } from '../common/BottomSheet';
import { LearnGameCard } from '../learn/LearnGameCard';

export interface DeckStudySheetProps {
  isOpen: boolean;
  deckTitle: string;
  unlockedGameIds: LearnGameId[];
  onClose: () => void;
  onSelectGame: (game: LearnGameMeta) => void;
  onSelectLockedGame: (game: LearnGameMeta) => void;
}

export function DeckStudySheet({
  isOpen,
  deckTitle,
  unlockedGameIds,
  onClose,
  onSelectGame,
  onSelectLockedGame,
}: DeckStudySheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Learn & Play">
      <div className="space-y-4">
        <p className="text-sm font-semibold text-ink-secondary">
          Choose a study mode for{' '}
          <span className="text-ink-primary font-extrabold">{deckTitle}</span>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {LEARN_GAMES.map((game) => {
            const isUnlocked = game.isFree || unlockedGameIds.includes(game.id);
            return (
              <LearnGameCard
                key={game.id}
                game={game}
                isUnlocked={isUnlocked}
                onSelect={(selected) =>
                  isUnlocked ? onSelectGame(selected) : onSelectLockedGame(selected)
                }
              />
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
}
