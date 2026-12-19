import type { AppNotification, StudyDayActivity, StudyDeck, StudySchedule } from '../types/study';

/**
 * Formats a local Date into a YYYY-MM-DD key without UTC timezone drift.
 */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(base: Date, deltaDays: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + deltaDays);
  return d;
}

/**
 * Returns 0..3 activity intensity level for calendar heat shading.
 */
export function getActivityIntensity(activity?: StudyDayActivity): 0 | 1 | 2 | 3 {
  if (!activity || activity.cardsReviewed <= 0) return 0;
  if (activity.cardsReviewed < 15) return 1;
  if (activity.cardsReviewed < 28) return 2;
  return 3;
}

/**
 * Computes consecutive study days ending today (or yesterday if not yet studied today).
 */
export function calculateCurrentStreak(
  activityMap: Record<string, StudyDayActivity>,
  today: Date = new Date(),
): { count: number; streakDates: Set<string> } {
  const streakDates = new Set<string>();
  const todayKey = toDateKey(today);
  const startOffset = activityMap[todayKey]?.cardsReviewed ? 0 : -1;

  let count = 0;
  for (let offset = startOffset; offset >= -365; offset--) {
    const key = toDateKey(addDays(today, offset));
    const entry = activityMap[key];
    if (entry && entry.cardsReviewed > 0) {
      streakDates.add(key);
      count += 1;
    } else {
      break;
    }
  }

  return { count, streakDates };
}

/**
 * Initial empty study activity map (hydrated from Supabase for signed-in users).
 */
export function createMockStudyActivity(): Record<string, StudyDayActivity> {
  return {};
}

export const MOCK_NOTIFICATIONS: AppNotification[] = [];

const SCHEDULE_STORAGE_PREFIX = 'aralcade_study_schedules_v1_';

export function formatTimeLabel(time24: string): string {
  const [hourStr, minuteStr] = time24.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time24;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}

export function loadStudySchedules(
  userId: string,
  _decks: StudyDeck[],
): StudySchedule[] {
  const storageKey = `${SCHEDULE_STORAGE_PREFIX}${userId.toLowerCase()}`;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as StudySchedule[];
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }

  return [];
}

export function saveStudySchedules(userId: string, schedules: StudySchedule[]): void {
  const storageKey = `${SCHEDULE_STORAGE_PREFIX}${userId.toLowerCase()}`;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(schedules));
  } catch {
    // Ignore quota/storage errors in restricted environments
  }
}
