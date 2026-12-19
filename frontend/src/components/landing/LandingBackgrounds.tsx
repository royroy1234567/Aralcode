import { motion } from 'framer-motion';

interface BgProps {
  isDark?: boolean;
}

function FallingItem({
  startY,
  endY,
  duration,
  delay,
  sway = 14,
  baseRotate = 0,
  spin = 18,
  children,
}: {
  startY: number;
  endY: number;
  duration: number;
  delay: number;
  sway?: number;
  baseRotate?: number;
  spin?: number;
  children: React.ReactNode;
}) {
  return (
    <motion.g
      initial={{ y: startY, x: 0, rotate: baseRotate, opacity: 0 }}
      animate={{
        y: [startY, endY],
        x: [-sway, sway, -sway],
        rotate: [baseRotate, baseRotate + spin],
        opacity: [0, 1, 1, 0],
      }}
      transition={{
        y: { duration, delay, repeat: Infinity, ease: 'linear' },
        x: { duration: duration * 0.6, delay, repeat: Infinity, ease: 'easeInOut' },
        rotate: { duration, delay, repeat: Infinity, ease: 'linear' },
        opacity: {
          duration,
          delay,
          repeat: Infinity,
          times: [0, 0.1, 0.9, 1],
          ease: 'linear',
        },
      }}
    >
      {children}
    </motion.g>
  );
}

export function HeroSectionBg({ isDark = false }: BgProps) {
  const dotColor = isDark ? '#1c4a2f' : '#c7e9c0';
  const glowColor = isDark ? '#1a4a2e' : '#a1d99b';
  const cardFill = isDark ? '#12301f' : '#ffffff';
  const cardStroke = isDark ? '#1c4a2f' : '#a1d99b';
  const letterFill = isDark ? '#1f8040' : '#74c476';
  const sparkleFill = isDark ? '#1f8040' : '#74c476';
  const controllerStroke = isDark ? '#1c4a2f' : '#a1d99b';

  return (
    <svg
      viewBox="0 0 1440 680"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-0"
    >
      <defs>
        <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={glowColor} stopOpacity={isDark ? 0.45 : 0.5} />
          <stop offset="1" stopColor={glowColor} stopOpacity="0" />
        </radialGradient>
        <pattern id="heroDots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill={dotColor} />
        </pattern>
      </defs>

      <rect width="1440" height="680" fill="url(#heroDots)" />
      <ellipse cx="1060" cy="340" rx="560" ry="420" fill="url(#heroGlow)" />
      <ellipse cx="180" cy="80" rx="380" ry="260" fill="url(#heroGlow)" />

      {/* Slowly Falling Flashcards A, B, C, D */}
      {[
        { letter: 'A', x: 40, baseRotate: -12, duration: 22, delay: -4 },
        { letter: 'B', x: 54, baseRotate: 10, duration: 24, delay: -15 },
        { letter: 'C', x: 1296, baseRotate: 14, duration: 21, delay: -2 },
        { letter: 'D', x: 1312, baseRotate: -8, duration: 25, delay: -14 },
      ].map(({ letter, x, baseRotate, duration, delay }) => (
        <g key={letter} transform={`translate(${x} 0)`}>
          <FallingItem
            startY={-150}
            endY={830}
            duration={duration}
            delay={delay}
            sway={12}
            baseRotate={baseRotate}
            spin={baseRotate > 0 ? 18 : -18}
          >
            <rect
              width="90"
              height="120"
              rx="14"
              fill={cardFill}
              stroke={cardStroke}
              strokeWidth="2.5"
            />
            <text
              x="45"
              y="78"
              textAnchor="middle"
              fontFamily="Nunito, sans-serif"
              fontSize="48"
              fontWeight="900"
              fill={letterFill}
            >
              {letter}
            </text>
            <path d="M22 98H68" stroke={cardStroke} strokeWidth="5" strokeLinecap="round" />
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Arcade Gold Coins */}
      {[
        { cx: 150, r: 16, duration: 18, delay: -9 },
        { cx: 1350, r: 13, duration: 17, delay: -6 },
        { cx: 780, r: 12, duration: 20, delay: -1 },
        { cx: 800, r: 15, duration: 19, delay: -13 },
      ].map(({ cx, r, duration, delay }) => (
        <g key={`${cx}-${r}`} transform={`translate(${cx} 0)`}>
          <FallingItem
            startY={-50}
            endY={740}
            duration={duration}
            delay={delay}
            sway={16}
            spin={36}
          >
            <circle cx={0} cy={0} r={r} fill="#FFB020" />
            <circle cx={0} cy={0} r={r * 0.6} fill="none" stroke="#B45309" strokeWidth="2" />
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Sparkles */}
      {[
        { x: 240, scale: 1.2, duration: 16, delay: -2 },
        { x: 750, scale: 1, duration: 19, delay: -5 },
        { x: 700, scale: 1.3, duration: 17, delay: -12 },
        { x: 1240, scale: 1, duration: 18, delay: -14 },
        { x: 1180, scale: 0.9, duration: 20, delay: -3 },
        { x: 100, scale: 0.8, duration: 15, delay: -8 },
      ].map(({ x, scale, duration, delay }) => (
        <g key={`${x}-${scale}`} transform={`translate(${x} 0)`}>
          <FallingItem
            startY={-40}
            endY={730}
            duration={duration}
            delay={delay}
            sway={10}
            spin={60}
          >
            <path
              transform={`scale(${scale})`}
              d="M0-12L3.2-3.2 12 0 3.2 3.2 0 12-3.2 3.2-12 0-3.2-3.2z"
              fill={sparkleFill}
            />
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Gamepad Outline */}
      <g transform="translate(110 0)">
        <FallingItem
          startY={-80}
          endY={760}
          duration={26}
          delay={-19}
          sway={14}
          baseRotate={-6}
          spin={14}
        >
          <g
            transform="scale(1.5)"
            fill="none"
            stroke={controllerStroke}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d="M-24-12H24Q34-12 36-2L40 14Q42 22 34 22Q28 22 24 16L20 12H-20L-24 16Q-28 22-34 22Q-42 22-40 14L-36-2Q-34-12-24-12Z" />
            <path d="M-20-7V3M-25-2H-15M18-5h.1M25 2h.1" />
          </g>
        </FallingItem>
      </g>
    </svg>
  );
}

export function HowItWorksBg({ isDark = false }: BgProps) {
  const dotColor = isDark ? '#1c4a2f' : '#c7e9c0';
  const ringStroke = isDark ? '#1a4a2e' : '#a1d99b';
  const accentColor = isDark ? '#1f8040' : '#74c476';

  return (
    <svg
      viewBox="0 0 1440 460"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-0"
    >
      <defs>
        <pattern id="howDots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill={dotColor} />
        </pattern>
      </defs>

      <rect width="1440" height="460" fill="url(#howDots)" />

      {/* Concentric Corner Rings */}
      {[150, 230, 310].map((r) => (
        <circle
          key={`tl-${r}`}
          cx="0"
          cy="0"
          r={r}
          fill="none"
          stroke={ringStroke}
          strokeWidth="2.5"
          opacity="0.7"
        />
      ))}
      {[170, 250, 330].map((r) => (
        <circle
          key={`br-${r}`}
          cx="1440"
          cy="460"
          r={r}
          fill="none"
          stroke={ringStroke}
          strokeWidth="2.5"
          opacity="0.7"
        />
      ))}

      {/* Slowly Falling Plus Accents */}
      {[
        { x: 210, duration: 16, delay: -11 },
        { x: 1250, duration: 18, delay: -2 },
        { x: 1190, duration: 17, delay: -13 },
        { x: 260, duration: 19, delay: -3 },
      ].map(({ x, duration, delay }) => (
        <g key={`plus-${x}`} transform={`translate(${x} 0)`}>
          <FallingItem startY={-30} endY={500} duration={duration} delay={delay} sway={10} spin={45}>
            <path d="M-8 0H8M0 -8V8" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Sparkles */}
      {[
        { x: 110, scale: 1, duration: 15, delay: -7 },
        { x: 1340, scale: 1.1, duration: 17, delay: -8 },
      ].map(({ x, scale, duration, delay }) => (
        <g key={`spark-${x}`} transform={`translate(${x} 0)`}>
          <FallingItem startY={-30} endY={500} duration={duration} delay={delay} sway={12} spin={60}>
            <path
              transform={`scale(${scale})`}
              d="M0-12L3.2-3.2 12 0 3.2 3.2 0 12-3.2 3.2-12 0-3.2-3.2z"
              fill={accentColor}
            />
          </FallingItem>
        </g>
      ))}
    </svg>
  );
}

export function MiniGamesBg({ isDark = false }: BgProps) {
  const rayStroke = isDark ? '#1c4a2f' : '#c7e9c0';
  const tileFill = isDark ? '#12301f' : '#ffffff';
  const tileStroke = isDark ? '#1c4a2f' : '#a1d99b';
  const letterFill = isDark ? '#1f8040' : '#74c476';

  return (
    <svg
      viewBox="0 0 1440 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-0"
    >
      {/* Perspective Vanishing-Point Rays */}
      {[-400, -200, 0, 200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800].map((x) => (
        <path
          key={x}
          d={`M720 -140L${x} 600`}
          stroke={rayStroke}
          strokeWidth="2.5"
          opacity={isDark ? 0.6 : 0.85}
        />
      ))}

      {/* Slowly Falling Letter Tiles: R E S C U E */}
      {[
        { letter: 'R', x: 30, baseRotate: -8, duration: 19, delay: -4 },
        { letter: 'E', x: 74, baseRotate: 6, duration: 22, delay: -11 },
        { letter: 'S', x: 26, baseRotate: -5, duration: 20, delay: -16 },
        { letter: 'C', x: 1366, baseRotate: 8, duration: 21, delay: -3 },
        { letter: 'U', x: 1322, baseRotate: -6, duration: 23, delay: -12 },
        { letter: 'E', x: 1370, baseRotate: 7, duration: 18, delay: -14 },
      ].map(({ letter, x, baseRotate, duration, delay }, idx) => (
        <g key={`${letter}-${idx}`} transform={`translate(${x} 0)`}>
          <FallingItem
            startY={-80}
            endY={680}
            duration={duration}
            delay={delay}
            sway={10}
            baseRotate={baseRotate}
            spin={baseRotate > 0 ? 16 : -16}
          >
            <rect
              width="44"
              height="52"
              rx="10"
              fill={tileFill}
              stroke={tileStroke}
              strokeWidth="2.5"
            />
            <text
              x="22"
              y="36"
              textAnchor="middle"
              fontFamily="Nunito, sans-serif"
              fontSize="26"
              fontWeight="900"
              fill={letterFill}
            >
              {letter}
            </text>
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Coins */}
      {[
        { cx: 110, duration: 17, delay: -2 },
        { cx: 1330, duration: 18, delay: -15 },
      ].map(({ cx, duration, delay }) => (
        <g key={`mg-coin-${cx}`} transform={`translate(${cx} 0)`}>
          <FallingItem startY={-40} endY={650} duration={duration} delay={delay} sway={12} spin={30}>
            <circle cx={0} cy={0} r="14" fill="#FFB020" />
            <circle cx={0} cy={0} r="8.4" fill="none" stroke="#B45309" strokeWidth="2" />
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Sparkles */}
      {[
        { x: 260, scale: 1.1, duration: 16, delay: -13 },
        { x: 1200, scale: 1, duration: 18, delay: -2 },
      ].map(({ x, scale, duration, delay }) => (
        <g key={`mg-spark-${x}`} transform={`translate(${x} 0)`}>
          <FallingItem startY={-40} endY={650} duration={duration} delay={delay} sway={10} spin={50}>
            <path
              transform={`scale(${scale})`}
              d="M0-12L3.2-3.2 12 0 3.2 3.2 0 12-3.2 3.2-12 0-3.2-3.2z"
              fill={letterFill}
            />
          </FallingItem>
        </g>
      ))}
    </svg>
  );
}

export function FeaturesStripBg() {
  return (
    <svg
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-0"
    >
      <defs>
        <pattern
          id="stripDiagonal"
          width="26"
          height="26"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="9" height="26" fill="#ffffff" opacity="0.05" />
        </pattern>
      </defs>
      <rect width="1440" height="260" fill="url(#stripDiagonal)" />
      <circle cx="110" cy="30" r="150" fill="#ffffff" opacity="0.07" />
      <circle cx="1330" cy="250" r="190" fill="#ffffff" opacity="0.07" />
      <circle cx="720" cy="300" r="120" fill="#ffffff" opacity="0.05" />
    </svg>
  );
}

export function DownloadSectionBg({ isDark = false }: BgProps) {
  const dotColor = isDark ? '#1c4a2f' : '#c7e9c0';
  const tileFill = isDark ? '#12301f' : '#ffffff';
  const tileStroke = isDark ? '#1c4a2f' : '#a1d99b';
  const letterFill = isDark ? '#1f8040' : '#74c476';

  return (
    <svg
      viewBox="0 0 1440 440"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-0"
    >
      <defs>
        <pattern id="dlDots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill={dotColor} />
        </pattern>
      </defs>
      <rect width="1440" height="440" fill="url(#dlDots)" />

      {/* Slowly Falling Coins */}
      {[
        { cx: 70, r: 16, duration: 16, delay: -3 },
        { cx: 1380, r: 14, duration: 17, delay: -12 },
      ].map(({ cx, r, duration, delay }) => (
        <g key={`dl-coin-${cx}`} transform={`translate(${cx} 0)`}>
          <FallingItem startY={-40} endY={490} duration={duration} delay={delay} sway={12} spin={30}>
            <circle cx={0} cy={0} r={r} fill="#FFB020" />
            <circle cx={0} cy={0} r={r * 0.6} fill="none" stroke="#B45309" strokeWidth="2" />
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Sparkles */}
      {[
        { x: 90, scale: 1.2, duration: 15, delay: -11 },
        { x: 1350, scale: 1, duration: 18, delay: -3 },
      ].map(({ x, scale, duration, delay }) => (
        <g key={`dl-spark-${x}`} transform={`translate(${x} 0)`}>
          <FallingItem startY={-30} endY={480} duration={duration} delay={delay} sway={10} spin={50}>
            <path
              transform={`scale(${scale})`}
              d="M0-12L3.2-3.2 12 0 3.2 3.2 0 12-3.2 3.2-12 0-3.2-3.2z"
              fill={letterFill}
            />
          </FallingItem>
        </g>
      ))}

      {/* Slowly Falling Tiles A & B */}
      {[
        { letter: 'A', x: 30, baseRotate: -8, duration: 19, delay: -7 },
        { letter: 'B', x: 1366, baseRotate: 8, duration: 20, delay: -9 },
      ].map(({ letter, x, baseRotate, duration, delay }) => (
        <g key={`dl-tile-${letter}`} transform={`translate(${x} 0)`}>
          <FallingItem
            startY={-70}
            endY={510}
            duration={duration}
            delay={delay}
            sway={10}
            baseRotate={baseRotate}
            spin={baseRotate > 0 ? 16 : -16}
          >
            <rect
              width="44"
              height="52"
              rx="10"
              fill={tileFill}
              stroke={tileStroke}
              strokeWidth="2.5"
            />
            <text
              x="22"
              y="36"
              textAnchor="middle"
              fontFamily="Nunito, sans-serif"
              fontSize="26"
              fontWeight="900"
              fill={letterFill}
            >
              {letter}
            </text>
          </FallingItem>
        </g>
      ))}
    </svg>
  );
}

export function DownloadCardBg() {
  return (
    <svg
      viewBox="0 0 1120 358"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-0"
    >
      <defs>
        <pattern id="dlCardDots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill="#ffffff" opacity="0.12" />
        </pattern>
      </defs>
      {[120, 190, 260, 330].map((r) => (
        <circle
          key={r}
          cx="940"
          cy="179"
          r={r}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          opacity="0.13"
        />
      ))}
      <rect width="1120" height="358" fill="url(#dlCardDots)" />
    </svg>
  );
}
