import { useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Flashcard } from '../../../types/study';
import type { GameSessionResult } from '../../../types/learn';
import { shuffleArray } from '../../../data/learnGames';
import { GameShell } from './GameShell';

export interface MemoryMatchGameProps {
  deckId: string;
  deckTitle: string;
  cards: Flashcard[];
  pairCount: number;
  onComplete: (result: GameSessionResult) => void;
  onExit: () => void;
}

interface MemoryTile {
  tileId: string;
  pairId: string;
  text: string;
  kind: 'term' | 'answer';
}

export function MemoryMatchGame({
  deckId,
  deckTitle,
  cards,
  pairCount,
  onComplete,
  onExit,
}: MemoryMatchGameProps) {
  const [startedAt] = useState(() => Date.now());
  const sessionPairs = useMemo(
    () => cards.slice(0, Math.min(pairCount, cards.length)),
    [cards, pairCount],
  );

  const [tiles] = useState<MemoryTile[]>(() => {
    const raw: MemoryTile[] = [];
    for (const card of sessionPairs) {
      raw.push({ tileId: `${card.id}-q`, pairId: card.id, text: card.question, kind: 'term' });
      raw.push({ tileId: `${card.id}-a`, pairId: card.id, text: card.answer, kind: 'answer' });
    }
    return shuffleArray(raw);
  });

  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [score, setScore] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const handleFlip = (tile: MemoryTile) => {
    if (isLocked || matchedPairIds.includes(tile.pairId) || flippedIds.includes(tile.tileId)) {
      return;
    }

    const nextFlipped = [...flippedIds, tile.tileId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length < 2) return;

    const firstTile = tiles.find((t) => t.tileId === nextFlipped[0]);
    const secondTile = tiles.find((t) => t.tileId === nextFlipped[1]);
    if (!firstTile || !secondTile) return;

    if (firstTile.pairId === secondTile.pairId) {
      const nextMatched = [...matchedPairIds, firstTile.pairId];
      const nextScore = score + 35;
      setMatchedPairIds(nextMatched);
      setScore(nextScore);
      setFlippedIds([]);

      if (nextMatched.length >= sessionPairs.length) {
        const totalMoves = nextMatched.length + mistakes;
        window.setTimeout(() => {
          onComplete({
            gameId: 'memory-match',
            deckId,
            deckTitle,
            score: nextScore,
            correctCount: nextMatched.length,
            incorrectCount: mistakes,
            totalCount: sessionPairs.length,
            accuracy: totalMoves > 0 ? Math.round((nextMatched.length / totalMoves) * 100) : 100,
            durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
          });
        }, 400);
      }
    } else {
      setIsLocked(true);
      setMistakes((m) => m + 1);
      window.setTimeout(() => {
        setFlippedIds([]);
        setIsLocked(false);
      }, 750);
    }
  };

  return (
    <GameShell
      gameTitle="Memory Match"
      deckTitle={deckTitle}
      currentStep={matchedPairIds.length}
      totalSteps={sessionPairs.length}
      score={score}
      isPaused={isPaused}
      onTogglePause={() => setIsPaused((p) => !p)}
      onExit={onExit}
      rightSlot={
        <span className="text-ink-muted">
          {mistakes} {mistakes === 1 ? 'miss' : 'misses'}
        </span>
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {tiles.map((tile) => {
          const isMatched = matchedPairIds.includes(tile.pairId);
          const isRevealed = isMatched || flippedIds.includes(tile.tileId);

          return (
            <button
              key={tile.tileId}
              type="button"
              onClick={() => handleFlip(tile)}
              disabled={isMatched}
              aria-label={isRevealed ? tile.text : 'Face-down memory card'}
              className={[
                'min-h-[92px] rounded-2xl border p-3 flex flex-col items-center justify-center text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                isMatched
                  ? 'bg-green-2/70 border-green-5 text-green-9'
                  : isRevealed
                    ? 'bg-white border-2 border-green-6 text-ink-primary shadow-soft'
                    : 'bg-green-8 border-green-8 text-green-3 hover:bg-green-7',
              ].join(' ')}
            >
              {isRevealed ? (
                <>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted mb-1">
                    {tile.kind === 'term' ? 'Term' : 'Answer'}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold leading-snug line-clamp-3">
                    {tile.text}
                  </span>
                </>
              ) : (
                <Sparkles className="w-5 h-5 opacity-80" />
              )}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
