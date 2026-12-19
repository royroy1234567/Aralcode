import type { LearnGameId } from './learn';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface NotificationSettings {
  studyReminders: boolean;
  scheduleReminders: boolean;
  dailyGoals: boolean;
  coinRewards: boolean;
  gameAchievements: boolean;
  announcements: boolean;
}

export interface StudyPreferencesSettings {
  defaultGameId: LearnGameId;
  dailyGoalTarget: number;
  shuffleByDefault: boolean;
  soundEffects: boolean;
  gameAnimations: boolean;
  hapticFeedback: boolean;
}

export interface AppSettings {
  email: string;
  avatarDataUrl: string | null;
  theme: ThemePreference;
  notifications: NotificationSettings;
  studyPreferences: StudyPreferencesSettings;
}
