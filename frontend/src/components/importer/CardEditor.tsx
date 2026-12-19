import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import type { CardStatus, Flashcard } from '../../types/study';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Modal } from '../common/Modal';

export interface CardEditorProps {
  card: Flashcard | null;
  onClose: () => void;
  onSave: (updatedCard: Flashcard) => void;
}

const STATUS_OPTIONS: Array<{ value: CardStatus; label: string }> = [
  { value: 'due', label: 'Due' },
  { value: 'learning', label: 'Learning' },
  { value: 'mastered', label: 'Mastered' },
];

export function CardEditor({ card, onClose, onSave }: CardEditorProps) {
  const [term, setTerm] = useState(card?.question ?? '');
  const [definition, setDefinition] = useState(card?.answer ?? '');
  const [status, setStatus] = useState<CardStatus>(card?.status ?? 'due');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!card) return;

    if (!term.trim() || !definition.trim()) {
      setError('Both Term and Definition are required.');
      return;
    }

    onSave({
      ...card,
      question: term.trim(),
      answer: definition.trim(),
      status,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(card)}
      onClose={onClose}
      title="Edit flashcard"
      subtitle="Update the term, definition, or review status."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Term"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Enter word, concept, or topic"
        />

        <Input
          label="Definition"
          value={definition}
          onChange={(e) => setDefinition(e.target.value)}
          placeholder="Enter meaning or explanation"
        />

        <div>
          <p className="text-sm font-bold text-ink-primary mb-2">Learning status</p>
          <div className="grid grid-cols-3 gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={[
                    'rounded-xl py-2 text-xs font-extrabold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                    isSelected
                      ? 'bg-green-6 text-white shadow-sm'
                      : 'bg-white text-ink-secondary border border-border-subtle hover:bg-surface-subtle hover:text-ink-primary',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && <p className="text-xs font-bold text-status-error">{error}</p>}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            leftIcon={<Check className="w-4 h-4" />}
          >
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
