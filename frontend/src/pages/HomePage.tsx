import { useEffect, useMemo, useState } from 'react';
import type {
  StudyDayActivity,
  StudyDeck,
  StudySchedule,
  StudyStatsData,
} from '../types/study';
import type { GameConfig, GameSessionResult, LearnGameId, LearnGameMeta } from '../types/learn';
import { getDeckMetrics } from '../data/mockData';
import { toDateKey } from '../data/mockActivityData';
import { createDefaultGameConfig, LEARN_GAMES } from '../data/learnGames';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { DailyGoalCard } from '../components/dashboard/DailyGoalCard';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { DayActivitySummary } from '../components/dashboard/DayActivitySummary';
import { RecentDecksSection } from '../components/dashboard/RecentDecksSection';
import { ScheduleListSheet } from '../components/dashboard/ScheduleListSheet';
import { StudyActivityCalendar } from '../components/dashboard/StudyActivityCalendar';
import {
  StudyScheduleSheet,
  type StudyScheduleDraft,
} from '../components/dashboard/StudyScheduleSheet';
import { DeckStudySheet } from '../components/deck/DeckStudySheet';
import { GameResultsView } from '../components/learn/GameResultsView';
import { GameSessionRunner } from '../components/learn/GameSessionRunner';
import { GameSetupSheet } from '../components/learn/GameSetupSheet';

export interface HomePageProps {
  stats: StudyStatsData;
  decks: StudyDeck[];
  activityByDate: Record<string, StudyDayActivity>;
  schedules: StudySchedule[];
  unlockedGameIds: LearnGameId[];
  streakCount: number;
  streakDates: Set<string>;
  onSaveSchedule: (draft: StudyScheduleDraft) => void;
  onDeleteSchedule: (scheduleId: string) => void;
  onCompleteSchedule: (scheduleId: string) => void;
  onRequestUnlockGame: (game: LearnGameMeta) => void;
  onGameComplete: (result: GameSessionResult, sessionId: string) => number;
  onActiveGameChange?: (isActive: boolean) => void;
  onContinueLastDeck: (deckId: string) => void;
  onSelectDeck: (deckId: string) => void;
  onViewAllDecks: () => void;
}

type HomeReviewStage = 'home' | 'loading' | 'playing' | 'results';

export function HomePage({
  stats,
  decks,
  activityByDate,
  schedules,
  unlockedGameIds,
  streakCount,
  streakDates,
  onSaveSchedule,
  onDeleteSchedule,
  onCompleteSchedule,
  onRequestUnlockGame,
  onGameComplete,
  onActiveGameChange,
  onContinueLastDeck,
  onSelectDeck,
  onViewAllDecks,
}: HomePageProps) {
  const [today] = useState<Date>(() => new Date());
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [viewedMonth, setViewedMonth] = useState<Date>(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [isActivitySheetOpen, setIsActivitySheetOpen] = useState(false);

  // Schedule creation / editing / browsing state
  const [isScheduleSheetOpen, setIsScheduleSheetOpen] = useState(false);
  const [scheduleInitialDate, setScheduleInitialDate] = useState<string>(todayKey);
  const [editingSchedule, setEditingSchedule] = useState<StudySchedule | null>(null);
  const [isScheduleListOpen, setIsScheduleListOpen] = useState(false);

  // Scheduled Review -> Game Mode -> Gameplay flow state
  const [activeReviewSchedule, setActiveReviewSchedule] = useState<StudySchedule | null>(null);
  const [isStudyModeSheetOpen, setIsStudyModeSheetOpen] = useState(false);
  const [setupGame, setSetupGame] = useState<LearnGameMeta | null>(null);
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [reviewStage, setReviewStage] = useState<HomeReviewStage>('home');
  const [sessionKey, setSessionKey] = useState(0);
  const [sessionId, setSessionId] = useState('');
  const [lastResult, setLastResult] = useState<GameSessionResult | null>(null);

  useEffect(() => {
    if (reviewStage !== 'loading') return;
    const timer = window.setTimeout(() => {
      setSessionKey((k) => k + 1);
      setReviewStage('playing');
    }, 520);
    return () => window.clearTimeout(timer);
  }, [reviewStage]);

  useEffect(() => {
    return () => {
      onActiveGameChange?.(false);
    };
  }, [onActiveGameChange]);

  const lastUsedDeck = useMemo(
    () => decks.find((d) => d.id === stats.activeDeckId) ?? decks[0] ?? null,
    [decks, stats.activeDeckId],
  );

  const lastUsedMetrics = lastUsedDeck ? getDeckMetrics(lastUsedDeck) : null;

  const selectedDateSchedules = useMemo(
    () =>
      selectedDateKey
        ? schedules
            .filter((s) => s.date === selectedDateKey)
            .sort((a, b) => a.time.localeCompare(b.time))
        : [],
    [schedules, selectedDateKey],
  );

  const activeReviewDeck = useMemo(
    () =>
      activeReviewSchedule
        ? decks.find((d) => d.id === activeReviewSchedule.deckId) ?? null
        : null,
    [decks, activeReviewSchedule],
  );

  const handleSelectCalendarDate = (dateKey: string) => {
    setSelectedDateKey(dateKey);
    setIsActivitySheetOpen(true);
  };

  const handleOpenCreateSchedule = (prefillDate?: string) => {
    setIsActivitySheetOpen(false);
    setIsScheduleListOpen(false);
    setEditingSchedule(null);
    setScheduleInitialDate(prefillDate ?? selectedDateKey ?? todayKey);
    setIsScheduleSheetOpen(true);
  };

  const handleEditSchedule = (schedule: StudySchedule) => {
    setIsActivitySheetOpen(false);
    setIsScheduleListOpen(false);
    setEditingSchedule(schedule);
    setScheduleInitialDate(schedule.date);
    setIsScheduleSheetOpen(true);
  };

  const handleStartScheduledReview = (schedule: StudySchedule) => {
    setIsActivitySheetOpen(false);
    setIsScheduleListOpen(false);
    setActiveReviewSchedule(schedule);
    setIsStudyModeSheetOpen(true);
  };

  const handleChooseStudyMode = (game: LearnGameMeta) => {
    if (!activeReviewDeck) return;
    setIsStudyModeSheetOpen(false);
    setSetupGame(game);
    setGameConfig(createDefaultGameConfig(game.id, activeReviewDeck.id));
  };

  const handleStartScheduledGame = () => {
    if (!gameConfig || !activeReviewDeck) return;
    setSetupGame(null);
    setSessionId(`sched-${activeReviewDeck.id}-${gameConfig.gameId}-${Date.now()}`);
    onActiveGameChange?.(true);
    setReviewStage('loading');
  };

  const handleFinishScheduledGame = (result: GameSessionResult) => {
    const coinsEarned = onGameComplete(result, sessionId);
    setLastResult({ ...result, coinsEarned });
    setReviewStage('results');
    if (activeReviewSchedule) {
      onCompleteSchedule(activeReviewSchedule.id);
    }
  };

  const handleExitScheduledGame = () => {
    onActiveGameChange?.(false);
    setReviewStage('home');
    setLastResult(null);
  };

  const handleChooseAnotherScheduledGame = () => {
    onActiveGameChange?.(false);
    setReviewStage('home');
    setLastResult(null);
    setIsStudyModeSheetOpen(true);
  };

  if (reviewStage === 'loading' && gameConfig) {
    const gameTitle = LEARN_GAMES.find((g) => g.id === gameConfig.gameId)?.title ?? 'your game';
    return <LoadingScreen message={`Preparing ${gameTitle}…`} />;
  }

  if (reviewStage === 'playing' && gameConfig && activeReviewDeck) {
    return (
      <GameSessionRunner
        sessionKey={sessionKey}
        config={gameConfig}
        deck={activeReviewDeck}
        onComplete={handleFinishScheduledGame}
        onExit={handleExitScheduledGame}
      />
    );
  }

  if (reviewStage === 'results' && lastResult) {
    return (
      <GameResultsView
        result={lastResult}
        onPlayAgain={() => {
          setSessionId(`sched-${activeReviewDeck?.id ?? 'deck'}-${gameConfig?.gameId ?? 'game'}-${Date.now()}`);
          setSessionKey((k) => k + 1);
          setReviewStage('playing');
        }}
        onChooseAnotherGame={handleChooseAnotherScheduledGame}
        onReturnToLearn={handleExitScheduledGame}
      />
    );
  }

  return (
    <div className="min-h-screen bg-green-1 pb-28">
      <main className="mx-auto w-full max-w-5xl px-4 pt-3 sm:px-6 sm:pt-4 space-y-5 sm:space-y-6">
        {/* 1. Greeting Header */}
        <DashboardHeader greeting={stats.greeting} userName={stats.userName} />

        {/* 2. Daily Goal Card */}
        {lastUsedDeck && lastUsedMetrics && (
          <DailyGoalCard
            completed={stats.dailyGoalCompleted}
            target={stats.dailyGoalTarget}
            deckTitle={lastUsedDeck.title}
            deckMastery={lastUsedMetrics.masteryPercent}
            onContinue={() => onContinueLastDeck(lastUsedDeck.id)}
          />
        )}

        {/* 3. Study Activity Calendar (with Study Schedules) */}
        <StudyActivityCalendar
          activityByDate={activityByDate}
          schedules={schedules}
          selectedDateKey={isActivitySheetOpen ? selectedDateKey : null}
          onSelectDate={handleSelectCalendarDate}
          viewedMonth={viewedMonth}
          onChangeMonth={setViewedMonth}
          todayKey={todayKey}
          streakCount={streakCount}
          streakDates={streakDates}
          onOpenCreateSchedule={() => handleOpenCreateSchedule(todayKey)}
          onOpenScheduleList={() => setIsScheduleListOpen(true)}
        />

        {/* 4. Recent Decks */}
        <RecentDecksSection
          decks={decks}
          maxItems={2}
          onSelectDeck={onSelectDeck}
          onViewAll={onViewAllDecks}
        />
      </main>

      {/* Slide-up Study Details Sheet (Scheduled Plans + Study Activity) */}
      <DayActivitySummary
        isOpen={isActivitySheetOpen}
        onClose={() => setIsActivitySheetOpen(false)}
        dateKey={selectedDateKey}
        todayKey={todayKey}
        isToday={selectedDateKey === todayKey}
        activity={selectedDateKey ? activityByDate[selectedDateKey] : undefined}
        schedules={selectedDateSchedules}
        decks={decks}
        onAddScheduleForDate={handleOpenCreateSchedule}
        onStartScheduledReview={handleStartScheduledReview}
        onEditSchedule={handleEditSchedule}
        onDeleteSchedule={onDeleteSchedule}
      />

      {/* Create / Edit Study Schedule Sheet */}
      <StudyScheduleSheet
        key={editingSchedule?.id ?? `new-${scheduleInitialDate}-${isScheduleSheetOpen}`}
        isOpen={isScheduleSheetOpen}
        decks={decks}
        initialDate={scheduleInitialDate}
        editingSchedule={editingSchedule}
        onClose={() => {
          setIsScheduleSheetOpen(false);
          setEditingSchedule(null);
        }}
        onSave={onSaveSchedule}
      />

      {/* Browse All Upcoming / Completed Study Plans Sheet */}
      <ScheduleListSheet
        isOpen={isScheduleListOpen}
        onClose={() => setIsScheduleListOpen(false)}
        schedules={schedules}
        decks={decks}
        todayKey={todayKey}
        onCreateNew={() => handleOpenCreateSchedule(todayKey)}
        onStartReview={handleStartScheduledReview}
        onEdit={handleEditSchedule}
        onDelete={onDeleteSchedule}
      />

      {/* Existing Learn & Play Mode Selection Sheet (auto-bound to scheduled deck) */}
      <DeckStudySheet
        isOpen={isStudyModeSheetOpen && Boolean(activeReviewDeck)}
        deckTitle={activeReviewDeck?.title ?? ''}
        unlockedGameIds={unlockedGameIds}
        onClose={() => setIsStudyModeSheetOpen(false)}
        onSelectGame={handleChooseStudyMode}
        onSelectLockedGame={(game) => {
          setIsStudyModeSheetOpen(false);
          onRequestUnlockGame(game);
        }}
      />

      {/* Existing Game Setup Sheet (locked to scheduled deck) */}
      <GameSetupSheet
        game={setupGame}
        decks={activeReviewDeck ? [activeReviewDeck] : decks}
        lockedDeck={activeReviewDeck}
        config={gameConfig}
        onUpdateConfig={(patch) =>
          setGameConfig((prev) =>
            prev ? { ...prev, ...patch, deckId: activeReviewDeck?.id ?? prev.deckId } : prev,
          )
        }
        onClose={() => setSetupGame(null)}
        onStartGame={handleStartScheduledGame}
      />
    </div>
  );
}
