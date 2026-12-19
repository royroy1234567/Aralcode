import type { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { DEFAULT_APP_SETTINGS } from '../data/settingsService';
import type {
  AppSettings,
  NotificationSettings,
  StudyPreferencesSettings,
  ThemePreference,
} from '../types/settings';

export interface HydratedProfileAndSettings {
  displayName: string;
  settings: AppSettings;
}

interface ProfileRow {
  id: string;
  display_name: string | null;
  email: string | null;
  avatar_url: string | null;
}

interface UserSettingsRow {
  user_id: string;
  theme: ThemePreference | null;
  notifications: Partial<NotificationSettings> | null;
  study_preferences: Partial<StudyPreferencesSettings> | null;
}

export function deriveDisplayNameFromUser(user: User): string {
  const metaName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined);
  if (metaName && metaName.trim()) return metaName.trim();
  if (user.email) return user.email.split('@')[0];
  return 'Student';
}

export async function fetchProfileAndSettings(
  user: User,
): Promise<HydratedProfileAndSettings | null> {
  if (!supabase) return null;

  const [profileRes, settingsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, email, avatar_url')
      .eq('id', user.id)
      .maybeSingle<ProfileRow>(),
    supabase
      .from('user_settings')
      .select('user_id, theme, notifications, study_preferences')
      .eq('user_id', user.id)
      .maybeSingle<UserSettingsRow>(),
  ]);

  const fallbackName = deriveDisplayNameFromUser(user);
  const profile = profileRes.data;
  const dbSettings = settingsRes.data;

  // If the tables haven't been created yet or query failed, fall back cleanly to auth user info
  const displayName = profile?.display_name?.trim() || fallbackName;
  const email = profile?.email || user.email || DEFAULT_APP_SETTINGS.email;
  const avatarDataUrl =
    profile?.avatar_url ?? (user.user_metadata?.avatar_url as string | undefined) ?? null;

  const settings: AppSettings = {
    email,
    avatarDataUrl,
    theme: dbSettings?.theme ?? DEFAULT_APP_SETTINGS.theme,
    notifications: {
      ...DEFAULT_APP_SETTINGS.notifications,
      ...(dbSettings?.notifications ?? {}),
    },
    studyPreferences: {
      ...DEFAULT_APP_SETTINGS.studyPreferences,
      ...(dbSettings?.study_preferences ?? {}),
    },
  };

  return { displayName, settings };
}

export async function upsertProfileInSupabase(
  userId: string,
  payload: { displayName: string; email: string; avatarUrl: string | null },
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null };

  const { error } = await supabase.from('profiles').upsert(
    {
      id: userId,
      display_name: payload.displayName.trim() || 'Student',
      email: payload.email.trim(),
      avatar_url: payload.avatarUrl,
    },
    { onConflict: 'id' },
  );

  return { error: error ? error.message : null };
}

export async function upsertSettingsInSupabase(
  userId: string,
  settings: AppSettings,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null };

  const { error } = await supabase.from('user_settings').upsert(
    {
      user_id: userId,
      theme: settings.theme,
      notifications: settings.notifications,
      study_preferences: settings.studyPreferences,
    },
    { onConflict: 'user_id' },
  );

  return { error: error ? error.message : null };
}
