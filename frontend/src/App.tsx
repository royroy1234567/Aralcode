import { useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { signOutCurrentUser } from './services/authService';
import {
  deleteScheduleInSupabase,
  fetchUserSchedules,
  fetchUserStudyActivity,
  recordStudySessionInSupabase,
  saveScheduleInSupabase,
  updateScheduleStatusInSupabase,
} from './services/activityScheduleService';
import {
  addCardsToDeckInSupabase,
  createDeckWithCardsInSupabase,
  fetchUserDecksWithCards,
  touchDeckLastStudiedInSupabase,
  updateCardInSupabase,
} from './services/deckService';
import {
  fetchProfileAndSettings,
  upsertProfileInSupabase,
  upsertSettingsInSupabase,
} from './services/profileService';
import {
  awardSessionCoinsInSupabase,
  fetchUserWalletFromSupabase,
  unlockGameInSupabase,
} from './services/walletService';
import type {
  AppNotification,
  DeckSortOption,
  DeckTabId,
  Flashcard,
  NavTabId,
  StudyDayActivity,
  StudyDeck,
  StudySchedule,
  StudyStatsData,
} from './types/study';
import type { GameSessionResult, LearnGameMeta } from './types/learn';
import type { AppSettings } from './types/settings';
import { INITIAL_DECKS, INITIAL_STUDY_STATS } from './data/mockData';
import {
  awardSessionCoinsAtomically,
  loadUserWallet,
  unlockGameAtomically,
  type UserCoinWallet,
} from './data/coinService';
import {
  applyThemeToDocument,
  clearUserLocalData,
  loadAppSettings,
  saveAppSettings,
} from './data/settingsService';
import {
  calculateCurrentStreak,
  createMockStudyActivity,
  loadStudySchedules,
  MOCK_NOTIFICATIONS,
  saveStudySchedules,
  toDateKey,
} from './data/mockActivityData';
import type { StudyScheduleDraft } from './components/dashboard/StudyScheduleSheet';
import { AppTopBar } from './components/common/AppTopBar';
import { BottomNav } from './components/common/BottomNav';
import { LoadingScreen } from './components/common/LoadingScreen';
import { Toast, type ToastMessage } from './components/common/Toast';
import { NoteImporter } from './components/importer/NoteImporter';
import { UnlockGameModal } from './components/learn/UnlockGameModal';
import { AllCardsPage } from './pages/AllCardsPage';
import { DeckHubPage } from './pages/DeckHubPage';
import { DecksPage } from './pages/DecksPage';
import { HomePage } from './pages/HomePage';
import { LandingPage } from './pages/LandingPage';
import { LearnPage } from './pages/LearnPage';
import { LoginPage } from './pages/LoginPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';

type AuthView = 'landing' | 'onboarding' | 'login' | 'register' | 'app';

export function App() {
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [initialProgress, setInitialProgress] = useState(25);
  const [authView, setAuthView] = useState<AuthView>('landing');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [onboardingStartStep, setOnboardingStartStep] = useState(0);
  const [stats, setStats] = useState<StudyStatsData>(INITIAL_STUDY_STATS);
  const [decks, setDecks] = useState<StudyDeck[]>(INITIAL_DECKS);
  const [activityByDate, setActivityByDate] = useState<Record<string, StudyDayActivity>>(() =>
    createMockStudyActivity(),
  );
  const [schedules, setSchedules] = useState<StudySchedule[]>(() =>
    loadStudySchedules(INITIAL_STUDY_STATS.userName, INITIAL_DECKS),
  );
  const [wallet, setWallet] = useState<UserCoinWallet>(() =>
    loadUserWallet(INITIAL_STUDY_STATS.userName, INITIAL_STUDY_STATS.points),
  );
  const [appSettings, setAppSettings] = useState<AppSettings>(() =>
    loadAppSettings(INITIAL_STUDY_STATS.userName),
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [unlockModalGame, setUnlockModalGame] = useState<LearnGameMeta | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [sortBy, setSortBy] = useState<DeckSortOption>('most-due');
  const [activeNav, setActiveNav] = useState<NavTabId>('home');
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [deckTab, setDeckTab] = useState<DeckTabId>('review');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isImporterOpen, setIsImporterOpen] = useState(false);
  const [isPlayingGame, setIsPlayingGame] = useState(false);

  const selectedDeck = decks.find((d) => d.id === selectedDeckId) ?? null;

  useEffect(() => {
    if (!isInitialLoading) return;

    const midTimer = window.setTimeout(() => setInitialProgress(68), 220);
    const almostTimer = window.setTimeout(() => setInitialProgress(100), 540);
    const doneTimer = window.setTimeout(() => setIsInitialLoading(false), 760);

    return () => {
      window.clearTimeout(midTimer);
      window.clearTimeout(almostTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isInitialLoading]);

  useEffect(() => {
    if (!supabase) return;
    let isMounted = true;

    const hydrateSignedInUser = async (user: User) => {
      const [hydrated, decksResult, activityResult, schedulesResult, walletResult] =
        await Promise.all([
          fetchProfileAndSettings(user),
          fetchUserDecksWithCards(user.id),
          fetchUserStudyActivity(user.id),
          fetchUserSchedules(user.id),
          fetchUserWalletFromSupabase(user.id),
        ]);
      if (!isMounted) return;

      if (hydrated) {
        const todayKey = toDateKey(new Date());
        const todayReviewed = !activityResult.error
          ? (activityResult.activityByDate[todayKey]?.cardsReviewed ?? 0)
          : 0;

        setStats((prev) => ({
          ...prev,
          userName: hydrated.displayName,
          dailyGoalCompleted: !activityResult.error ? todayReviewed : prev.dailyGoalCompleted,
          activeDeckId:
            !decksResult.error && decksResult.decks.length > 0
              ? decksResult.decks[0].id
              : prev.activeDeckId,
        }));
        setAppSettings(hydrated.settings);
        saveAppSettings(hydrated.displayName, hydrated.settings);
      }

      if (!decksResult.error) {
        setDecks(decksResult.decks);
      }
      if (!activityResult.error) {
        setActivityByDate(activityResult.activityByDate);
      }
      if (!schedulesResult.error) {
        setSchedules(schedulesResult.schedules);
      }
      if (!walletResult.error && walletResult.wallet) {
        setWallet(walletResult.wallet);
      }

      setAuthView('app');
    };

    void supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      const user = data.session?.user ?? null;
      setAuthUser(user);
      if (user) {
        void hydrateSignedInUser(user);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!isMounted) return;
      const user = session?.user ?? null;
      setAuthUser(user);
      if (user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        void hydrateSignedInUser(user);
      }
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    applyThemeToDocument(appSettings.theme);
    if (appSettings.theme !== 'system') return;

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => applyThemeToDocument('system');
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [appSettings.theme]);

  const { count: currentStreakCount, streakDates } = useMemo(
    () => calculateCurrentStreak(activityByDate),
    [activityByDate],
  );

  const syncedStats = useMemo<StudyStatsData>(
    () => ({
      ...stats,
      streakDays: currentStreakCount,
      points: wallet.balance,
      dailyGoalTarget: appSettings.studyPreferences.dailyGoalTarget,
    }),
    [stats, currentStreakCount, wallet.balance, appSettings.studyPreferences.dailyGoalTarget],
  );

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const handleSelectNav = (tab: NavTabId) => {
    setActiveNav(tab);
    setSelectedDeckId(null);
    setIsNotificationsOpen(false);
    setIsSettingsOpen(false);
    setIsPlayingGame(false);
  };

  const handleSelectDeck = (deckId: string) => {
    setSelectedDeckId(deckId);
    setDeckTab('review');
    setStats((prev) => ({ ...prev, activeDeckId: deckId }));
    if (authUser) {
      void touchDeckLastStudiedInSupabase(authUser.id, deckId);
    }
  };

  const handleBackFromDeck = () => {
    setSelectedDeckId(null);
  };

  const handleCreateDeck = (newDeck: StudyDeck) => {
    const tempId = newDeck.id;
    setDecks((prev) => [newDeck, ...prev]);
    setSelectedDeckId(tempId);
    setDeckTab('all');
    setStats((prev) => ({ ...prev, activeDeckId: tempId }));

    if (authUser) {
      void createDeckWithCardsInSupabase(authUser.id, newDeck).then(({ deck, error }) => {
        if (error || !deck) {
          if (error) showToast('error', `Could not sync deck: ${error}`);
          return;
        }
        setDecks((prev) => prev.map((d) => (d.id === tempId ? deck : d)));
        setSelectedDeckId((curr) => (curr === tempId ? deck.id : curr));
        setStats((prev) =>
          prev.activeDeckId === tempId ? { ...prev, activeDeckId: deck.id } : prev,
        );
      });
    }
  };

  const handleAddCardsToDeck = (deckId: string, newCards: Flashcard[]) => {
    if (newCards.length === 0) return;
    const tempIds = new Set(newCards.map((c) => c.id));

    setDecks((prev) =>
      prev.map((deck) => {
        if (deck.id !== deckId) return deck;
        const addedDue = newCards.filter((c) => c.status === 'due').length;
        return {
          ...deck,
          cards: [...newCards, ...deck.cards],
          totalCardsOverride:
            deck.totalCardsOverride !== undefined
              ? deck.totalCardsOverride + newCards.length
              : undefined,
          dueCardsOverride:
            deck.dueCardsOverride !== undefined
              ? deck.dueCardsOverride + addedDue
              : undefined,
        };
      }),
    );

    if (authUser) {
      void addCardsToDeckInSupabase(authUser.id, deckId, newCards).then(({ cards, error }) => {
        if (error) {
          showToast('error', `Could not save cards: ${error}`);
          return;
        }
        if (cards.length === 0) return;
        setDecks((prev) =>
          prev.map((deck) => {
            if (deck.id !== deckId) return deck;
            const remaining = deck.cards.filter((c) => !tempIds.has(c.id));
            return { ...deck, cards: [...cards, ...remaining] };
          }),
        );
      });
    }
  };

  const handleUpdateCard = (deckId: string, updatedCard: Flashcard) => {
    setDecks((prev) =>
      prev.map((deck) => {
        if (deck.id !== deckId) return deck;

        const previousCard = deck.cards.find((c) => c.id === updatedCard.id);
        const updatedCards = deck.cards.map((c) => (c.id === updatedCard.id ? updatedCard : c));

        // Keep override due count in sync if status toggled between due / non-due
        let dueCardsOverride = deck.dueCardsOverride;
        if (
          dueCardsOverride !== undefined &&
          previousCard &&
          previousCard.status !== updatedCard.status
        ) {
          if (previousCard.status === 'due' && updatedCard.status !== 'due') {
            dueCardsOverride = Math.max(0, dueCardsOverride - 1);
          } else if (previousCard.status !== 'due' && updatedCard.status === 'due') {
            dueCardsOverride = dueCardsOverride + 1;
          }
        }

        return {
          ...deck,
          cards: updatedCards,
          dueCardsOverride,
        };
      }),
    );

    if (authUser) {
      void updateCardInSupabase(authUser.id, updatedCard).then(({ error }) => {
        if (error) showToast('error', `Could not update card: ${error}`);
      });
    }
  };

  const showToast = (tone: ToastMessage['tone'], message: string) => {
    setToast({ id: `toast-${Date.now()}`, tone, message });
  };

  const handleConfirmUnlockGame = (game: LearnGameMeta) => {
    if (authUser) {
      void unlockGameInSupabase(game).then(async (res) => {
        if (!res.success) {
          showToast('error', res.error ?? 'Could not unlock game.');
          return;
        }
        const refreshed = await fetchUserWalletFromSupabase(authUser.id);
        if (refreshed.wallet) {
          setWallet(refreshed.wallet);
        }
        setUnlockModalGame(null);
        showToast('success', `${game.title} unlocked permanently! Ready to play.`);
      });
      return;
    }

    const attempt = unlockGameAtomically(wallet, game);
    if (!attempt.success) {
      showToast('error', attempt.error ?? 'Could not unlock game.');
      return;
    }
    setWallet(attempt.wallet);
    setUnlockModalGame(null);
    showToast('success', `${game.title} unlocked permanently! Ready to play.`);
  };

  const handleLearnGameComplete = (result: GameSessionResult, sessionId: string): number => {
    const reward = awardSessionCoinsAtomically(wallet, result, sessionId);
    setWallet(reward.wallet);

    if (reward.coinsAwarded > 0 && appSettings.notifications.coinRewards) {
      showToast('reward', `+${reward.coinsAwarded} coins earned for completing ${result.deckTitle}!`);
    } else if (reward.capped) {
      showToast('success', 'Daily coin reward limit reached. Great studying today!');
    }

    setStats((prev) => ({
      ...prev,
      activeDeckId: result.deckId,
      dailyGoalCompleted: Math.min(prev.dailyGoalTarget, prev.dailyGoalCompleted + result.totalCount),
    }));

    const todayKey = toDateKey(new Date());
    const addedMinutes = Math.max(1, Math.round(result.durationSeconds / 60));

    setActivityByDate((prev) => {
      const existing = prev[todayKey];
      const nextDecks = !(existing?.decksStudied ?? []).includes(result.deckTitle)
        ? [...(existing?.decksStudied ?? []), result.deckTitle]
        : (existing?.decksStudied ?? []);

      return {
        ...prev,
        [todayKey]: {
          date: todayKey,
          cardsReviewed: (existing?.cardsReviewed ?? 0) + result.totalCount,
          cardsMastered: (existing?.cardsMastered ?? 0) + result.correctCount,
          decksStudied: nextDecks,
          durationMinutes: (existing?.durationMinutes ?? 0) + addedMinutes,
          sessionsCompleted: (existing?.sessionsCompleted ?? 0) + 1,
        },
      };
    });

    if (authUser) {
      void recordStudySessionInSupabase(authUser.id, result, sessionId, todayKey);
      void awardSessionCoinsInSupabase(result, sessionId).then(async (serverReward) => {
        if (serverReward.error) return;
        const refreshed = await fetchUserWalletFromSupabase(authUser.id);
        if (refreshed.wallet) {
          setWallet(refreshed.wallet);
        }
      });
    }

    return reward.coinsAwarded;
  };

  const handleUpdateSettings = (updater: (prev: AppSettings) => AppSettings) => {
    setAppSettings((prev) => {
      const next = updater(prev);
      saveAppSettings(stats.userName, next);
      if (authUser) {
        void upsertSettingsInSupabase(authUser.id, next);
      }
      return next;
    });
  };

  const handleUpdateProfile = (data: {
    userName: string;
    email: string;
    avatarDataUrl: string | null;
  }) => {
    setStats((prev) => ({ ...prev, userName: data.userName }));
    setAppSettings((prev) => {
      const next = { ...prev, email: data.email, avatarDataUrl: data.avatarDataUrl };
      saveAppSettings(data.userName, next);
      return next;
    });
    if (authUser) {
      void upsertProfileInSupabase(authUser.id, {
        displayName: data.userName,
        email: data.email,
        avatarUrl: data.avatarDataUrl,
      });
    }
    showToast('success', 'Profile updated successfully.');
  };

  const handleLogOut = () => {
    void signOutCurrentUser();
    setAuthUser(null);
    setDecks(INITIAL_DECKS);
    setIsSettingsOpen(false);
    setSelectedDeckId(null);
    setIsNotificationsOpen(false);
    setAuthView('login');
    showToast('success', 'You have been logged out.');
  };

  const handleDeleteAccount = () => {
    void signOutCurrentUser();
    setAuthUser(null);
    clearUserLocalData(stats.userName);
    setIsSettingsOpen(false);
    setSelectedDeckId(null);
    setIsNotificationsOpen(false);
    setStats(INITIAL_STUDY_STATS);
    setWallet(loadUserWallet(INITIAL_STUDY_STATS.userName, INITIAL_STUDY_STATS.points));
    setAppSettings(loadAppSettings(INITIAL_STUDY_STATS.userName));
    setOnboardingStartStep(0);
    setAuthView('onboarding');
    showToast('success', 'Account data cleared.');
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSaveSchedule = (draft: StudyScheduleDraft) => {
    const tempId = draft.id ?? `sched-${Date.now()}`;
    setSchedules((prev) => {
      const next = draft.id
        ? prev.map((item) =>
            item.id === draft.id
              ? {
                  ...item,
                  title: draft.title,
                  date: draft.date,
                  time: draft.time,
                  deckId: draft.deckId,
                }
              : item,
          )
        : [
            ...prev,
            {
              id: tempId,
              userId: authUser?.id ?? stats.userName,
              title: draft.title,
              date: draft.date,
              time: draft.time,
              deckId: draft.deckId,
              status: 'upcoming' as const,
              createdAt: new Date().toISOString(),
            },
          ];
      saveStudySchedules(stats.userName, next);
      return next;
    });

    if (authUser) {
      void saveScheduleInSupabase(authUser.id, draft).then(({ schedule, error }) => {
        if (error || !schedule) {
          if (error) showToast('error', `Could not save schedule: ${error}`);
          return;
        }
        setSchedules((prev) =>
          prev.map((item) => (item.id === tempId ? schedule : item)),
        );
      });
    }
  };

  const handleDeleteSchedule = (scheduleId: string) => {
    setSchedules((prev) => {
      const next = prev.filter((item) => item.id !== scheduleId);
      saveStudySchedules(stats.userName, next);
      return next;
    });
    if (authUser) {
      void deleteScheduleInSupabase(authUser.id, scheduleId);
    }
  };

  const handleCompleteSchedule = (scheduleId: string) => {
    setSchedules((prev) => {
      const next = prev.map((item) =>
        item.id === scheduleId ? { ...item, status: 'completed' as const } : item,
      );
      saveStudySchedules(stats.userName, next);
      return next;
    });
    if (authUser) {
      void updateScheduleStatusInSupabase(authUser.id, scheduleId, 'completed');
    }
  };

  if (isInitialLoading) {
    return <LoadingScreen message="Loading your decks…" progress={initialProgress} />;
  }

  if (authView === 'landing') {
    return (
      <>
        <LandingPage
          onTryLiveDemo={() => {
            setInitialProgress(25);
            setIsInitialLoading(true);
            setAuthView('app');
          }}
          onDownloadApk={() =>
            showToast('success', 'Android APK download will be available when the mobile build is published.')
          }
          onInstallPwa={() =>
            showToast('success', 'Use your browser menu ("Add to Home Screen") to install Aralcade GO.')
          }
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  if (authView === 'onboarding') {
    return (
      <OnboardingPage
        key={`onboarding-${onboardingStartStep}`}
        initialStep={onboardingStartStep}
        onSkip={() => setAuthView('login')}
        onComplete={() => setAuthView('login')}
      />
    );
  }

  if (authView === 'login') {
    return (
      <LoginPage
        onBack={() => {
          setOnboardingStartStep(2);
          setAuthView('onboarding');
        }}
        onLogin={() => setAuthView('app')}
        onGoogleContinue={() => setAuthView('app')}
        onGoToRegister={() => setAuthView('register')}
      />
    );
  }

  if (authView === 'register') {
    return (
      <RegisterPage
        onBack={() => setAuthView('login')}
        onRegister={(fullName) => {
          if (fullName) {
            setStats((prev) => ({ ...prev, userName: fullName }));
          }
          setAuthView('app');
        }}
        onGoogleContinue={() => setAuthView('app')}
        onGoToLogin={() => setAuthView('login')}
      />
    );
  }

  const isViewingDeck = Boolean(selectedDeck && !isNotificationsOpen && !isSettingsOpen);
  const hideBottomNav = isViewingDeck || isPlayingGame || isSettingsOpen;

  return (
    <>
      {!isNotificationsOpen && !isSettingsOpen && (
        <AppTopBar
          points={syncedStats.points}
          unreadNotificationsCount={unreadNotificationsCount}
          onNotificationsClick={() => setIsNotificationsOpen(true)}
          onLogoClick={() => handleSelectNav('home')}
        />
      )}

      {isSettingsOpen ? (
        <SettingsPage
          userName={syncedStats.userName}
          settings={appSettings}
          onBack={() => setIsSettingsOpen(false)}
          onUpdateProfile={handleUpdateProfile}
          onUpdateSettings={handleUpdateSettings}
          onPasswordChanged={() => showToast('success', 'Password updated (preview).')}
          onLogOut={handleLogOut}
          onDeleteAccount={handleDeleteAccount}
        />
      ) : isNotificationsOpen ? (
        <NotificationsPage
          notifications={notifications}
          onBack={() => setIsNotificationsOpen(false)}
          onMarkAsRead={handleMarkNotificationRead}
          onMarkAllAsRead={handleMarkAllNotificationsRead}
        />
      ) : selectedDeck ? (
        deckTab === 'all' ? (
          <AllCardsPage
            deck={selectedDeck}
            unlockedGameIds={wallet.unlockedGameIds}
            onSwitchToReview={() => setDeckTab('review')}
            onBack={handleBackFromDeck}
            onUpdateCard={handleUpdateCard}
            onAddCards={handleAddCardsToDeck}
            onRequestUnlockGame={setUnlockModalGame}
            onGameComplete={handleLearnGameComplete}
          />
        ) : (
          <DeckHubPage
            deck={selectedDeck}
            activeTab={deckTab}
            unlockedGameIds={wallet.unlockedGameIds}
            onTabChange={setDeckTab}
            onBack={handleBackFromDeck}
            onUpdateCard={handleUpdateCard}
            onAddCards={handleAddCardsToDeck}
            onRequestUnlockGame={setUnlockModalGame}
            onGameComplete={handleLearnGameComplete}
          />
        )
      ) : activeNav === 'learn' ? (
        <LearnPage
          decks={decks}
          defaultDeckId={stats.activeDeckId}
          unlockedGameIds={wallet.unlockedGameIds}
          onRequestUnlockGame={setUnlockModalGame}
          onGameComplete={handleLearnGameComplete}
          onActiveGameChange={setIsPlayingGame}
        />
      ) : activeNav === 'decks' ? (
        <DecksPage
          decks={decks}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onSelectDeck={handleSelectDeck}
        />
      ) : activeNav === 'profile' ? (
        <ProfilePage
          stats={syncedStats}
          decks={decks}
          unlockedGameIds={wallet.unlockedGameIds}
          transactions={wallet.transactions}
          avatarDataUrl={appSettings.avatarDataUrl}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
      ) : (
        <HomePage
          stats={syncedStats}
          decks={decks}
          activityByDate={activityByDate}
          schedules={schedules}
          unlockedGameIds={wallet.unlockedGameIds}
          streakCount={currentStreakCount}
          streakDates={streakDates}
          onSaveSchedule={handleSaveSchedule}
          onDeleteSchedule={handleDeleteSchedule}
          onCompleteSchedule={handleCompleteSchedule}
          onRequestUnlockGame={setUnlockModalGame}
          onGameComplete={handleLearnGameComplete}
          onActiveGameChange={setIsPlayingGame}
          onContinueLastDeck={handleSelectDeck}
          onSelectDeck={handleSelectDeck}
          onViewAllDecks={() => handleSelectNav('decks')}
        />
      )}

      {!hideBottomNav && (
        <BottomNav
          activeTab={activeNav}
          onSelectTab={handleSelectNav}
          onAddClick={() => setIsImporterOpen(true)}
        />
      )}

      <NoteImporter
        isOpen={isImporterOpen}
        onClose={() => setIsImporterOpen(false)}
        onCreateDeck={handleCreateDeck}
      />

      <UnlockGameModal
        game={unlockModalGame}
        currentBalance={wallet.balance}
        onClose={() => setUnlockModalGame(null)}
        onConfirmUnlock={handleConfirmUnlockGame}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

export default App;
