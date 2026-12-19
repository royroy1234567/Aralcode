import type { AppSettings, ThemePreference } from '../types/settings';

const SETTINGS_STORAGE_PREFIX = 'aralcade_settings_v1_';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  email: 'alex@aralcade.app',
  avatarDataUrl: null,
  theme: 'light',
  notifications: {
    studyReminders: true,
    scheduleReminders: true,
    dailyGoals: true,
    coinRewards: true,
    gameAchievements: true,
    announcements: false,
  },
  studyPreferences: {
    defaultGameId: 'flashcard-review',
    dailyGoalTarget: 30,
    shuffleByDefault: true,
    soundEffects: true,
    gameAnimations: true,
    hapticFeedback: true,
  },
};

export function loadAppSettings(userId: string): AppSettings {
  const key = `${SETTINGS_STORAGE_PREFIX}${userId.toLowerCase()}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      return {
        email: parsed.email ?? DEFAULT_APP_SETTINGS.email,
        avatarDataUrl: parsed.avatarDataUrl ?? null,
        theme: parsed.theme ?? DEFAULT_APP_SETTINGS.theme,
        notifications: {
          ...DEFAULT_APP_SETTINGS.notifications,
          ...(parsed.notifications ?? {}),
        },
        studyPreferences: {
          ...DEFAULT_APP_SETTINGS.studyPreferences,
          ...(parsed.studyPreferences ?? {}),
        },
      };
    }
  } catch {
    // Fallback to defaults
  }
  return { ...DEFAULT_APP_SETTINGS };
}

export function saveAppSettings(userId: string, settings: AppSettings): void {
  const key = `${SETTINGS_STORAGE_PREFIX}${userId.toLowerCase()}`;
  try {
    window.localStorage.setItem(key, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearUserLocalData(userId: string): void {
  const suffix = userId.toLowerCase();
  try {
    window.localStorage.removeItem(`${SETTINGS_STORAGE_PREFIX}${suffix}`);
    window.localStorage.removeItem(`aralcade_wallet_v1_${suffix}`);
    window.localStorage.removeItem(`aralcade_study_schedules_v1_${suffix}`);
  } catch {
    // Ignore storage errors
  }
}

export function applyThemeToDocument(theme: ThemePreference): void {
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;
  root.setAttribute('data-theme', resolved);
}
