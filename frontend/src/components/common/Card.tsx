import type { HTMLAttributes, ReactNode } from 'react';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  action?: ReactNode;
  padding?: CardPadding;
  interactive?: boolean;
  tone?: 'white' | 'soft' | 'dark';
}

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

const TONE_CLASSES: Record<'white' | 'soft' | 'dark', string> = {
  white: 'bg-white text-ink-primary shadow-soft border border-border-subtle',
  soft: 'bg-surface-subtle text-ink-primary border border-border-subtle',
  dark: 'bg-ink-primary text-white shadow-elevated',
};

export function Card({
  title,
  action,
  padding = 'md',
  interactive = false,
  tone = 'white',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={[
        'rounded-2xl transition-all duration-150',
        TONE_CLASSES[tone],
        PADDING_CLASSES[padding],
        interactive
          ? 'cursor-pointer hover:-translate-y-0.5 hover:border-green-4 hover:shadow-md active:translate-y-0'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 mb-3">
          {title && <h3 className="text-base font-extrabold tracking-tight">{title}</h3>}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
