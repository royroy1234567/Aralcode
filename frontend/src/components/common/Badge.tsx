import type { ReactNode } from 'react';
import { getCategoryColor } from './categoryColors';

export type BadgeVariant =
  | 'due'
  | 'mastered'
  | 'learning'
  | 'category'
  | 'neutral'
  | 'answer'
  | 'difficulty-easy'
  | 'difficulty-medium'
  | 'difficulty-hard';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  category?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  due: 'bg-green-2 text-green-8',
  mastered: 'bg-green-1 text-green-7 border border-green-3',
  learning: 'bg-surface-subtle text-ink-primary border border-border-subtle',
  category: 'bg-surface-subtle text-ink-secondary uppercase tracking-wider text-[11px]',
  neutral: 'bg-surface-subtle text-ink-secondary border border-border-subtle',
  answer: 'bg-green-2 text-green-8 font-bold',
  'difficulty-easy': 'bg-green-2 text-green-8',
  'difficulty-medium': 'bg-amber-100 text-amber-800',
  'difficulty-hard': 'bg-red-100 text-red-700',
};

export function Badge({
  variant = 'category',
  children,
  className = '',
  category,
}: BadgeProps) {
  const categoryColor = getCategoryColor(category);
  const categoryStyle =
    variant === 'category'
      ? {
          backgroundColor: categoryColor.badgeBackground,
          color: categoryColor.badgeText,
        }
      : undefined;

  return (
    <span
      style={categoryStyle}
      className={[
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold leading-5 whitespace-nowrap',
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}
