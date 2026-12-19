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
 * Clearly identifiable mock study activity data anchored relative to today's date.
 * Replace with backend/API study history once available.
 */
export function createMockStudyActivity(
  today: Date = new Date(),
): Record<string, StudyDayActivity> {
  const presets: Array<{
    offsetDays: number;
    cardsReviewed: number;
    cardsMastered: number;
    decksStudied: string[];
    durationMinutes: number;
    sessionsCompleted: number;
  }> = [
    // Current 5-day consecutive streak ending today
    {
      offsetDays: 0,
      cardsReviewed: 18,
      cardsMastered: 6,
      decksStudied: ['Vocabulary Set 4', 'Cell Division'],
      durationMinutes: 22,
      sessionsCompleted: 2,
    },
    {
      offsetDays: -1,
      cardsReviewed: 32,
      cardsMastered: 11,
      decksStudied: ['Cell Division', 'Organic Compounds'],
      durationMinutes: 35,
      sessionsCompleted: 3,
    },
    {
      offsetDays: -2,
      cardsReviewed: 24,
      cardsMastered: 8,
      decksStudied: ['World War II'],
      durationMinutes: 26,
      sessionsCompleted: 2,
    },
    {
      offsetDays: -3,
      cardsReviewed: 12,
      cardsMastered: 4,
      decksStudied: ['Vocabulary Set 4'],
      durationMinutes: 14,
      sessionsCompleted: 1,
    },
    {
      offsetDays: -4,
      cardsReviewed: 29,
      cardsMastered: 10,
      decksStudied: ['Organic Compounds', 'Cell Division'],
      durationMinutes: 31,
      sessionsCompleted: 2,
    },
    // Earlier study sessions in current & previous month
    {
      offsetDays: -7,
      cardsReviewed: 20,
      cardsMastered: 7,
      decksStudied: ['World War II'],
      durationMinutes: 19,
      sessionsCompleted: 2,
    },
    {
      offsetDays: -8,
      cardsReviewed: 35,
      cardsMastered: 14,
      decksStudied: ['Vocabulary Set 4', 'Organic Compounds'],
      durationMinutes: 40,
      sessionsCompleted: 3,
    },
    {
      offsetDays: -11,
      cardsReviewed: 10,
      cardsMastered: 3,
      decksStudied: ['Cell Division'],
      durationMinutes: 11,
      sessionsCompleted: 1,
    },
    {
      offsetDays: -14,
      cardsReviewed: 26,
      cardsMastered: 9,
      decksStudied: ['Vocabulary Set 4'],
      durationMinutes: 25,
      sessionsCompleted: 2,
    },
    {
      offsetDays: -18,
      cardsReviewed: 15,
      cardsMastered: 5,
      decksStudied: ['World War II', 'Cell Division'],
      durationMinutes: 18,
      sessionsCompleted: 1,
    },
    {
      offsetDays: -22,
      cardsReviewed: 30,
      cardsMastered: 12,
      decksStudied: ['Organic Compounds'],
      durationMinutes: 33,
      sessionsCompleted: 3,
    },
    {
      offsetDays: -27,
      cardsReviewed: 14,
      cardsMastered: 4,
      decksStudied: ['Vocabulary Set 4'],
      durationMinutes: 16,
      sessionsCompleted: 1,
    },
    {
      offsetDays: -33,
      cardsReviewed: 28,
      cardsMastered: 10,
      decksStudied: ['Cell Division', 'World War II'],
      durationMinutes: 29,
      sessionsCompleted: 2,
    },
  ];

  const map: Record<string, StudyDayActivity> = {};
  for (const item of presets) {
    const key = toDateKey(addDays(today, item.offsetDays));
    map[key] = {
      date: key,
      cardsReviewed: item.cardsReviewed,
      cardsMastered: item.cardsMastered,
      decksStudied: item.decksStudied,
      durationMinutes: item.durationMinutes,
      sessionsCompleted: item.sessionsCompleted,
    };
  }
  return map;
}

/**
 * Clearly identifiable mock notifications for UI development.
 */
export const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Keep your 5-day streak alive!',
    message: 'Review 12 more cards today to complete your daily goal.',
    timeAgo: '15m ago',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Weakest deck ready for review',
    message: 'Vocabulary Set 4 has 21 cards due and is at 20% mastery.',
    timeAgo: '2h ago',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Milestone reached',
    message: 'You earned 240 study coins this week. Great consistency!',
    timeAgo: 'Yesterday',
    read: true,
  },
];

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
  decks: StudyDeck[],
  today: Date = new Date(),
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
    // Fall back to initial sample schedules if storage is unavailable
  }

  const primaryDeck = decks[0];
  const secondaryDeck = decks[2] ?? decks[0];
  if (!primaryDeck) return [];

  const initial: StudySchedule[] = [
    {
      id: 'sched-seed-1',
      userId,
      title: 'Evening Vocab Sprint',
      date: toDateKey(today),
      time: '19:30',
      deckId: primaryDeck.id,
      status: 'upcoming',
      createdAt: today.toISOString(),
    },
    {
      id: 'sched-seed-2',
      userId,
      title: 'Biology Quiz Prep',
      date: toDateKey(addDays(today, 2)),
      time: '17:00',
      deckId: secondaryDeck.id,
      status: 'upcoming',
      createdAt: today.toISOString(),
    },
    {
      id: 'sched-seed-3',
      userId,
      title: 'Quick Cell Review',
      date: toDateKey(addDays(today, -1)),
      time: '18:00',
      deckId: secondaryDeck.id,
      status: 'completed',
      createdAt: addDays(today, -2).toISOString(),
    },
  ];

  saveStudySchedules(userId, initial);
  return initial;
}

export function saveStudySchedules(userId: string, schedules: StudySchedule[]): void {
  const storageKey = `${SCHEDULE_STORAGE_PREFIX}${userId.toLowerCase()}`;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(schedules));
  } catch {
    // Ignore quota/storage errors in restricted environments
  }
}
