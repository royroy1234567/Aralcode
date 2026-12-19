import type { GameOption, ManualCardDraft, StudyDeck, StudyStatsData, UploadedFilePreview } from '../types/study';

export const INITIAL_STUDY_STATS: StudyStatsData = {
  greeting: 'Good evening',
  userName: 'Alex',
  streakDays: 5,
  points: 240,
  dailyGoalCompleted: 18,
  dailyGoalTarget: 30,
  activeDeckId: 'vocab-set-4',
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

export const SAMPLE_PASTE_NOTES =
  "Mitosis is the process in which one cell divides into two identical daughter cells. It has four main phases: prophase, metaphase, anaphase, and telophase. During metaphase, chromosomes line up along the cell's equator...";

export const INITIAL_UPLOADED_FILE: UploadedFilePreview = {
  name: 'Cell Division Notes.pdf',
  typeLabel: 'PDF',
  sizeBytes: Math.round(2.4 * 1024 * 1024),
  pages: 12,
  status: 'ready',
};

export const INITIAL_MANUAL_CARDS: ManualCardDraft[] = [
  { id: 'draft-1', question: 'Prophase', answer: 'Chromosomes condense' },
  { id: 'draft-2', question: 'Metaphase', answer: 'Chromosomes line up' },
  { id: 'draft-3', question: '', answer: '' },
];

export const INITIAL_DECKS: StudyDeck[] = [
  {
    id: 'vocab-set-4',
    title: 'Vocabulary Set 4',
    category: 'ENGLISH',
    totalCardsOverride: 50,
    dueCardsOverride: 21,
    masteryPercentOverride: 20,
    lastStudied: 'Studied today',
    cards: [
      {
        id: 'v1',
        question: 'Ephemeral',
        answer: 'Lasting a short time',
        wrongAnswers: ['Everlasting', 'Brightly lit'],
        status: 'due',
      },
      {
        id: 'v2',
        question: 'Ubiquitous',
        answer: 'Present everywhere',
        wrongAnswers: ['Rarely seen', 'Hidden away'],
        status: 'due',
      },
      {
        id: 'v3',
        question: 'Pragmatic',
        answer: 'Practical and realistic',
        wrongAnswers: ['Overly dramatic', 'Uncertain'],
        status: 'learning',
      },
      {
        id: 'v4',
        question: 'Lucid',
        answer: 'Clear and easy to understand',
        wrongAnswers: ['Confusing', 'Very quiet'],
        status: 'mastered',
      },
      {
        id: 'v5',
        question: 'Resilient',
        answer: 'Recovers quickly',
        wrongAnswers: ['Easily broken', 'Slow moving'],
        status: 'due',
      },
    ],
  },
  {
    id: 'organic-compounds',
    title: 'Organic Compounds',
    category: 'CHEMISTRY',
    totalCardsOverride: 32,
    dueCardsOverride: 9,
    masteryPercentOverride: 45,
    lastStudied: 'Yesterday',
    cards: [
      {
        id: 'c1',
        question: 'Alkanes',
        answer: 'Single carbon bonds',
        wrongAnswers: ['Double bonds', 'Triple bonds'],
        status: 'due',
      },
      {
        id: 'c2',
        question: 'Hydroxyl group',
        answer: '-OH functional group',
        wrongAnswers: ['-COOH group', '-NH2 group'],
        status: 'mastered',
      },
      {
        id: 'c3',
        question: 'Isomers',
        answer: 'Same formula, different structure',
        wrongAnswers: ['Different mass', 'Noble gases'],
        status: 'learning',
      },
      {
        id: 'c4',
        question: 'Esters',
        answer: 'Acid plus alcohol',
        wrongAnswers: ['Salt plus water', 'Metal oxide'],
        status: 'due',
      },
    ],
  },
  {
    id: 'cell-division',
    title: 'Cell Division',
    category: 'BIOLOGY',
    totalCardsOverride: 40,
    dueCardsOverride: 12,
    masteryPercentOverride: 62,
    lastStudied: 'Studied today',
    cards: [
      {
        id: 'b1',
        question: 'Prophase',
        answer: 'Chromosomes condense',
        wrongAnswers: ['DNA copies', 'Cell splits'],
        status: 'due',
      },
      {
        id: 'b2',
        question: 'Metaphase',
        answer: 'Chromosomes line up',
        wrongAnswers: ['Nucleus reforms', 'Spindle dissolves'],
        status: 'mastered',
      },
      {
        id: 'b3',
        question: 'Anaphase',
        answer: 'Sister chromatids separate',
        wrongAnswers: ['Cell grows', 'Chromatin uncoils'],
        status: 'learning',
      },
      {
        id: 'b4',
        question: 'Telophase',
        answer: 'Two nuclei form',
        wrongAnswers: ['DNA replicates', 'Centrioles vanish'],
        status: 'mastered',
      },
      {
        id: 'b5',
        question: 'Cytokinesis',
        answer: 'Cytoplasm divides',
        wrongAnswers: ['Chromosomes condense', 'Spindle attaches'],
        status: 'due',
      },
      {
        id: 'b6',
        question: 'Interphase',
        answer: 'Cell prepares and copies DNA',
        wrongAnswers: ['Cell membrane breaks', 'Chromatids split'],
        status: 'due',
      },
    ],
  },
  {
    id: 'world-war-ii',
    title: 'World War II',
    category: 'HISTORY',
    totalCardsOverride: 25,
    dueCardsOverride: 3,
    masteryPercentOverride: 85,
    lastStudied: '2 days ago',
    cards: [
      {
        id: 'h1',
        question: 'D-Day',
        answer: 'Normandy invasion 1944',
        wrongAnswers: ['Treaty of Versailles', 'Battle of Midway'],
        status: 'mastered',
      },
      {
        id: 'h2',
        question: 'Battle of Stalingrad',
        answer: 'Eastern Front turning point',
        wrongAnswers: ['Pacific naval battle', 'North African campaign'],
        status: 'mastered',
      },
      {
        id: 'h3',
        question: 'Yalta Conference',
        answer: 'Allied postwar planning',
        wrongAnswers: ['Axis alliance pact', 'League of Nations'],
        status: 'due',
      },
      {
        id: 'h4',
        question: 'Marshall Plan',
        answer: 'European recovery aid',
        wrongAnswers: ['Air defense system', 'Trade embargo'],
        status: 'learning',
      },
    ],
  },
];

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
