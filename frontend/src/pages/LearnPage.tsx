import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { StudyDeck } from '../types/study';
import type {
  GameConfig,
  GameSessionResult,
  LearnGameCategory,
  LearnGameId,
  LearnGameMeta,
} from '../types/learn';
import {
  createDefaultGameConfig,
  LEARN_GAME_CATEGORIES,
  LEARN_GAMES,
} from '../data/learnGames';
import { Input } from '../components/common/Input';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { GameResultsView } from '../components/learn/GameResultsView';
import { GameSessionRunner } from '../components/learn/GameSessionRunner';
import { GameSetupSheet } from '../components/learn/GameSetupSheet';
import { LearnGameCard } from '../components/learn/LearnGameCard';

export interface LearnPageProps {
  decks: StudyDeck[];
  defaultDeckId?: string;
  unlockedGameIds: LearnGameId[];
  onRequestUnlockGame: (game: LearnGameMeta) => void;
  onGameComplete: (result: GameSessionResult, sessionId: string) => number;
  onActiveGameChange?: (isActive: boolean) => void;
}

type LearnStage = 'browse' | 'loading' | 'playing' | 'results';

export function LearnPage({
  decks,
  defaultDeckId,
  unlockedGameIds,
  onRequestUnlockGame,
  onGameComplete,
  onActiveGameChange,
}: LearnPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | LearnGameCategory>('All');
  const [setupGame, setSetupGame] = useState<LearnGameMeta | null>(null);
  const [config, setConfig] = useState<GameConfig | null>(null);
  const [stage, setStage] = useState<LearnStage>('browse');
  const [sessionKey, setSessionKey] = useState(0);
  const [sessionId, setSessionId] = useState('');
  const [lastResult, setLastResult] = useState<GameSessionResult | null>(null);

  useEffect(() => {
    if (stage !== 'loading') return;
    const timer = window.setTimeout(() => {
      setSessionKey((k) => k + 1);
      setStage('playing');
    }, 520);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LEARN_GAMES.filter((game) => {
      const matchesCategory = activeCategory === 'All' || game.category === activeCategory;
      const matchesQuery =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, activeCategory]);

  const activeDeck = useMemo(
    () => (config ? decks.find((d) => d.id === config.deckId) ?? null : null),
    [decks, config],
  );

  const handleOpenSetup = (game: LearnGameMeta) => {
    const isUnlocked = game.isFree || unlockedGameIds.includes(game.id);
    if (!isUnlocked) {
      onRequestUnlockGame(game);
      return;
    }

    const initialDeckId = defaultDeckId && decks.some((d) => d.id === defaultDeckId)
      ? defaultDeckId
      : (decks[0]?.id ?? '');
    setSetupGame(game);
    setConfig(createDefaultGameConfig(game.id, initialDeckId));
  };

  const handleUpdateConfig = (patch: Partial<GameConfig>) => {
    setConfig((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  useEffect(() => {
    return () => {
      onActiveGameChange?.(false);
    };
  }, [onActiveGameChange]);

  const handleStartGame = () => {
    if (!config || !config.deckId) return;
    setSetupGame(null);
    setSessionId(`learn-${config.gameId}-${Date.now()}`);
    onActiveGameChange?.(true);
    setStage('loading');
  };

  const handleFinishSession = (result: GameSessionResult) => {
    const coinsEarned = onGameComplete(result, sessionId);
    setLastResult({ ...result, coinsEarned });
    setStage('results');
  };

  const handlePlayAgain = () => {
    setSessionId(`learn-${config?.gameId ?? 'game'}-${Date.now()}`);
    setSessionKey((k) => k + 1);
    setStage('playing');
  };

  const handleReturnToLearn = () => {
    onActiveGameChange?.(false);
    setStage('browse');
    setLastResult(null);
  };

  if (stage === 'loading' && config) {
    const gameTitle = LEARN_GAMES.find((g) => g.id === config.gameId)?.title ?? 'your game';
    return <LoadingScreen message={`Preparing ${gameTitle}…`} />;
  }

  if (stage === 'playing' && config && activeDeck) {
    return (
      <GameSessionRunner
        sessionKey={sessionKey}
        config={config}
        deck={activeDeck}
        onComplete={handleFinishSession}
        onExit={handleReturnToLearn}
      />
    );
  }

  if (stage === 'results' && lastResult) {
    return (
      <GameResultsView
        result={lastResult}
        onPlayAgain={handlePlayAgain}
        onChooseAnotherGame={handleReturnToLearn}
        onReturnToLearn={handleReturnToLearn}
      />
    );
  }

  return (
    <div className="min-h-screen bg-green-1 pb-28">
      <main className="mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6 sm:pt-4 space-y-5 sm:space-y-6">
        {/* Header */}
        <header>
          <h1 className="text-2xl sm:text-3xl font-black text-ink-primary tracking-tight leading-tight">
            Learn &amp; Play
          </h1>
          <p className="mt-1 text-sm font-semibold text-ink-secondary">
            Choose a game and test your knowledge.
          </p>
        </header>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search learning games..."
            aria-label="Search learning games"
            className="pl-10"
          />
        </div>

        {/* Category Filter Pills */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Game categories"
        >
          {LEARN_GAME_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={[
                  'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                  isActive
                    ? 'bg-green-6 text-white shadow-sm'
                    : 'bg-white text-ink-secondary border border-border-subtle hover:bg-surface-subtle hover:text-ink-primary',
                ].join(' ')}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Game Cards Grid */}
        {filteredGames.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-soft border border-border-subtle">
            <p className="text-base font-bold text-ink-primary">No matching games found</p>
            <p className="mt-1 text-xs font-medium text-ink-secondary">
              Try a different search term or switch back to &ldquo;All&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {filteredGames.map((game) => (
              <LearnGameCard
                key={game.id}
                game={game}
                isUnlocked={game.isFree || unlockedGameIds.includes(game.id)}
                onSelect={handleOpenSetup}
              />
            ))}
          </div>
        )}
      </main>

      {/* Slide-Up Game Setup & Configuration Sheet */}
      <GameSetupSheet
        game={setupGame}
        decks={decks}
        config={config}
        onUpdateConfig={handleUpdateConfig}
        onClose={() => setSetupGame(null)}
        onStartGame={handleStartGame}
      />
    </div>
  );
}
