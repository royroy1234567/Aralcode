import { useState, type FormEvent } from 'react';
import { Calendar, Check, Clock } from 'lucide-react';
import type { StudyDeck, StudySchedule } from '../../types/study';
import { getDeckMetrics } from '../../data/mockData';
import { Badge } from '../common/Badge';
import { BottomSheet } from '../common/BottomSheet';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

export interface StudyScheduleDraft {
  id?: string;
  title: string;
  date: string;
  time: string;
  deckId: string;
}

export interface StudyScheduleSheetProps {
  isOpen: boolean;
  decks: StudyDeck[];
  initialDate: string;
  editingSchedule: StudySchedule | null;
  onClose: () => void;
  onSave: (draft: StudyScheduleDraft) => void;
}

export function StudyScheduleSheet({
  isOpen,
  decks,
  initialDate,
  editingSchedule,
  onClose,
  onSave,
}: StudyScheduleSheetProps) {
  const [title, setTitle] = useState(editingSchedule?.title ?? '');
  const [date, setDate] = useState(editingSchedule?.date ?? initialDate);
  const [time, setTime] = useState(editingSchedule?.time ?? '18:00');
  const [deckId, setDeckId] = useState(editingSchedule?.deckId ?? decks[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(editingSchedule);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!date) {
      setError('Please choose a study date.');
      return;
    }
    if (!time) {
      setError('Please choose a review time.');
      return;
    }
    if (!deckId) {
      setError('Please select a deck to study.');
      return;
    }

    const selectedDeck = decks.find((d) => d.id === deckId);
    const resolvedTitle = title.trim() || `${selectedDeck?.title ?? 'Deck'} Review`;

    onSave({
      id: editingSchedule?.id,
      title: resolvedTitle,
      date,
      time,
      deckId,
    });
    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Study Plan' : 'Schedule Review'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Study Plan Title (Optional)"
          placeholder="e.g., Midterm Review, Evening Sprint"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="schedule-date-input"
              className="flex items-center gap-1.5 text-sm font-bold text-ink-primary mb-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-ink-secondary" />
              <span>Date</span>
            </label>
            <input
              id="schedule-date-input"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (error) setError(null);
              }}
              className="w-full h-12 rounded-xl bg-white px-3 text-sm font-semibold text-ink-primary border border-border-subtle focus:outline-none focus:border-green-6 focus:ring-2 focus:ring-green-6/20 transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="schedule-time-input"
              className="flex items-center gap-1.5 text-sm font-bold text-ink-primary mb-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-ink-secondary" />
              <span>Time</span>
            </label>
            <input
              id="schedule-time-input"
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value);
                if (error) setError(null);
              }}
              className="w-full h-12 rounded-xl bg-white px-3 text-sm font-semibold text-ink-primary border border-border-subtle focus:outline-none focus:border-green-6 focus:ring-2 focus:ring-green-6/20 transition-colors"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-ink-primary">Choose Deck</p>
            <span className="text-xs font-semibold text-ink-muted">
              {decks.length} {decks.length === 1 ? 'deck' : 'decks'}
            </span>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-2 pr-0.5">
            {decks.map((deck) => {
              const isSelected = deck.id === deckId;
              const { totalCards, masteryPercent } = getDeckMetrics(deck);
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => {
                    setDeckId(deck.id);
                    if (error) setError(null);
                  }}
                  aria-pressed={isSelected}
                  className={[
                    'w-full flex items-center justify-between gap-3 rounded-2xl p-3 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                    isSelected
                      ? 'bg-green-2/55 border-2 border-green-6 shadow-sm'
                      : 'bg-white border border-border-subtle hover:bg-surface-subtle/60',
                  ].join(' ')}
                >
                  <div className="min-w-0">
                    <Badge variant="category" category={deck.category} className="mb-1">
                      {deck.category}
                    </Badge>
                    <p className="text-sm font-extrabold text-ink-primary truncate">{deck.title}</p>
                    <p className="text-xs font-semibold text-ink-secondary">
                      {totalCards} cards · {masteryPercent}% mastered
                    </p>
                  </div>

                  <div
                    className={[
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                      isSelected
                        ? 'bg-green-6 border-green-6 text-white'
                        : 'bg-white border-border-subtle text-transparent',
                    ].join(' ')}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {error && <p className="text-xs font-bold text-status-error">{error}</p>}

        <div className="flex items-center gap-2.5 pt-1">
          <Button variant="outline" size="lg" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<Check className="w-4 h-4 stroke-[2.75]" />}
          >
            {isEditing ? 'Update Plan' : 'Save Plan'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
