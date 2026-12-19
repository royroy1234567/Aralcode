export type LearnGameId =
  | 'flashcard-review'
  | 'multiple-choice'
  | 'true-or-false'
  | 'matching-game'
  | 'fill-in-the-blank'
  | 'typing-challenge'
  | 'timed-quiz'
  | 'memory-match'
  | 'word-scramble'
  | 'crossword-challenge'
  | 'hidden-clues'
  | 'detective-mode'
  | 'quiz-maze';

export type LearnGameCategory =
  | 'Quick Games'
  | 'Memory Training'
  | 'Knowledge Challenges'
  | 'Practice & Review';

export type GameDifficulty = 'easy' | 'medium' | 'hard';

export type QuestionCountOption = 5 | 10 | 15 | 20 | 'all';

export interface LearnGameMeta {
  id: LearnGameId;
  title: string;
  description: string;
  category: LearnGameCategory;
  durationLabel: string;
  defaultDifficulty: GameDifficulty;
  coinPrice: number;
  isFree: boolean;
}

export type CoinTransactionType =
  | 'game-reward'
  | 'flashcard-review-reward'
  | 'game-unlock-purchase';

export interface CoinTransaction {
  id: string;
  type: CoinTransactionType;
  amount: number;
  title: string;
  subtitle: string;
  timestamp: string;
  balanceAfter: number;
}

export interface GameConfig {
  gameId: LearnGameId;
  deckId: string;
  difficulty: GameDifficulty;
  questionCount: QuestionCountOption;
  shuffle: boolean;
  reviewMode: 'all' | 'due';
  choiceCount: 3 | 4;
  pairCount: 4 | 6 | 8;
  hintsEnabled: boolean;
  timeLimitSeconds: 10 | 15 | 20 | 30;
  spellingTolerance: 'strict' | 'lenient';
}

export interface GameSessionResult {
  sessionId?: string;
  gameId: LearnGameId;
  deckId: string;
  deckTitle: string;
  score: number;
  correctCount: number;
  incorrectCount: number;
  totalCount: number;
  accuracy: number;
  durationSeconds: number;
  coinsEarned?: number;
}
