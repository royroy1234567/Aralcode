import { useId } from 'react';

export interface AralcadeLogoProps {
  variant?: 'horizontal' | 'stacked' | 'icon';
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CONFIG = {
  sm: { iconWidth: 28, iconHeight: 33, fontSize: 22, ghostWidth: 16, ghostHeight: 19, gap: 'gap-2' },
  md: { iconWidth: 36, iconHeight: 42, fontSize: 28, ghostWidth: 20, ghostHeight: 24, gap: 'gap-2.5' },
  lg: { iconWidth: 56, iconHeight: 65, fontSize: 40, ghostWidth: 29, ghostHeight: 34, gap: 'gap-3' },
  xl: { iconWidth: 170, iconHeight: 198, fontSize: 60, ghostWidth: 44, ghostHeight: 50, gap: 'gap-3.5' },
} as const;

export function AralcadeLogo({
  variant = 'horizontal',
  tone = 'light',
  size = 'sm',
  className = '',
}: AralcadeLogoProps) {
  const clipId = useId();
  const dims = SIZE_CONFIG[size];
  const isDark = tone === 'dark';

  const bookIcon = (
    <svg
      width={dims.iconWidth}
      height={dims.iconHeight}
      viewBox="0 0 120 140"
      role="img"
      aria-label="Aralcade logo"
      className="shrink-0"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="12" y="8" width="92" height="114" rx="12" />
        </clipPath>
      </defs>
      <rect
        x="18"
        y="14"
        width="92"
        height="120"
        rx="12"
        fill="#f7fcf5"
        stroke="#74c476"
        strokeWidth="1.5"
      />
      <path
        d="M30 127H98M30 130.5H98"
        stroke="#a1d99b"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity=".9"
      />
      <path
        d="M107 28V112M109.5 30V110"
        stroke="#a1d99b"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity=".9"
      />
      <rect x="12" y="8" width="92" height="114" rx="12" fill="#1f8040" />
      <g clipPath={`url(#${clipId})`}>
        <rect x="12" y="8" width="20" height="114" fill="#00441b" />
      </g>
      <path
        d="M35 14V116"
        stroke="#00441b"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".55"
      />
      <path d="M80 8V40L88 33L96 40V8Z" fill="#FF5C8A" />
      <g transform="translate(68 62.3) scale(.74)">
        <path
          d="M-24-12H24Q34-12 36-2L40 14Q42 22 34 22Q28 22 24 16L20 12H-20L-24 16Q-28 22-34 22Q-42 22-40 14L-36-2Q-34-12-24-12Z"
          fill="#FFB020"
        />
        <rect x="-26" y="-3" width="12" height="4" rx="2" fill="#00441b" />
        <rect x="-22" y="-7" width="4" height="12" rx="2" fill="#00441b" />
        <circle cx="18" cy="-5" r="3" fill="#00441b" />
        <circle cx="25" cy="2" r="3" fill="#00441b" />
      </g>
    </svg>
  );

  if (variant === 'icon') {
    return <span className={`inline-flex items-center ${className}`}>{bookIcon}</span>;
  }

  const wordmark = (
    <span
      className="inline-flex items-end gap-[2px] font-black leading-none tracking-[-0.5px] select-none"
      style={{
        fontSize: dims.fontSize,
        color: isDark ? '#f7fcf5' : '#00441b',
      }}
    >
      <span className="inline-flex mb-[1px]">
        <svg
          width={dims.ghostWidth}
          height={dims.ghostHeight}
          viewBox="4 4 32 36"
          aria-hidden="true"
        >
          <path
            d="M4 40V20A16 16 0 0 1 36 20V40L28 34L20 40L12 34Z"
            fill={isDark ? '#FFB020' : '#1f8040'}
            stroke={isDark ? '#FFB020' : '#1f8040'}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="14" cy="21" r="2.8" fill={isDark ? '#00441b' : '#ffffff'} />
          <circle cx="26" cy="21" r="2.8" fill={isDark ? '#00441b' : '#ffffff'} />
        </svg>
      </span>
      <span>ralcade</span>
    </span>
  );

  return (
    <div
      className={[
        'inline-flex items-center',
        variant === 'stacked' ? 'flex-col' : 'flex-row',
        dims.gap,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {bookIcon}
      {wordmark}
    </div>
  );
}
