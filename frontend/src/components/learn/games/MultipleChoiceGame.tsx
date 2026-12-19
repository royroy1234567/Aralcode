import { useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { buildChoiceOptions } from '../../../data/learnGames';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { GameShell } from './GameShell';

export interface MultipleChoiceGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  allDeckCards: Flashcard[];
  choiceCount: 3 | 4;
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface MultipleChoiceItem {
  id: string;
  direction: 'definition-to-term' | 'term-to-definition';
  prompt: string;
  correctOption: string;
  options: string[];
}

export function MultipleChoiceGame({
  deckId,
  deckTitle,
  cards,
  allDeckCards,
  choiceCount,
  onComplete,
  onExit,
}: MultipleChoiceGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [questions] = useState<MultipleChoiceItem[]>(() =>
    cards.map((card) => {
      const askForTerm = Math.random() < 0.5;
      if (askForTerm) {
        return {
          id: card.id,
          direction: 'definition-to-term',
          prompt: card.answer,
          correctOption: card.question.trim(),
          options: buildChoiceOptions(card, allDeckCards, choiceCount, 'question'),
        };
      }
      return {
        id: card.id,
        direction: 'term-to-definition',
        prompt: card.question,
        correctOption: card.answer.trim(),
        options: buildChoiceOptions(card, allDeckCards, choiceCount, 'answer'),
      };
    }),
  );

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentItem = questions[index];
  const isAnswered = selectedOption !== null;

  const handleSelectOption = (option: string) => {
    if (isAnswered || !currentItem) return;
    setSelectedOption(option);
    if (option === currentItem.correctOption) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 25);
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const total = questions.length;
      onComplete({
        gameId: 'multiple-choice',
        deckId,
        deckTitle,
        score,
        correctCount: correct,
        incorrectCount: incorrect,
        totalCount: total,
        accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
        durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      });
      return;
    }

    setSelectedOption(null);
    setIndex((prev) => prev + 1);
  };

  if (!currentItem) return null;

  const isAskingTerm = currentItem.direction === 'definition-to-term';

  return (
    <GameShell
      gameTitle="Multiple Choice"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={questions.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
    >
      <div className="space-y-5">
        <Card padding="lg" className="rounded-3xl text-center">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            {isAskingTerm ? 'Choose the matching term' : 'Choose the matching definition'}
          </span>
          <h2 className="mt-2 text-2xl font-black text-ink-primary">{currentItem.prompt}</h2>
        </Card>

        <div className="space-y-2.5">
          {currentItem.options.map((option) => {
            const isCorrectOption = option === currentItem.correctOption;
            const isSelected = selectedOption === option;

            let styleClass =
              'bg-white border-border-subtle text-ink-primary hover:border-green-5 hover:bg-green-1/60';
            if (isAnswered) {
              if (isCorrectOption) {
                styleClass = 'bg-green-2 border-2 border-green-6 text-green-9';
              } else if (isSelected) {
                styleClass = 'bg-surface-subtle border-2 border-ink-primary text-ink-primary';
              } else {
                styleClass = 'bg-white border-border-subtle text-ink-muted opacity-65';
              }
            }

            return (
              <button
                key={option}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(option)}
                className={[
                  'w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-left text-sm sm:text-base font-bold transition-all duration-150',
                  styleClass,
                ].join(' ')}
              >
                <span>{option}</span>
                {isAnswered && isCorrectOption && (
                  <CheckCircle2 className="w-5 h-5 text-green-7 shrink-0" />
                )}
                {isAnswered && isSelected && !isCorrectOption && (
                  <XCircle className="w-5 h-5 text-ink-primary shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={handleNext}
          >
            {index + 1 >= questions.length ? 'See Results' : 'Next Question'}
          </Button>
        )}
      </div>
    </GameShell>
  );
}
