import type { Flashcard } from '../types/study';
import type { GameConfig, LearnGameCategory, LearnGameId, LearnGameMeta } from '../types/learn';

export const LEARN_GAME_CATEGORIES: Array<'All' | LearnGameCategory> = [
  'All',
  'Quick Games',
  'Practice & Review',
  'Memory Training',
  'Knowledge Challenges',
];

/**
 * Centralized, easily configurable coin pricing for all game modes.
 * Set price to 0 for Free games available by default.
 */
export const GAME_PRICING: Record<LearnGameId, number> = {
  'flashcard-review': 0,
  'multiple-choice': 0,
  'true-or-false': 0,
  'matching-game': 100,
  'fill-in-the-blank': 120,
  'word-scramble': 150,
  'hidden-clues': 150,
  'typing-challenge': 180,
  'memory-match': 180,
  'quiz-maze': 200,
  'detective-mode': 220,
  'timed-quiz': 220,
  'crossword-challenge': 250,
};

const RAW_LEARN_GAMES: Array<Omit<LearnGameMeta, 'coinPrice' | 'isFree'>> = [
  {
    id: 'flashcard-review',
    title: 'Flashcard Review',
    description: 'Flip cards one by one to reveal answers and self-grade recall.',
    category: 'Practice & Review',
    durationLabel: '3–5 min',
    defaultDifficulty: 'easy',
  },
  {
    id: 'multiple-choice',
    title: 'Multiple Choice',
    description: 'Pick the right answer from curated options and build streaks.',
    category: 'Quick Games',
    durationLabel: '2–4 min',
    defaultDifficulty: 'easy',
  },
  {
    id: 'true-or-false',
    title: 'True or False',
    description: 'Decide quickly whether each term and definition match.',
    category: 'Quick Games',
    durationLabel: '2 min',
    defaultDifficulty: 'easy',
  },
  {
    id: 'matching-game',
    title: 'Matching Game',
    description: 'Pair terms with their corresponding definitions on a board.',
    category: 'Memory Training',
    durationLabel: '3 min',
    defaultDifficulty: 'medium',
  },
  {
    id: 'fill-in-the-blank',
    title: 'Fill in the Blank',
    description: 'Complete missing words and key terms with optional hints.',
    category: 'Knowledge Challenges',
    durationLabel: '3–5 min',
    defaultDifficulty: 'medium',
  },
  {
    id: 'typing-challenge',
    title: 'Typing Challenge',
    description: 'Type the exact answer against the clock to lock in mastery.',
    category: 'Knowledge Challenges',
    durationLabel: '4 min',
    defaultDifficulty: 'hard',
  },
  {
    id: 'timed-quiz',
    title: 'Timed Quiz',
    description: 'Beat the per-question timer for bonus speed points.',
    category: 'Quick Games',
    durationLabel: '2–3 min',
    defaultDifficulty: 'hard',
  },
  {
    id: 'memory-match',
    title: 'Memory Match',
    description: 'Flip face-down cards to uncover matching term & answer pairs.',
    category: 'Memory Training',
    durationLabel: '3–4 min',
    defaultDifficulty: 'medium',
  },
  {
    id: 'word-scramble',
    title: 'Word Scramble',
    description: 'Unscramble mixed-up letters to reveal the matching term.',
    category: 'Quick Games',
    durationLabel: '2–4 min',
    defaultDifficulty: 'easy',
  },
  {
    id: 'crossword-challenge',
    title: 'Crossword Challenge',
    description: 'Solve intersecting Across and Down terms using deck definitions.',
    category: 'Knowledge Challenges',
    durationLabel: '5–7 min',
    defaultDifficulty: 'hard',
  },
  {
    id: 'hidden-clues',
    title: 'Hidden Clues',
    description: 'Unlock progressive definition clues and guess the hidden term early.',
    category: 'Knowledge Challenges',
    durationLabel: '3–5 min',
    defaultDifficulty: 'medium',
  },
  {
    id: 'detective-mode',
    title: 'Detective Mode',
    description: 'Investigate each definition clue to identify the right suspect term.',
    category: 'Knowledge Challenges',
    durationLabel: '4–6 min',
    defaultDifficulty: 'hard',
  },
  {
    id: 'quiz-maze',
    title: 'Quiz Maze',
    description: 'Navigate a randomized maze by choosing the right term at each fork.',
    category: 'Memory Training',
    durationLabel: '3–5 min',
    defaultDifficulty: 'medium',
  },
];

export const LEARN_GAMES: LearnGameMeta[] = RAW_LEARN_GAMES.map((game) => {
  const coinPrice = GAME_PRICING[game.id];
  return {
    ...game,
    coinPrice,
    isFree: coinPrice === 0,
  };
});

export const FREE_GAME_IDS: LearnGameId[] = LEARN_GAMES.filter((g) => g.isFree).map((g) => g.id);

export function createDefaultGameConfig(gameId: LearnGameId, deckId: string): GameConfig {
  const meta = LEARN_GAMES.find((g) => g.id === gameId);
  return {
    gameId,
    deckId,
    difficulty: meta?.defaultDifficulty ?? 'medium',
    questionCount: 10,
    shuffle: true,
    reviewMode: 'all',
    choiceCount: 4,
    pairCount: 4,
    hintsEnabled: true,
    timeLimitSeconds: 15,
    spellingTolerance: 'lenient',
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function prepareSessionCards(cards: Flashcard[], config: GameConfig): Flashcard[] {
  let pool =
    config.gameId === 'flashcard-review' && config.reviewMode === 'due'
      ? cards.filter((c) => c.status === 'due')
      : [...cards];

  if (pool.length === 0) {
    pool = [...cards];
  }

  if (config.shuffle) {
    pool = shuffleArray(pool);
  }

  if (config.questionCount !== 'all') {
    pool = pool.slice(0, config.questionCount);
  }

  return pool;
}

export function buildChoiceOptions(
  target: Flashcard,
  allCards: Flashcard[],
  desiredCount: number,
  targetField: 'answer' | 'question' = 'answer',
): string[] {
  const correctValue = target[targetField].trim();
  const correctLower = correctValue.toLowerCase();
  const distractors = new Set<string>();

  if (targetField === 'answer') {
    for (const wrong of target.wrongAnswers) {
      if (wrong.trim() && wrong.trim().toLowerCase() !== correctLower) {
        distractors.add(wrong.trim());
      }
    }
  }

  for (const other of shuffleArray(allCards)) {
    if (distractors.size >= desiredCount - 1) break;
    const candidate = other[targetField].trim();
    if (other.id !== target.id && candidate && candidate.toLowerCase() !== correctLower) {
      distractors.add(candidate);
    }
  }

  const options = [correctValue, ...Array.from(distractors).slice(0, desiredCount - 1)];
  return shuffleArray(options);
}

export function isAnswerMatch(
  input: string,
  expected: string,
  tolerance: 'strict' | 'lenient',
): boolean {
  const normalize = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, ' ');

  const a = normalize(input);
  const b = normalize(expected);
  if (!a) return false;
  if (a === b) return true;
  if (tolerance === 'strict') return false;

  // Allow 1-character typo (Levenshtein distance <= 1) for lenient mode on answers >= 4 chars
  if (b.length < 4 || Math.abs(a.length - b.length) > 1) return false;

  let mismatches = 0;
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      mismatches++;
      if (mismatches > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  return true;
}
