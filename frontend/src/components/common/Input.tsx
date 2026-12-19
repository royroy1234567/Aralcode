import { useId, type InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Input({
  label,
  helperText,
  error,
  id,
  className = '',
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-bold text-ink-primary mb-1.5">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={[
          'w-full h-12 rounded-xl bg-white px-3.5 text-sm font-semibold text-ink-primary placeholder:text-ink-muted border transition-colors duration-150 focus:outline-none focus:ring-2 disabled:bg-surface-subtle disabled:text-disabled disabled:cursor-not-allowed',
          error
            ? 'border-status-error focus:border-status-error focus:ring-status-error/20'
            : 'border-border-subtle focus:border-green-6 focus:ring-green-6/20',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
      {error ? (
        <p className="mt-1 text-xs font-bold text-status-error">{error}</p>
      ) : (
        helperText && <p className="mt-1 text-xs text-ink-secondary">{helperText}</p>
      )}
    </div>
  );
}
