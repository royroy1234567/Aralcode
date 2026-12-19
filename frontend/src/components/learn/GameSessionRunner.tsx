import { useMemo } from 'react';
import type { StudyDeck } from '../../types/study';
import type { GameConfig, GameSessionResult } from '../../types/learn';
import { prepareSessionCards } from '../../data/learnGames';
import { CrosswordChallengeGame } from './games/CrosswordChallengeGame';
import { DetectiveModeGame } from './games/DetectiveModeGame';
import { FillInTheBlankGame } from './games/FillInTheBlankGame';
import { FlashcardReviewGame } from './games/FlashcardReviewGame';
import { HiddenCluesGame } from './games/HiddenCluesGame';
import { MatchingGame } from './games/MatchingGame';
import { MemoryMatchGame } from './games/MemoryMatchGame';
import { MultipleChoiceGame } from './games/MultipleChoiceGame';
import { QuizMazeGame } from './games/QuizMazeGame';
import { TimedQuizGame } from './games/TimedQuizGame';
import { TrueOrFalseGame } from './games/TrueOrFalseGame';
import { TypingChallengeGame } from './games/TypingChallengeGame';
import { WordScrambleGame } from './games/WordScrambleGame';

export interface GameSessionRunnerProps {
  sessionKey: number;
  config: GameConfig;
  deck: StudyDeck;
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

export function GameSessionRunner({
  sessionKey,
  config,
  deck,
  onComplete,
  onExit,
}: GameSessionRunnerProps) {
  const sessionCards = useMemo(
    () => prepareSessionCards(deck.cards, config),
    [deck.cards, config],
  );

  const commonProps = {
    deckId: deck.id,
    deckTitle: deck.title,
    cards: sessionCards,
    onComplete,
    onExit,
  };

  switch (config.gameId) {
    case 'flashcard-review':
      return <FlashcardReviewGame key={sessionKey} {...commonProps} />;
    case 'multiple-choice':
      return (
        <MultipleChoiceGame
          key={sessionKey}
          {...commonProps}
          allDeckCards={deck.cards}
          choiceCount={config.choiceCount}
        />
      );
    case 'true-or-false':
      return (
        <TrueOrFalseGame key={sessionKey} {...commonProps} allDeckCards={deck.cards} />
      );
    case 'matching-game':
      return <MatchingGame key={sessionKey} {...commonProps} pairCount={config.pairCount} />;
    case 'fill-in-the-blank':
      return (
        <FillInTheBlankGame
          key={sessionKey}
          {...commonProps}
          hintsEnabled={config.hintsEnabled}
        />
      );
    case 'typing-challenge':
      return (
        <TypingChallengeGame
          key={sessionKey}
          {...commonProps}
          timeLimitSeconds={config.timeLimitSeconds}
          spellingTolerance={config.spellingTolerance}
        />
      );
    case 'timed-quiz':
      return (
        <TimedQuizGame
          key={sessionKey}
          {...commonProps}
          allDeckCards={deck.cards}
          timeLimitSeconds={config.timeLimitSeconds}
        />
      );
    case 'memory-match':
      return <MemoryMatchGame key={sessionKey} {...commonProps} pairCount={config.pairCount} />;
    case 'word-scramble':
      return (
        <WordScrambleGame
          key={sessionKey}
          {...commonProps}
          hintsEnabled={config.hintsEnabled}
        />
      );
    case 'crossword-challenge':
      return <CrosswordChallengeGame key={sessionKey} {...commonProps} />;
    case 'hidden-clues':
      return <HiddenCluesGame key={sessionKey} {...commonProps} />;
    case 'detective-mode':
      return (
        <DetectiveModeGame key={sessionKey} {...commonProps} allDeckCards={deck.cards} />
      );
    case 'quiz-maze':
      return (
        <QuizMazeGame key={sessionKey} {...commonProps} allDeckCards={deck.cards} />
      );
  }
}
