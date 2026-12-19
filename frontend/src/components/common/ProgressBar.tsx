export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: 'light' | 'dark';
  heightClass?: string;
  label?: string;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  tone = 'light',
  heightClass = 'h-3',
  label,
  className = '',
}: ProgressBarProps) {
  const safeMax = max <= 0 ? 100 : max;
  const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  return (
    <div
      role="progressbar"
      aria-label={label ?? 'Progress'}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      className={[
        'w-full rounded-full overflow-hidden',
        heightClass,
        tone === 'dark' ? 'bg-white/15' : 'bg-border-subtle',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out bg-green-6"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
