import { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import type { DeckTabId, Flashcard, StudyDeck } from '../types/study';
import type { GameConfig, GameSessionResult, LearnGameId, LearnGameMeta } from '../types/learn';
import { getDeckMetrics } from '../data/mockData';
import { createDefaultGameConfig, LEARN_GAMES } from '../data/learnGames';
import { Button } from '../components/common/Button';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { AddCardSheet } from '../components/deck/AddCardSheet';
import { DeckHeader } from '../components/deck/DeckHeader';
import { DeckStudySheet } from '../components/deck/DeckStudySheet';
import { DeckTabs } from '../components/deck/DeckTabs';
import { FlashcardList } from '../components/deck/FlashcardList';
import { CardEditor } from '../components/importer/CardEditor';
import { GameResultsView } from '../components/learn/GameResultsView';
import { GameSessionRunner } from '../components/learn/GameSessionRunner';
import { GameSetupSheet } from '../components/learn/GameSetupSheet';

export interface DeckHubPageProps {
  deck: StudyDeck;
  activeTab: DeckTabId;
  unlockedGameIds: LearnGameId[];
  onTabChange: (tab: DeckTabId) => void;
  onBack: () => void;
  onUpdateCard: (deckId: string, updatedCard: Flashcard) => void;
  onAddCards: (deckId: string, newCards: Flashcard[]) => void;
  onRequestUnlockGame: (game: LearnGameMeta) => void;
  onGameComplete: (result: GameSessionResult, sessionId: string) => number;
}

type DeckStudyStage = 'details' | 'loading' | 'playing' | 'results';

export function DeckHubPage({
  deck,
  activeTab,
  unlockedGameIds,
  onTabChange,
  onBack,
  onUpdateCard,
  onAddCards,
  onRequestUnlockGame,
  onGameComplete,
}: DeckHubPageProps) {
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);
  const [isStudySheetOpen, setIsStudySheetOpen] = useState(false);
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);

  const [setupGame, setSetupGame] = useState<LearnGameMeta | null>(null);
  const [config, setConfig] = useState<GameConfig | null>(null);
  const [studyStage, setStudyStage] = useState<DeckStudyStage>('details');
  const [sessionKey, setSessionKey] = useState(0);
  const [sessionId, setSessionId] = useState('');
  const [lastResult, setLastResult] = useState<GameSessionResult | null>(null);

  useEffect(() => {
    if (studyStage !== 'loading') return;
    const timer = window.setTimeout(() => {
      setSessionKey((k) => k + 1);
      setStudyStage('playing');
    }, 520);
    return () => window.clearTimeout(timer);
  }, [studyStage]);

  const { totalCards, dueCards } = getDeckMetrics(deck);

  const visibleCards = useMemo(() => {
    if (activeTab === 'review') {
      return deck.cards.filter((card) => card.status === 'due');
    }
    return deck.cards;
  }, [deck.cards, activeTab]);

  const previewCountLabel = activeTab === 'review' ? dueCards : totalCards;

  const handleChooseStudyMode = (game: LearnGameMeta) => {
    setIsStudySheetOpen(false);
    setSetupGame(game);
    setConfig(createDefaultGameConfig(game.id, deck.id));
  };

  const handleUpdateConfig = (patch: Partial<GameConfig>) => {
    setConfig((prev) => (prev ? { ...prev, ...patch, deckId: deck.id } : prev));
  };

  const handleStartGame = () => {
    if (!config) return;
    setSetupGame(null);
    setSessionId(`deck-${deck.id}-${config.gameId}-${Date.now()}`);
    setStudyStage('loading');
  };

  const handleFinishSession = (result: GameSessionResult) => {
    const coinsEarned = onGameComplete(result, sessionId);
    setLastResult({ ...result, coinsEarned });
    setStudyStage('results');
  };

  const handlePlayAgain = () => {
    setSessionId(`deck-${deck.id}-${config?.gameId ?? 'game'}-${Date.now()}`);
    setSessionKey((k) => k + 1);
    setStudyStage('playing');
  };

  const handleChooseAnotherMode = () => {
    setStudyStage('details');
    setLastResult(null);
    setIsStudySheetOpen(true);
  };

  const handleReturnToDeck = () => {
    setStudyStage('details');
    setLastResult(null);
  };

  if (studyStage === 'loading' && config) {
    const gameTitle = LEARN_GAMES.find((g) => g.id === config.gameId)?.title ?? 'your game';
    return <LoadingScreen message={`Preparing ${gameTitle}…`} />;
  }

  if (studyStage === 'playing' && config) {
    return (
      <GameSessionRunner
        sessionKey={sessionKey}
        config={config}
        deck={deck}
        onComplete={handleFinishSession}
        onExit={handleReturnToDeck}
      />
    );
  }

  if (studyStage === 'results' && lastResult) {
    return (
      <GameResultsView
        result={lastResult}
        onPlayAgain={handlePlayAgain}
        onChooseAnotherGame={handleChooseAnotherMode}
        onReturnToLearn={handleReturnToDeck}
      />
    );
  }

  return (
    <div className="min-h-screen bg-green-1 pb-28">
      <main className="mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6 sm:pt-4 space-y-5 sm:space-y-6">
        <DeckHeader
          title={deck.title}
          category={deck.category}
          totalCards={totalCards}
          dueCards={dueCards}
          onBack={onBack}
        />

        <DeckTabs
          activeTab={activeTab}
          totalCount={totalCards}
          dueCount={dueCards}
          onChange={onTabChange}
        />

        <FlashcardList
          cards={visibleCards}
          totalCountLabel={previewCountLabel}
          showStatusBadges={activeTab === 'all'}
          onEditCard={setEditingCard}
          onAddCard={() => setIsAddCardOpen(true)}
        />
      </main>

      {/* Floating Bottom Action (Start Learning only) */}
      <div className="fixed inset-x-0 bottom-0 z-30 pointer-events-none px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto max-w-xl pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-md p-2 border border-border-subtle shadow-elevated">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<Play className="w-4 h-4 fill-current" />}
            onClick={() => setIsStudySheetOpen(true)}
          >
            Start Learning
          </Button>
        </div>
      </div>

      {/* Learn & Play Mode Selection Sheet */}
      <DeckStudySheet
        isOpen={isStudySheetOpen}
        deckTitle={deck.title}
        unlockedGameIds={unlockedGameIds}
        onClose={() => setIsStudySheetOpen(false)}
        onSelectGame={handleChooseStudyMode}
        onSelectLockedGame={(game) => {
          setIsStudySheetOpen(false);
          onRequestUnlockGame(game);
        }}
      />

      {/* Game Configuration Sheet (locked to current deck) */}
      <GameSetupSheet
        game={setupGame}
        decks={[deck]}
        lockedDeck={deck}
        config={config}
        onUpdateConfig={handleUpdateConfig}
        onClose={() => setSetupGame(null)}
        onStartGame={handleStartGame}
      />

      {/* Add New Card Sheet */}
      <AddCardSheet
        isOpen={isAddCardOpen}
        deckTitle={deck.title}
        onClose={() => setIsAddCardOpen(false)}
        onAddCards={(newCards) => onAddCards(deck.id, newCards)}
      />

      {/* Edit Existing Card Modal */}
      <CardEditor
        key={editingCard?.id ?? 'editor-closed'}
        card={editingCard}
        onClose={() => setEditingCard(null)}
        onSave={(updated) => onUpdateCard(deck.id, updated)}
      />
    </div>
  );
}
