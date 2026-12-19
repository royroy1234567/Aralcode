import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCw } from 'lucide-react';
import type { Flashcard, GameOption } from '../../types/study';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { ProgressBar } from '../common/ProgressBar';

export interface GameLaunchModalProps {
  game: GameOption | null;
  deckTitle: string;
  cards: Flashcard[];
  onClose: () => void;
  onCardReviewed: () => void;
}

export function GameLaunchModal({
  game,
  deckTitle,
  cards,
  onClose,
  onCardReviewed,
}: GameLaunchModalProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  if (!game) return null;

  const currentCard = cards[index];
  const isFinished = cards.length > 0 && index >= cards.length;

  const handleNext = () => {
    onCardReviewed();
    setRevealed(false);
    setIndex((prev) => prev + 1);
  };

  return (
    <Modal
      isOpen={Boolean(game)}
      onClose={onClose}
      title={game.title}
      subtitle={`${deckTitle} · ${cards.length} ${cards.length === 1 ? 'card' : 'cards'} in session`}
    >
      {cards.length === 0 ? (
        <div className="rounded-2xl bg-white p-6 text-center border border-border-subtle">
          <p className="text-sm font-bold text-ink-primary">No cards available for this mode.</p>
          <div className="mt-4">
            <Button variant="primary" size="sm" onClick={onClose}>
              Back to deck
            </Button>
          </div>
        </div>
      ) : isFinished ? (
        <div className="rounded-2xl bg-white p-6 text-center border border-border-subtle space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-2 text-green-7">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-ink-primary">Session complete!</h3>
          <p className="text-sm font-medium text-ink-secondary">
            You reviewed {cards.length} {cards.length === 1 ? 'card' : 'cards'} in {game.title}.
          </p>
          <div className="pt-2 flex justify-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIndex(0);
                setRevealed(false);
              }}
            >
              Play again
            </Button>
            <Button variant="primary" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-ink-secondary">
            <span>
              Card {index + 1} of {cards.length}
            </span>
            <Badge variant={currentCard.status}>{currentCard.status}</Badge>
          </div>

          <ProgressBar value={index + 1} max={cards.length} heightClass="h-2" />

          <div
            role="button"
            tabIndex={0}
            onClick={() => setRevealed((r) => !r)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setRevealed((r) => !r);
              }
            }}
            className="min-h-[170px] flex flex-col items-center justify-center rounded-2xl bg-white p-6 text-center shadow-soft border border-border-subtle cursor-pointer hover:border-green-5 transition-colors"
          >
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted mb-2">
              {revealed ? 'Answer' : 'Term / Question'}
            </span>
            <p className="text-xl font-black text-ink-primary">
              {revealed ? currentCard.answer : currentCard.question}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted">
              <RotateCw className="w-3.5 h-3.5" />
              Tap card to flip
            </span>
          </div>

          <div className="flex items-center justify-between gap-2.5">
            <Button variant="outline" size="md" onClick={() => setRevealed((r) => !r)}>
              {revealed ? 'Show term' : 'Reveal answer'}
            </Button>
            <Button
              variant="primary"
              size="md"
              rightIcon={<ArrowRight className="w-4 h-4" />}
              onClick={handleNext}
            >
              {index + 1 === cards.length ? 'Finish' : 'Next card'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
