import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { CheckCircle2, Lightbulb } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { generateCrosswordPuzzle, type CrosswordWord } from '../../../data/puzzleUtils';
import { Badge } from '../../common/Badge';
import { Button } from '../../common/Button';
import { Card } from '../../common/Card';
import { GameShell } from './GameShell';

export interface CrosswordChallengeGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

export function CrosswordChallengeGame({
  deckId,
  deckTitle,
  cards,
  onComplete,
  onExit,
}: CrosswordChallengeGameProps) {
  const [startedAt] = useState(() => Date.now());
  const [puzzle] = useState(() => generateCrosswordPuzzle(cards));
  const [entries, setEntries] = useState<Record<string, string>>({});
  const [activeWordId, setActiveWordId] = useState<string | null>(() => puzzle?.words[0]?.id ?? null);
  const [checked, setChecked] = useState(false);
  const [wrongChecks, setWrongChecks] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const cellInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const activeWord = useMemo<CrosswordWord | null>(
    () => puzzle?.words.find((w) => w.id === activeWordId) ?? puzzle?.words[0] ?? null,
    [puzzle, activeWordId],
  );

  const solvedWordCount = useMemo(() => {
    if (!puzzle) return 0;
    return puzzle.words.filter((word) => {
      for (let i = 0; i < word.answer.length; i++) {
        const r = word.direction === 'across' ? word.row : word.row + i;
        const c = word.direction === 'across' ? word.col + i : word.col;
        if ((entries[`${r},${c}`] ?? '') !== word.answer[i]) return false;
      }
      return true;
    }).length;
  }, [puzzle, entries]);

  if (!puzzle) {
    return (
      <GameShell
        gameTitle="Crossword Challenge"
        deckTitle={deckTitle}
        currentStep={0}
        totalSteps={1}
        score={0}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((p) => !p)}
        onExit={onExit}
      >
        <Card padding="lg" className="rounded-3xl text-center space-y-3">
          <h2 className="text-lg font-black text-ink-primary">Not enough intersecting terms</h2>
          <p className="text-sm font-medium text-ink-secondary">
            Crossword Challenge needs at least 2 terms (2–12 letters) that share a common letter.
            Try adding more cards to this deck or choosing another game mode.
          </p>
          <Button variant="primary" size="md" onClick={onExit}>
            Choose Another Game
          </Button>
        </Card>
      </GameShell>
    );
  }

  const activeCells = new Set<string>();
  if (activeWord) {
    for (let i = 0; i < activeWord.answer.length; i++) {
      const r = activeWord.direction === 'across' ? activeWord.row : activeWord.row + i;
      const c = activeWord.direction === 'across' ? activeWord.col + i : activeWord.col;
      activeCells.add(`${r},${c}`);
    }
  }

  const focusCell = (r: number, c: number) => {
    cellInputRefs.current[`${r},${c}`]?.focus();
  };

  const handleSelectWord = (word: CrosswordWord) => {
    setActiveWordId(word.id);
    focusCell(word.row, word.col);
  };

  const handleCellChange = (r: number, c: number, raw: string) => {
    const letter = raw
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(-1);

    setChecked(false);
    setEntries((prev) => ({ ...prev, [`${r},${c}`]: letter }));

    if (letter && activeWord) {
      const nextR = activeWord.direction === 'down' ? r + 1 : r;
      const nextC = activeWord.direction === 'across' ? c + 1 : c;
      if (activeCells.has(`${nextR},${nextC}`)) {
        focusCell(nextR, nextC);
      }
    }
  };

  const handleCellKeyDown = (r: number, c: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !entries[`${r},${c}`] && activeWord) {
      const prevR = activeWord.direction === 'down' ? r - 1 : r;
      const prevC = activeWord.direction === 'across' ? c - 1 : c;
      if (activeCells.has(`${prevR},${prevC}`)) {
        focusCell(prevR, prevC);
      }
    }
  };

  const handleRevealLetter = () => {
    if (!activeWord) return;
    for (let i = 0; i < activeWord.answer.length; i++) {
      const r = activeWord.direction === 'across' ? activeWord.row : activeWord.row + i;
      const c = activeWord.direction === 'across' ? activeWord.col + i : activeWord.col;
      const key = `${r},${c}`;
      if ((entries[key] ?? '') !== activeWord.answer[i]) {
        setEntries((prev) => ({ ...prev, [key]: activeWord.answer[i] }));
        setChecked(false);
        return;
      }
    }
  };

  const handleCheckAnswers = () => {
    setChecked(true);

    if (solvedWordCount === puzzle.words.length) {
      const total = puzzle.words.length;
      const finalScore = Math.max(20, total * 40 - wrongChecks * 10);
      const accuracy = Math.max(
        50,
        Math.round((total / Math.max(total, total + wrongChecks)) * 100),
      );
      onComplete({
        gameId: 'crossword-challenge',
        deckId,
        deckTitle,
        score: finalScore,
        correctCount: total,
        incorrectCount: wrongChecks,
        totalCount: total,
        accuracy,
        durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
      });
    } else {
      setWrongChecks((w) => w + 1);
    }
  };

  const acrossWords = puzzle.words.filter((w) => w.direction === 'across');
  const downWords = puzzle.words.filter((w) => w.direction === 'down');

  return (
    <GameShell
      gameTitle="Crossword Challenge"
      deckTitle={deckTitle}
      currentStep={solvedWordCount}
      totalSteps={puzzle.words.length}
      score={solvedWordCount * 40}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <span className="text-green-7 font-extrabold">
          {solvedWordCount}/{puzzle.words.length} solved
        </span>
      }
    >
      <div className="space-y-4">
        {/* Active Clue Banner */}
        {activeWord && (
          <Card padding="sm" className="rounded-2xl flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Badge variant="due">
                  {activeWord.number} {activeWord.direction === 'across' ? 'Across' : 'Down'}
                </Badge>
                <span className="text-[11px] font-bold text-ink-muted">
                  ({activeWord.answer.length} letters)
                </span>
              </div>
              <p className="text-sm font-extrabold text-ink-primary">{activeWord.clue}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Lightbulb className="w-3.5 h-3.5 text-green-7" />}
              onClick={handleRevealLetter}
            >
              Hint
            </Button>
          </Card>
        )}

        {/* Crossword Grid */}
        <Card padding="sm" className="rounded-3xl overflow-x-auto">
          <div
            className="mx-auto grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${puzzle.cols}, minmax(28px, 38px))`,
              width: 'fit-content',
            }}
          >
            {puzzle.grid.flatMap((row) =>
              row.map((cell) => {
                const key = `${cell.row},${cell.col}`;
                if (!cell.letter) {
                  return <div key={key} className="aspect-square rounded-md bg-transparent" />;
                }

                const val = entries[key] ?? '';
                const isHighlighted = activeCells.has(key);
                const isCellCorrect = checked && val === cell.letter;
                const isCellWrong = checked && val !== '' && val !== cell.letter;

                return (
                  <div
                    key={key}
                    className={[
                      'relative aspect-square rounded-lg border transition-colors',
                      isCellCorrect
                        ? 'bg-green-2 border-green-6'
                        : isCellWrong
                          ? 'bg-status-error-soft border-status-error'
                          : isHighlighted
                            ? 'bg-green-1 border-green-6 ring-1 ring-green-6/30'
                            : 'bg-white border-border-subtle',
                    ].join(' ')}
                  >
                    {cell.number !== null && (
                      <span className="pointer-events-none absolute top-0.5 left-1 text-[9px] font-black text-ink-muted leading-none">
                        {cell.number}
                      </span>
                    )}
                    <input
                      ref={(el) => {
                        cellInputRefs.current[key] = el;
                      }}
                      type="text"
                      inputMode="text"
                      maxLength={1}
                      value={val}
                      aria-label={`Row ${cell.row + 1}, Column ${cell.col + 1}`}
                      onFocus={() => {
                        if (cell.wordIds.length > 0 && !cell.wordIds.includes(activeWordId ?? '')) {
                          setActiveWordId(cell.wordIds[0]);
                        }
                      }}
                      onChange={(e) => handleCellChange(cell.row, cell.col, e.target.value)}
                      onKeyDown={(e) => handleCellKeyDown(cell.row, cell.col, e)}
                      className="h-full w-full bg-transparent text-center text-sm sm:text-base font-black uppercase text-ink-primary focus:outline-none"
                    />
                  </div>
                );
              }),
            )}
          </div>
        </Card>

        {/* Check Answers Button */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          leftIcon={<CheckCircle2 className="w-4 h-4" />}
          onClick={handleCheckAnswers}
        >
          {solvedWordCount === puzzle.words.length ? 'Complete Crossword' : 'Check Answers'}
        </Button>

        {/* Across & Down Clue Lists */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {acrossWords.length > 0 && (
            <Card padding="sm" title="Across">
              <div className="space-y-1.5">
                {acrossWords.map((word) => {
                  const isSelected = activeWord?.id === word.id;
                  return (
                    <button
                      key={word.id}
                      type="button"
                      onClick={() => handleSelectWord(word)}
                      className={[
                        'w-full text-left rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors',
                        isSelected
                          ? 'bg-green-2/75 text-green-9 font-extrabold'
                          : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
                      ].join(' ')}
                    >
                      <span className="font-black text-ink-primary mr-1.5">{word.number}.</span>
                      {word.clue}
                    </button>
                  );
                })}
              </div>
            </Card>
          )}

          {downWords.length > 0 && (
            <Card padding="sm" title="Down">
              <div className="space-y-1.5">
                {downWords.map((word) => {
                  const isSelected = activeWord?.id === word.id;
                  return (
                    <button
                      key={word.id}
                      type="button"
                      onClick={() => handleSelectWord(word)}
                      className={[
                        'w-full text-left rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors',
                        isSelected
                          ? 'bg-green-2/75 text-green-9 font-extrabold'
                          : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
                      ].join(' ')}
                    >
                      <span className="font-black text-ink-primary mr-1.5">{word.number}.</span>
                      {word.clue}
                    </button>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      </div>
    </GameShell>
  );
}
