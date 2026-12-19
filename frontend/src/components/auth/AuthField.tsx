import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface AuthFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  type?: 'text' | 'email' | 'password';
  icon: ReactNode;
  error?: string;
}

export function AuthField({
  label,
  type = 'text',
  icon,
  error,
  id,
  className = '',
  ...rest
}: AuthFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-[13px] font-bold text-ink-primary">
        {label}
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 flex text-ink-muted"
        >
          {icon}
        </span>

        <input
          id={fieldId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          className={[
            'box-border w-full h-12 rounded-xl border bg-white text-sm font-semibold text-ink-primary placeholder:text-ink-muted transition-colors duration-150 focus:outline-none focus:ring-2 disabled:bg-surface-subtle disabled:text-disabled disabled:cursor-not-allowed',
            error
              ? 'border-status-error focus:border-status-error focus:ring-status-error/20'
              : 'border-border-subtle focus:border-green-6 focus:ring-green-6/20',
            isPassword ? 'pl-11 pr-12' : 'pl-11 pr-3.5',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted hover:text-ink-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
      </div>
      {error && <p className="text-xs font-bold text-status-error">{error}</p>}
    </div>
  );
}
