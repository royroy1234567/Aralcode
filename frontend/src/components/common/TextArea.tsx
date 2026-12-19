import { useId, type TextareaHTMLAttributes } from 'react';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  rightHint?: string;
}

export function TextArea({
  label,
  helperText,
  error,
  rightHint,
  id,
  className = '',
  ...rest
}: TextAreaProps) {
  const autoId = useId();
  const textAreaId = id ?? autoId;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={textAreaId} className="block text-sm font-extrabold text-ink-primary mb-2">
          {label}
        </label>
      )}
      <textarea
        id={textAreaId}
        aria-invalid={Boolean(error)}
        className={[
          'w-full rounded-2xl bg-white px-4 py-3.5 text-sm font-medium leading-relaxed text-ink-primary placeholder:text-ink-muted border transition-colors duration-150 resize-none focus:outline-none focus:ring-2 disabled:bg-surface-subtle disabled:text-disabled disabled:cursor-not-allowed',
          error
            ? 'border-status-error focus:border-status-error focus:ring-status-error/20'
            : 'border-border-subtle focus:border-green-6 focus:ring-green-6/20',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
      {(error || helperText || rightHint) && (
        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
          <span className={error ? 'font-bold text-status-error' : 'text-ink-muted font-medium'}>
            {error ?? helperText}
          </span>
          {rightHint && <span className="text-ink-muted font-semibold shrink-0">{rightHint}</span>}
        </div>
      )}
    </div>
  );
}
