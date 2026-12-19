import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, CircleDollarSign, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'reward' | 'error';
  message: string;
}

export interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, 3400);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const isError = toast.tone === 'error';
  const isReward = toast.tone === 'reward';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 inset-x-4 z-[60] flex justify-center pointer-events-none"
    >
      <div
        className={[
          'pointer-events-auto flex items-center gap-2.5 max-w-md w-full rounded-2xl px-4 py-3 shadow-elevated border text-sm font-bold',
          isError
            ? 'bg-status-error-soft border-status-error/30 text-status-error'
            : 'bg-white border-green-3 text-ink-primary',
        ].join(' ')}
      >
        {isError ? (
          <AlertCircle className="w-5 h-5 text-status-error shrink-0" />
        ) : isReward ? (
          <CircleDollarSign className="w-5 h-5 text-amber-500 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-green-7 shrink-0" />
        )}

        <span className="flex-1 leading-snug">{toast.message}</span>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-surface-subtle hover:text-ink-primary transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
