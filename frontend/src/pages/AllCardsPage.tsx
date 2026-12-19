import type { Flashcard, StudyDeck } from '../types/study';
import type { GameSessionResult, LearnGameId, LearnGameMeta } from '../types/learn';
import { DeckHubPage } from './DeckHubPage';

export interface AllCardsPageProps {
  deck: StudyDeck;
  unlockedGameIds: LearnGameId[];
  onSwitchToReview: () => void;
  onBack: () => void;
  onUpdateCard: (deckId: string, updatedCard: Flashcard) => void;
  onAddCards: (deckId: string, newCards: Flashcard[]) => void;
  onRequestUnlockGame: (game: LearnGameMeta) => void;
  onGameComplete: (result: GameSessionResult, sessionId: string) => number;
}

export function AllCardsPage({
  deck,
  unlockedGameIds,
  onSwitchToReview,
  onBack,
  onUpdateCard,
  onAddCards,
  onRequestUnlockGame,
  onGameComplete,
}: AllCardsPageProps) {
  return (
    <DeckHubPage
      deck={deck}
      activeTab="all"
      unlockedGameIds={unlockedGameIds}
      onTabChange={(tab) => {
        if (tab === 'review') onSwitchToReview();
      }}
      onBack={onBack}
      onUpdateCard={onUpdateCard}
      onAddCards={onAddCards}
      onRequestUnlockGame={onRequestUnlockGame}
      onGameComplete={onGameComplete}
    />
  );
}
