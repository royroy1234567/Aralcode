import { ChevronLeft } from 'lucide-react';
import { Badge } from '../common/Badge';
import { IconButton } from '../common/IconButton';

export interface DeckHeaderProps {
  title: string;
  category: string;
  totalCards: number;
  dueCards: number;
  onBack: () => void;
}

export function DeckHeader({
  title,
  category,
  totalCards,
  dueCards,
  onBack,
}: DeckHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <IconButton
          icon={<ChevronLeft className="w-5 h-5 stroke-[2.5]" />}
          label="Back to dashboard"
          variant="soft"
          size="md"
          onClick={onBack}
        />
        <div className="min-w-0">
          <Badge variant="category" category={category} className="mb-1">
            {category}
          </Badge>
          <h1 className="text-xl sm:text-2xl font-black text-ink-primary tracking-tight truncate">
            {title}
          </h1>
        </div>
      </div>

      <div className="text-right shrink-0 leading-tight">
        <p className="text-xs sm:text-sm font-semibold text-ink-secondary">{totalCards} cards</p>
        <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-green-7">{dueCards} due</p>
      </div>
    </header>
  );
}
