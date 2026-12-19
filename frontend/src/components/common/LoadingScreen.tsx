import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AralcadeLogo } from './AralcadeLogo';
import { Button } from './Button';

export interface LoadingScreenProps {
  /** Status text below the progress bar */
  message?: string;
  /** Optional tagline below the wordmark */
  tagline?: string;
  /** Optional controlled progress percentage (0-100). If omitted, animates smoothly. */
  progress?: number;
  /** Optional error message if loading failed */
  error?: string | null;
  /** Optional retry callback when error is present */
  onRetry?: () => void;
  /** Render as full-viewport fixed overlay (default: true) */
  fullScreen?: boolean;
}

export function LoadingScreen({
  message = 'Loading your decks…',
  tagline = 'Review. Play. Repeat.',
  progress,
  error = null,
  onRetry,
  fullScreen = true,
}: LoadingScreenProps) {
  const [autoProgress, setAutoProgress] = useState(18);

  useEffect(() => {
    if (progress !== undefined || error) return;

    const timer = window.setInterval(() => {
      setAutoProgress((prev) => {
        if (prev >= 92) return prev;
        const step = prev < 55 ? 14 : prev < 80 ? 8 : 3;
        return Math.min(92, prev + step);
      });
    }, 140);

    return () => window.clearInterval(timer);
  }, [progress, error]);

  const effectiveProgress = Math.min(100, Math.max(0, Math.round(progress ?? autoProgress)));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!error}
      className={[
        'relative flex flex-col items-center justify-center gap-14 overflow-hidden bg-green-1 px-6 select-none',
        fullScreen ? 'fixed inset-0 z-50 min-h-dvh w-full' : 'min-h-[70vh] w-full rounded-3xl py-16',
      ].join(' ')}
    >
      {/* Soft decorative corner circles matching reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[90px] -top-[90px] h-[260px] w-[260px] rounded-full bg-green-2"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[110px] -bottom-[110px] h-[320px] w-[320px] rounded-full bg-green-2"
      />

      {/* Brand Mark + Wordmark + Tagline */}
      <div className="relative flex flex-col items-center gap-[14px] -mt-10 scale-[0.88] xs:scale-100 sm:scale-100">
        <div className="animate-aralcade-float">
          <AralcadeLogo variant="stacked" tone="light" size="xl" />
        </div>
        <span className="text-[15px] font-bold text-ink-secondary">{tagline}</span>
      </div>

      {/* Progress Bar or Error State */}
      {error ? (
        <div className="relative w-full max-w-[260px] flex flex-col items-center gap-3 text-center">
          <p className="text-sm font-bold text-status-error">{error}</p>
          {onRetry && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<RefreshCw className="w-4 h-4" />}
              onClick={onRetry}
            >
              Try Again
            </Button>
          )}
        </div>
      ) : (
        <div className="relative w-[220px] flex flex-col items-center gap-3">
          <div
            role="progressbar"
            aria-valuenow={effectiveProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={message}
            className="w-full h-3 rounded-full bg-border-subtle overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-green-6 transition-[width] duration-200 ease-out"
              style={{ width: `${effectiveProgress}%` }}
            />
          </div>
          <span className="text-sm font-bold text-ink-secondary text-center">{message}</span>
        </div>
      )}
    </div>
  );
}
