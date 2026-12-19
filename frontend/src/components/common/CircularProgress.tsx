import { getCategoryColor } from './categoryColors';

export interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  category?: string;
}

export function CircularProgress({
  percentage,
  size = 52,
  strokeWidth = 5.5,
  category,
}: CircularProgressProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(percentage)));
  const progressStroke = getCategoryColor(category).progressStroke;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`${clamped}% mastered`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressStroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-300 ease-out"
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-ink-primary">{clamped}%</span>
    </div>
  );
}
