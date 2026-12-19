import { useState, type FormEvent } from 'react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { isAnswerMatch } from '../../../data/learnGames';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { Input } from '../../common/Input';
import { GameShell } from './GameShell';

export interface FillInTheBlankGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  hintsEnabled: boolean;
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface BlankQuestionItem {
  id: string;
  direction: 'definition-to-term' | 'term-to-definition';
  prompt: string;
  expectedAnswer: string;
}

function buildMaskedBlank(answer: string, revealFirst: boolean): string {
  return answer
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (word.length <= 1) return '_';
      return revealFirst
        ? `${word[0]}${'_'.repeat(Math.min(word.length - 1, 8))}`
        : '_'.repeat(Math.min(word.length, 8));
    })
    .join('   ');
}

export function FillInTheBlankGame({
  deckId,
  deckTitle,
  cards,
  hintsEnabled,
  onComplete,
  onExit,
}: FillInTheBlankGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [questions] = useState<BlankQuestionItem[]>(() =>
    cards.map((card) => {
      const askForTerm = Math.random() < 0.5;
      return askForTerm
        ? {
            id: card.id,
            direction: 'definition-to-term',
            prompt: card.answer,
            expectedAnswer: card.question,
          }
        : {
            id: card.id,
            direction: 'term-to-definition',
            prompt: card.question,
            expectedAnswer: card.answer,
          };
    }),
  );

  const [index, setIndex] = useState(0);
  const [value, setValue] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentItem = questions[index];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submitted || !currentItem || !value.trim()) return;

    const matched = isAnswerMatch(value, currentItem.expectedAnswer, 'lenient');
    setSubmitted(true);
    setWasCorrect(matched);

    if (matched) {
      setCorrect((c) => c + 1);
      setScore((s) => s + (showHint ? 15 : 25));
    } else {
      setIncorrect((i) => i + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      const total = questions.length;
      onComplete({
        gameId: 'fill-in-the-blank',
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

    setValue('');
    setShowHint(false);
    setSubmitted(false);
    setWasCorrect(false);
    setIndex((prev) => prev + 1);
  };

  if (!currentItem) return null;

  const isAskingTerm = currentItem.direction === 'definition-to-term';

  return (
    <GameShell
      gameTitle="Fill in the Blank"
      deckTitle={deckTitle}
      currentStep={index + 1}
      totalSteps={questions.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
    >
      <div className="space-y-5">
        <Card padding="lg" className="rounded-3xl text-center space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            {isAskingTerm ? 'Complete the term for this definition' : 'Complete the definition for this term'}
          </span>
          <h2 className="text-2xl font-black text-ink-primary">{currentItem.prompt}</h2>
          <p className="font-mono text-sm sm:text-base font-bold tracking-widest text-green-7 bg-green-1 rounded-xl py-2.5 px-3 border border-green-3/70">
            {submitted
              ? currentItem.expectedAnswer
              : buildMaskedBlank(currentItem.expectedAnswer, showHint)}
          </p>
        </Card>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={isAskingTerm ? 'Type the missing term...' : 'Type the missing definition...'}
              aria-label={isAskingTerm ? 'Missing term' : 'Missing definition'}
              autoFocus
            />

            <div className="flex items-center gap-2.5">
              {hintsEnabled && !showHint && (
                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<Lightbulb className="w-4 h-4 text-green-7" />}
                  onClick={() => setShowHint(true)}
                >
                  Hint
                </Button>
              )}
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={!value.trim()}
              >
                Check Answer
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div
              className={[
                'rounded-2xl p-4 border text-sm font-bold',
                wasCorrect
                  ? 'bg-green-2/70 border-green-5 text-green-9'
                  : 'bg-surface-subtle border-border-subtle text-ink-primary',
              ].join(' ')}
            >
              <p className="font-extrabold">
                {wasCorrect ? 'Spot on!' : 'Close! Review the answer above.'}
              </p>
              {!wasCorrect && (
                <p className="mt-1 text-xs font-semibold text-ink-secondary">
                  Expected {isAskingTerm ? 'term' : 'definition'}:{' '}
                  <span className="text-ink-primary">{currentItem.expectedAnswer}</span>
                </p>
              )}
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={handleNext}
            >
              {index + 1 >= questions.length ? 'See Results' : 'Next Card'}
            </Button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
