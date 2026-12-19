import { Sparkles } from 'lucide-react';
import type { CardCountOption } from '../../types/study';
import { Button } from '../common/Button';
import { TextArea } from '../common/TextArea';
import { ImporterOptions } from './ImporterOptions';

export interface TextImporterProps {
  notes: string;
  onNotesChange: (notes: string) => void;
  cardCount: CardCountOption;
  onCardCountChange: (count: CardCountOption) => void;
  optimizeShortAnswers: boolean;
  onOptimizeChange: (checked: boolean) => void;
  onGenerate: () => void;
}

const MAX_CHARS = 10_000;

export function TextImporter({
  notes,
  onNotesChange,
  cardCount,
  onCardCountChange,
  optimizeShortAnswers,
  onOptimizeChange,
  onGenerate,
}: TextImporterProps) {
  const trimmedLength = notes.trim().length;

  return (
    <div className="space-y-5">
      <TextArea
        label="Your notes"
        rows={6}
        maxLength={MAX_CHARS}
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        placeholder="Paste your lecture notes, chapter summary, or study guide..."
        helperText="Tip: shorter, clear notes give better cards"
        rightHint={`${notes.length.toLocaleString()} / ${MAX_CHARS.toLocaleString()}`}
      />

      <ImporterOptions
        cardCount={cardCount}
        onCardCountChange={onCardCountChange}
        optimizeShortAnswers={optimizeShortAnswers}
        onOptimizeChange={onOptimizeChange}
      />

      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={trimmedLength === 0}
        onClick={onGenerate}
        leftIcon={<Sparkles className="w-4 h-4" />}
      >
        Generate Study Deck
      </Button>
    </div>
  );
}
