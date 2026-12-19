import type {
  GameOption,
  ManualCardDraft,
  StudyDeck,
  StudyStatsData,
  UploadedFilePreview,
} from '../types/study';

export const INITIAL_STUDY_STATS: StudyStatsData = {
  greeting: 'Ready to review?',
  userName: 'Student',
  streakDays: 0,
  points: 0,
  dailyGoalCompleted: 0,
  dailyGoalTarget: 30,
  activeDeckId: '',
};

export const GAME_OPTIONS: GameOption[] = [
  {
    id: 'flashcards',
    title: 'Flashcards & Recall',
    description: 'Flip cards and fill in the blank',
  },
  {
    id: 'lane-runner',
    title: 'Lane Runner',
    description: 'Dash into the right answer',
  },
  {
    id: 'word-rescue',
    title: 'Word Rescue',
    description: 'Guess the letters, save the day',
  },
  {
    id: 'speed-match',
    title: 'Speed Match',
    description: 'Pair terms before time runs out',
  },
];

export const SAMPLE_PASTE_NOTES = '';

export const INITIAL_UPLOADED_FILE: UploadedFilePreview | null = null;

export const INITIAL_MANUAL_CARDS: ManualCardDraft[] = [
  { id: 'draft-1', question: '', answer: '' },
];

export const INITIAL_DECKS: StudyDeck[] = [];

export function getDeckMetrics(deck: StudyDeck) {
  const actualTotal = deck.cards.length;
  const actualDue = deck.cards.filter((c) => c.status === 'due').length;
  const actualMastered = deck.cards.filter((c) => c.status === 'mastered').length;

  const totalCards = deck.totalCardsOverride ?? actualTotal;
  const dueCards = deck.dueCardsOverride ?? actualDue;
  const masteryPercent =
    deck.masteryPercentOverride ??
    (actualTotal > 0 ? Math.round((actualMastered / actualTotal) * 100) : 0);

  return { totalCards, dueCards, masteryPercent };
}
