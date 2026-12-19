import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type IconButtonVariant = 'soft' | 'primary' | 'ghost' | 'outline';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  soft: 'bg-surface-subtle text-ink-primary hover:bg-border-subtle',
  primary: 'bg-green-6 text-white hover:bg-green-7 shadow-sm',
  ghost: 'bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary',
  outline: 'bg-white text-ink-primary border border-border-subtle hover:bg-surface-subtle',
};

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-11 h-11',
};

export function IconButton({
  icon,
  label,
  variant = 'soft',
  size = 'md',
  className = '',
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[
        'inline-flex items-center justify-center rounded-full transition-colors duration-150 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2 focus-visible:ring-offset-green-1 disabled:opacity-45 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {icon}
    </button>
  );
}
