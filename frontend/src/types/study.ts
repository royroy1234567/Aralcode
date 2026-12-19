export type CardStatus = 'due' | 'learning' | 'mastered';

export type DeckSortOption = 'most-due' | 'least-mastered' | 'alphabetical' | 'most-cards';

export type ImporterTabId = 'paste' | 'upload' | 'manual';

export type DeckTabId = 'all' | 'review';

export type NavTabId = 'home' | 'learn' | 'decks' | 'profile';

export type GameModeId = 'flashcards' | 'lane-runner' | 'word-rescue' | 'speed-match';

export type CardCountOption = 10 | 20 | 30;

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  wrongAnswers: string[];
  status: CardStatus;
  /** Distinguishes manually entered Term/Definition cards without altering game structures */
  source?: 'manual';
}

export interface StudyDeck {
  id: string;
  title: string;
  category: string;
  cards: Flashcard[];
  /** Optional display overrides when mock deck represents a larger set than sample cards */
  totalCardsOverride?: number;
  dueCardsOverride?: number;
  masteryPercentOverride?: number;
  lastStudied?: string;
}

export interface StudyStatsData {
  greeting: string;
  userName: string;
  streakDays: number;
  points: number;
  dailyGoalCompleted: number;
  dailyGoalTarget: number;
  activeDeckId: string;
}

export interface StudyDayActivity {
  /** ISO local date key: YYYY-MM-DD */
  date: string;
  cardsReviewed: number;
  cardsMastered: number;
  decksStudied: string[];
  durationMinutes: number;
  sessionsCompleted: number;
}

export type ScheduleStatus = 'upcoming' | 'completed';

export interface StudySchedule {
  id: string;
  userId: string;
  title: string;
  /** ISO local date: YYYY-MM-DD */
  date: string;
  /** 24h time string: HH:mm */
  time: string;
  deckId: string;
  status: ScheduleStatus;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
}

export interface UploadedFilePreview {
  name: string;
  typeLabel: 'PDF' | 'JPG' | 'PNG';
  sizeBytes: number;
  pages?: number;
  status: 'ready';
}

export interface ManualCardDraft {
  id: string;
  question: string;
  answer: string;
}

export interface GameOption {
  id: GameModeId;
  title: string;
  description: string;
}
