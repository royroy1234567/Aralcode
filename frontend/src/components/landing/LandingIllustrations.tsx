import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Pause, RotateCw } from 'lucide-react';
import heroPhoneImg from '../../assets/hero-phone.png';
import type { LearnGameId } from '../../types/learn';

const LOOP_DURATION = 4;
const SCREEN_VIRTUAL_W = 260;
const SCREEN_VIRTUAL_H = 560;

// Exact normalized corners of the playable mint-green screen area inside hero-phone.png (1057x1488)
// Keeps the real Fairphone bezel, side buttons, and dark-green status bar (10:00 + icons) intact
const SCREEN_CORNERS_NORM: ReadonlyArray<[number, number]> = [
  [82 / 1057, 414 / 1488], // Top-Left (below 10:00 status bar)
  [498 / 1057, 301 / 1488], // Top-Right (below WiFi/battery)
  [622 / 1057, 1298 / 1488], // Bottom-Right
  [183 / 1057, 1392 / 1488], // Bottom-Left
];

/**
 * Solves an 8x8 linear system to compute a CSS 3D perspective homography matrix
 * mapping (0,0)-(w,h) onto 4 arbitrary destination corners.
 */
function computeMatrix3d(
  srcW: number,
  srcH: number,
  dst: ReadonlyArray<[number, number]>,
): string {
  const src: ReadonlyArray<[number, number]> = [
    [0, 0],
    [srcW, 0],
    [srcW, srcH],
    [0, srcH],
  ];

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }

  // Gaussian elimination with partial pivoting
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) {
        pivot = row;
      }
    }
    [A[col], A[pivot]] = [A[pivot], A[col]];
    [b[col], b[pivot]] = [b[pivot], b[col]];

    const div = A[col][col] || 1e-12;
    for (let j = col; j < n; j++) A[col][j] /= div;
    b[col] /= div;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }

  const [h0, h1, h2, h3, h4, h5, h6, h7] = b;
  // CSS matrix3d is column-major
  const m = [
    h0, h3, 0, h6,
    h1, h4, 0, h7,
    0,  0,  1, 0,
    h2, h5, 0, 1,
  ];
  return `matrix3d(${m.map((nVal) => nVal.toFixed(6)).join(',')})`;
}

export function HeroPhoneMockup({ isDark = false }: { isDark?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 335, height: 472 });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  // Gently straighten and add subtle parallax lift to the phone as the user scrolls down
  const rotate = useTransform(scrollYProgress, [0.15, 0.65], [-4, 0]);
  const parallaxY = useTransform(scrollYProgress, [0, 1], [12, -24]);
  const haloScale = useTransform(scrollYProgress, [0, 1], [0.94, 1.08]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      // Use unrotated clientWidth/clientHeight (getBoundingClientRect expands when parent rotates)
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setStageSize({ width: el.clientWidth, height: el.clientHeight });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const screenMatrix = useMemo(() => {
    const dst = SCREEN_CORNERS_NORM.map(
      ([nx, ny]): [number, number] => [nx * stageSize.width, ny * stageSize.height],
    );
    return computeMatrix3d(SCREEN_VIRTUAL_W, SCREEN_VIRTUAL_H, dst);
  }, [stageSize.width, stageSize.height]);

  return (
    <div ref={containerRef} className="relative mx-auto flex items-center justify-center">
      {/* Soft circular halo behind phone with gentle scroll scale */}
      <motion.div
        aria-hidden="true"
        style={{ scale: haloScale }}
        className="absolute h-64 w-64 sm:h-72 sm:w-72 lg:h-80 lg:w-80 rounded-full transition-colors duration-300"
        animate={{ backgroundColor: isDark ? '#1a4a2e' : 'rgba(229, 245, 224, 0.85)' }}
      />

      <motion.div
        style={{ rotate, y: parallaxY }}
        className="relative z-10"
      >
        <motion.div
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        >
        <div
          ref={stageRef}
          className="relative w-[250px] sm:w-[295px] lg:w-[335px] aspect-[1057/1488] select-none"
        >
          {/* Base Fairphone Hardware Image */}
          <img
            src={heroPhoneImg}
            alt="Aralcade GO Lane Runner gameplay on mobile phone"
            className="h-full w-full object-contain drop-shadow-[0_22px_30px_rgba(0,68,27,0.2)]"
          />

          {/* Live 3D-Perspective Animated Gameplay Overlay inside the Phone Screen */}
          <div
            aria-hidden="true"
            style={{
              width: SCREEN_VIRTUAL_W,
              height: SCREEN_VIRTUAL_H,
              transform: screenMatrix,
              transformOrigin: '0 0',
              backgroundColor: isDark ? '#123a24' : '#d6f1d4',
            }}
            className="pointer-events-none absolute top-0 left-0 overflow-hidden rounded-t-[20px] rounded-b-[28px] flex flex-col justify-between pt-3 px-3 transition-colors duration-300"
          >
            {/* Subtle Green Success Flash Overlay */}
            <motion.div
              animate={{ opacity: [0, 0, 0, 0.34, 0, 0] }}
              transition={{
                duration: LOOP_DURATION,
                times: [0, 0.6, 0.68, 0.74, 0.88, 1],
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute inset-0 z-30 bg-green-5"
            />

            {/* Soft clouds inside phone */}
            <div
              className="absolute -left-7 top-40 h-20 w-20 rounded-full transition-colors duration-300"
              style={{ backgroundColor: isDark ? '#1a4a2e' : 'rgba(255, 255, 255, 0.45)' }}
            />
            <div
              className="absolute -right-5 top-48 h-16 w-16 rounded-full transition-colors duration-300"
              style={{ backgroundColor: isDark ? '#1a4a2e' : 'rgba(255, 255, 255, 0.45)' }}
            />

            {/* Top HUD: Sliding Question Card + Hearts + Pause */}
            <div className="relative z-20">
              <motion.div
                animate={{
                  y: [-16, 0, 0, 0, -12],
                  opacity: [0, 1, 1, 1, 0],
                }}
                transition={{
                  duration: LOOP_DURATION,
                  times: [0, 0.14, 0.76, 0.9, 1],
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="rounded-2xl px-3.5 py-3.5 text-center shadow-soft border border-green-2"
                style={{ backgroundColor: '#ffffff' }}
              >
                <p className="text-[12px] font-extrabold text-[#00441b] leading-snug">
                  Which phase lines up chromosomes at the center?
                </p>
              </motion.div>

              <div className="mt-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <Heart key={i} className="w-4 h-4 fill-rose-500 text-rose-500" />
                  ))}
                </div>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#00441b] shadow-soft">
                  <Pause className="w-3.5 h-3.5 fill-current" />
                </div>
              </div>
            </div>

            {/* 3-Lane Arcade Runner Track */}
            <div className="relative -mx-3 flex-1 mt-2 overflow-hidden">
              <svg viewBox="0 0 260 400" preserveAspectRatio="none" className="h-full w-full">
                <path d="M92 0H168L264 400H-4Z" fill="#006d2c" />
                <path
                  d="M117 0L82 400M143 0L178 400"
                  stroke="#ffffff"
                  strokeWidth="2.8"
                  strokeDasharray="11 11"
                  opacity="0.92"
                />
              </svg>

              {/* Animated 3 Answer Gates rushing forward down the 3 lanes */}
              <motion.div
                animate={{
                  y: [-12, 165, 240, 268],
                  scale: [0.56, 0.96, 1.1, 1.16],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: LOOP_DURATION,
                  times: [0.06, 0.62, 0.78, 0.9],
                  repeat: Infinity,
                  ease: 'easeIn',
                }}
                className="absolute inset-x-0 top-3 z-10 flex items-center justify-center gap-1.5 px-3"
              >
                <span className="rounded-md px-2 py-1 text-[10px] font-extrabold text-[#00441b] shadow-soft" style={{ backgroundColor: '#ffffff' }}>
                  Prophase
                </span>
                <span className="rounded-md px-2 py-1 text-[10px] font-black text-[#006d2c] ring-2 ring-arcade-gold shadow-soft" style={{ backgroundColor: '#ffffff' }}>
                  Metaphase
                </span>
                <span className="rounded-md px-2 py-1 text-[10px] font-extrabold text-[#00441b] shadow-soft" style={{ backgroundColor: '#ffffff' }}>
                  Anaphase
                </span>
              </motion.div>

              {/* +10 XP Pop-up */}
              <motion.div
                animate={{
                  opacity: [0, 0, 1, 1, 0],
                  y: [10, 10, -16, -32, -40],
                  scale: [0.75, 0.75, 1.08, 1, 0.92],
                }}
                transition={{
                  duration: LOOP_DURATION,
                  times: [0, 0.68, 0.75, 0.88, 0.97],
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="absolute left-1/2 bottom-[102px] z-30 -translate-x-1/2 rounded-full bg-arcade-gold px-3 py-1 text-[12px] font-black text-[#00441b] shadow-elevated"
              >
                +10 XP
              </motion.div>

              {/* Mini Runner Avatar hopping from left lane to center lane */}
              <motion.div
                animate={{
                  x: [-50, -50, 0, 0, 0],
                  y: [0, 0, -18, 0, 0],
                  scale: [1, 1, 1.16, 1, 1],
                }}
                transition={{
                  duration: LOOP_DURATION,
                  times: [0, 0.42, 0.56, 0.68, 1],
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute left-1/2 bottom-16 z-20 -ml-4 flex flex-col items-center"
              >
                <span className="h-6 w-6 rounded-full bg-arcade-gold ring-2 ring-white shadow-soft" />
                <span className="mt-0.5 h-3.5 w-5 rounded-full bg-green-6" />
              </motion.div>

              {/* Subtle bottom home indicator pill */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 h-1 w-20 rounded-full bg-white/75" />
            </div>
          </div>
        </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

function InteractiveWordScramblePreview({ isDark = false }: { isDark?: boolean }) {
  const target = ['C', 'E', 'L', 'L'];
  const tiles = [
    { id: 0, letter: 'L' },
    { id: 1, letter: 'C' },
    { id: 2, letter: 'L' },
    { id: 3, letter: 'E' },
  ];
  const [picked, setPicked] = useState<number[]>([1]);

  const toggleTile = (id: number) => {
    setPicked((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const spelled = picked.map((id) => tiles[id].letter).join('');
  const isSolved = spelled === target.join('');

  return (
    <div
      className={[
        'w-full max-w-[260px] rounded-2xl border p-4 text-center space-y-3 transition-colors',
        isDark ? 'bg-[#0d2618] border-[#1c4a2f]' : 'bg-green-1 border-green-2',
      ].join(' ')}
    >
      <p
        className={[
          'text-[11px] font-extrabold uppercase tracking-wide',
          isDark ? 'text-[#a1d99b]' : 'text-green-7',
        ].join(' ')}
      >
        Tap tiles to unscramble
      </p>
      <p className={['text-xs font-bold', isDark ? 'text-[#e5f5e0]' : 'text-ink-secondary'].join(' ')}>
        &ldquo;Basic structural unit of life&rdquo;
      </p>

      {/* Answer slots */}
      <div className="flex items-center justify-center gap-1.5">
        {target.map((_, idx) => {
          const pickedId = picked[idx];
          const ch = pickedId !== undefined ? tiles[pickedId].letter : '';
          return (
            <span
              key={idx}
              className={[
                'flex h-10 w-10 items-center justify-center rounded-xl text-base font-black border-2 transition-colors',
                isSolved
                  ? 'bg-[#1f8040] text-white border-[#1f8040]'
                  : ch
                    ? isDark
                      ? 'bg-[#12301f] text-[#e5f5e0] border-[#a1d99b]'
                      : 'bg-white text-green-9 border-green-6'
                    : isDark
                      ? 'bg-[#12301f]/60 text-[#a1d99b]/60 border-dashed border-[#1c4a2f]'
                      : 'bg-white/70 text-ink-muted border-dashed border-green-3',
              ].join(' ')}
            >
              {ch || '·'}
            </span>
          );
        })}
      </div>

      {/* Clickable mock letter tiles */}
      <div className="flex items-center justify-center gap-2 pt-1">
        {tiles.map((tile) => {
          const isUsed = picked.includes(tile.id);
          return (
            <motion.button
              key={tile.id}
              type="button"
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => toggleTile(tile.id)}
              className={[
                'flex h-10 w-10 items-center justify-center rounded-xl text-base font-black shadow-soft transition-colors',
                isUsed
                  ? isDark
                    ? 'bg-[#1a4a2e] text-[#a1d99b]/50'
                    : 'bg-green-2 text-green-7/60'
                  : 'bg-[#FFB020] text-[#00441b] hover:bg-arcade-gold-hover',
              ].join(' ')}
            >
              {tile.letter}
            </motion.button>
          );
        })}
      </div>

      <p
        className={[
          'text-[11px] font-extrabold min-h-[16px]',
          isDark ? 'text-[#a1d99b]' : 'text-green-8',
        ].join(' ')}
      >
        {isSolved ? '✓ Solved! +15 XP' : 'Click any gold tile to test'}
      </p>
    </div>
  );
}

function InteractiveLanePreview({ isDark = false }: { isDark?: boolean }) {
  const [lane, setLane] = useState<0 | 1 | 2>(1);
  const lanes = ['Prophase', 'Metaphase', 'Anaphase'] as const;
  const xOffset = lane === 0 ? -56 : lane === 1 ? 0 : 56;

  return (
    <div
      className={[
        'w-full max-w-[260px] rounded-2xl border p-4 text-center space-y-3 transition-colors',
        isDark ? 'bg-[#0d2618] border-[#1c4a2f]' : 'bg-green-1 border-green-2',
      ].join(' ')}
    >
      <p
        className={[
          'text-[11px] font-extrabold uppercase tracking-wide',
          isDark ? 'text-[#a1d99b]' : 'text-green-7',
        ].join(' ')}
      >
        Tap arrows to steer lanes
      </p>

      <div className="relative mx-auto h-36 w-full rounded-xl bg-[#006d2c] overflow-hidden flex flex-col justify-between p-2.5">
        {/* Gates */}
        <div className="grid grid-cols-3 gap-1">
          {lanes.map((label, idx) => (
            <span
              key={label}
              className={[
                'rounded-md py-1 text-[9px] font-extrabold transition-colors',
                lane === idx
                  ? 'bg-[#FFB020] text-[#00441b]'
                  : 'bg-white text-[#00441b]',
              ].join(' ')}
            >
              {label}
            </span>
          ))}
        </div>

        {/* Dashed lane dividers */}
        <div className="pointer-events-none absolute inset-y-8 left-1/3 border-l-2 border-dashed border-white/50" />
        <div className="pointer-events-none absolute inset-y-8 left-2/3 border-l-2 border-dashed border-white/50" />

        {/* Steerable runner dot */}
        <motion.div
          animate={{ x: xOffset }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          className="mx-auto mb-1 flex flex-col items-center"
        >
          <span className="h-5 w-5 rounded-full bg-[#FFB020] ring-2 ring-white shadow-soft" />
          <span className="mt-0.5 h-2.5 w-4 rounded-full bg-green-5" />
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-3">
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setLane((prev) => (prev > 0 ? ((prev - 1) as 0 | 1 | 2) : prev))}
          aria-label="Move left"
          className={[
            'flex h-9 w-11 items-center justify-center rounded-xl border shadow-soft transition-colors',
            isDark
              ? 'bg-[#12301f] border-[#a1d99b] text-[#e5f5e0] hover:bg-[#1a4a2e]'
              : 'bg-white border-green-3 text-green-9 hover:bg-green-2/60',
          ].join(' ')}
        >
          <ChevronLeft className="w-4 h-4" />
        </motion.button>
        <span
          className={[
            'text-xs font-extrabold min-w-[78px]',
            isDark ? 'text-[#e5f5e0]' : 'text-green-9',
          ].join(' ')}
        >
          {lanes[lane]}
        </span>
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setLane((prev) => (prev < 2 ? ((prev + 1) as 0 | 1 | 2) : prev))}
          aria-label="Move right"
          className={[
            'flex h-9 w-11 items-center justify-center rounded-xl border shadow-soft transition-colors',
            isDark
              ? 'bg-[#12301f] border-[#a1d99b] text-[#e5f5e0] hover:bg-[#1a4a2e]'
              : 'bg-white border-green-3 text-green-9 hover:bg-green-2/60',
          ].join(' ')}
        >
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
}

function InteractiveFlashcardPreview({ isDark = false }: { isDark?: boolean }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => setFlipped((prev) => !prev)}
      className={[
        'w-full max-w-[260px] rounded-2xl border-2 p-5 text-center shadow-soft space-y-3 transition-colors',
        isDark ? 'bg-[#0d2618] border-[#a1d99b]/60' : 'bg-green-1 border-green-3',
      ].join(' ')}
    >
      <div
        className={[
          'flex items-center justify-between text-[11px] font-extrabold',
          isDark ? 'text-[#a1d99b]' : 'text-green-7',
        ].join(' ')}
      >
        <span>{flipped ? 'TERM' : 'DEFINITION'}</span>
        <span className="inline-flex items-center gap-1">
          <RotateCw className="w-3 h-3" /> Tap to flip
        </span>
      </div>
      <div className="min-h-[84px] flex items-center justify-center">
        <p
          className={
            flipped
              ? ['text-xl font-black', isDark ? 'text-[#e5f5e0]' : 'text-green-9'].join(' ')
              : ['text-sm font-bold', isDark ? 'text-[#e5f5e0]' : 'text-ink-primary'].join(' ')
          }
        >
          {flipped
            ? 'Mitochondria'
            : 'Organelle that generates most of the cell’s ATP energy.'}
        </p>
      </div>
      <span className="inline-block rounded-full bg-[#1f8040] px-3 py-1 text-[11px] font-extrabold text-white">
        {flipped ? 'Show Definition' : 'Reveal Term'}
      </span>
    </motion.button>
  );
}

export function GameShowcaseVisual({
  gameId,
  isDark = false,
}: {
  gameId: LearnGameId;
  isDark?: boolean;
}) {
  if (gameId === 'flashcard-review') {
    return <InteractiveFlashcardPreview isDark={isDark} />;
  }

  if (gameId === 'word-scramble') {
    return <InteractiveWordScramblePreview isDark={isDark} />;
  }

  if (gameId === 'quiz-maze' || gameId === 'timed-quiz') {
    return <InteractiveLanePreview isDark={isDark} />;
  }

  return (
    <svg
      width="240"
      height="210"
      viewBox="0 0 270 240"
      role="img"
      aria-label={`${gameId} gameplay illustration`}
      className="max-w-full h-auto"
    >
      <circle cx="135" cy="120" r="102" fill={isDark ? '#1a4a2e' : '#e5f5e0'} />

      {gameId === 'multiple-choice' && (
        <g>
          <rect x="52" y="54" width="166" height="32" rx="10" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="66" y="66" width="96" height="8" rx="4" fill="#00441b" />
          <rect x="52" y="96" width="166" height="26" rx="9" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2" />
          <circle cx="70" cy="109" r="6" fill="#e5f5e0" />
          <rect x="84" y="105" width="84" height="8" rx="4" fill="#777777" />
          <rect x="52" y="128" width="166" height="28" rx="9" fill="#006d2c" />
          <circle cx="70" cy="142" r="7" fill="#ffb020" />
          <path d="M67 142l2 2 4-4" stroke="#00441b" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="84" y="138" width="94" height="8" rx="4" fill="#ffffff" />
          <rect x="52" y="162" width="166" height="26" rx="9" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2" />
          <circle cx="70" cy="175" r="6" fill="#e5f5e0" />
          <rect x="84" y="171" width="70" height="8" rx="4" fill="#777777" />
        </g>
      )}

      {gameId === 'true-or-false' && (
        <g>
          <rect x="56" y="56" width="158" height="58" rx="14" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="74" y="74" width="122" height="9" rx="4.5" fill="#00441b" />
          <rect x="92" y="91" width="86" height="8" rx="4" fill="#74c476" />
          <rect x="56" y="130" width="74" height="48" rx="14" fill="#006d2c" />
          <text x="93" y="160" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="16" fontWeight="900" fill="#ffffff">
            TRUE
          </text>
          <rect x="140" y="130" width="74" height="48" rx="14" fill="#ffffff" stroke="#006d2c" strokeWidth="3" />
          <text x="177" y="160" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="16" fontWeight="900" fill="#00441b">
            FALSE
          </text>
        </g>
      )}

      {gameId === 'matching-game' && (
        <g>
          <rect x="46" y="64" width="74" height="32" rx="10" fill="#006d2c" />
          <rect x="60" y="76" width="46" height="8" rx="4" fill="#ffffff" />
          <rect x="150" y="64" width="74" height="32" rx="10" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="164" y="76" width="46" height="8" rx="4" fill="#777777" />

          <rect x="46" y="106" width="74" height="32" rx="10" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="60" y="118" width="46" height="8" rx="4" fill="#00441b" />
          <rect x="150" y="106" width="74" height="32" rx="10" fill="#ffb020" />
          <rect x="164" y="118" width="46" height="8" rx="4" fill="#00441b" />

          <rect x="46" y="148" width="74" height="32" rx="10" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="60" y="160" width="46" height="8" rx="4" fill="#777777" />
          <rect x="150" y="148" width="74" height="32" rx="10" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="164" y="160" width="46" height="8" rx="4" fill="#00441b" />

          <path d="M120 80 C135 80, 135 122, 150 122" stroke="#238b45" strokeWidth="3.5" fill="none" strokeDasharray="5 4" />
        </g>
      )}

      {gameId === 'fill-in-the-blank' && (
        <g>
          <rect x="48" y="64" width="174" height="110" rx="16" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="66" y="84" width="60" height="10" rx="5" fill="#00441b" />
          <rect x="134" y="80" width="70" height="18" rx="6" fill="#e5f5e0" stroke="#41ab5d" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="66" y="110" width="134" height="9" rx="4.5" fill="#777777" />
          <rect x="66" y="138" width="92" height="22" rx="8" fill="#006d2c" />
          <text x="112" y="153" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="11" fontWeight="900" fill="#ffffff">
            CHECK
          </text>
          <rect x="166" y="138" width="38" height="22" rx="8" fill="#ffb020" />
          <text x="185" y="153" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="11" fontWeight="900" fill="#00441b">
            HINT
          </text>
        </g>
      )}

      {gameId === 'typing-challenge' && (
        <g>
          <rect x="52" y="62" width="166" height="44" rx="12" fill="#ffffff" stroke="#006d2c" strokeWidth="2.5" />
          <text x="72" y="89" fontFamily="Nunito, sans-serif" fontSize="16" fontWeight="900" fill="#00441b">
            MITOSIS
          </text>
          <rect x="144" y="73" width="3" height="20" rx="1.5" fill="#41ab5d" />
          <rect x="48" y="118" width="174" height="62" rx="12" fill="#006d2c" />
          {[0, 1, 2, 3, 4, 5].map((col) => (
            <rect key={`r1-${col}`} x={58 + col * 26} y="128" width="20" height="16" rx="4" fill="#ffffff" />
          ))}
          {[0, 1, 2, 3, 4].map((col) => (
            <rect key={`r2-${col}`} x={70 + col * 26} y="150" width="20" height="16" rx="4" fill={col === 2 ? '#ffb020' : '#c7e9c0'} />
          ))}
        </g>
      )}

      {gameId === 'memory-match' && (
        <g>
          {[0, 1, 2].map((col) =>
            [0, 1].map((row) => {
              const isMatched = (col === 0 && row === 0) || (col === 2 && row === 1);
              return (
                <g key={`${col}-${row}`}>
                  <rect
                    x={54 + col * 58}
                    y={64 + row * 60}
                    width="48"
                    height="50"
                    rx="11"
                    fill={isMatched ? '#ffb020' : '#006d2c'}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <text
                    x={78 + col * 58}
                    y={96 + row * 60}
                    textAnchor="middle"
                    fontFamily="Nunito, sans-serif"
                    fontSize="20"
                    fontWeight="900"
                    fill={isMatched ? '#00441b' : '#ffffff'}
                  >
                    {isMatched ? '★' : '?'}
                  </text>
                </g>
              );
            }),
          )}
        </g>
      )}

      {gameId === 'crossword-challenge' && (
        <g>
          {[0, 1, 2, 3].map((r) => (
            <g key={`v-${r}`}>
              <rect
                x="119"
                y={52 + r * 34}
                width="32"
                height="32"
                rx="6"
                fill={r === 1 ? '#ffb020' : '#ffffff'}
                stroke="#006d2c"
                strokeWidth="2.5"
              />
              <text x="135" y={74 + r * 34} textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="16" fontWeight="900" fill="#00441b">
                {['C', 'E', 'L', 'L'][r]}
              </text>
            </g>
          ))}
          {[
            { c: 0, ch: 'G' },
            { c: 2, ch: 'N' },
            { c: 3, ch: 'E' },
          ].map(({ c, ch }) => (
            <g key={`h-${c}`}>
              <rect x={85 + c * 34} y="86" width="32" height="32" rx="6" fill="#006d2c" stroke="#00441b" strokeWidth="2" />
              <text x={101 + c * 34} y="108" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="16" fontWeight="900" fill="#ffffff">
                {ch}
              </text>
            </g>
          ))}
        </g>
      )}

      {gameId === 'hidden-clues' && (
        <g>
          <rect x="54" y="58" width="162" height="30" rx="10" fill="#006d2c" />
          <text x="135" y="78" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="12" fontWeight="900" fill="#ffffff">
            CLUE 1 UNLOCKED
          </text>
          <rect x="54" y="96" width="162" height="30" rx="10" fill="#ffb020" />
          <text x="135" y="116" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="12" fontWeight="900" fill="#00441b">
            CLUE 2 UNLOCKED
          </text>
          <rect x="54" y="134" width="162" height="30" rx="10" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="135" y="154" textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="12" fontWeight="800" fill="#777777">
            CLUE 3 LOCKED
          </text>
        </g>
      )}

      {gameId === 'detective-mode' && (
        <g>
          <rect x="56" y="58" width="120" height="122" rx="14" fill="#ffffff" stroke="#c7e9c0" strokeWidth="2.5" />
          <rect x="72" y="76" width="66" height="9" rx="4.5" fill="#00441b" />
          <rect x="72" y="94" width="84" height="8" rx="4" fill="#74c476" />
          <rect x="72" y="110" width="72" height="8" rx="4" fill="#c7e9c0" />
          <rect x="72" y="132" width="52" height="22" rx="7" fill="#e5f5e0" />
          <circle cx="168" cy="128" r="34" fill="#ffb020" fillOpacity="0.25" stroke="#006d2c" strokeWidth="6" />
          <line x1="193" y1="153" x2="214" y2="174" stroke="#00441b" strokeWidth="8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function QrCodeCard({
  compact = false,
  layout = 'vertical',
}: {
  compact?: boolean;
  layout?: 'vertical' | 'horizontal';
}) {
  const cells: Array<[number, number]> = [
    [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [4, 1], [0, 2], [2, 2], [4, 2], [0, 3], [4, 3], [0, 4], [1, 4], [2, 4], [3, 4], [4, 4],
    [10, 0], [11, 0], [12, 0], [13, 0], [14, 0], [10, 1], [14, 1], [10, 2], [12, 2], [14, 2], [10, 3], [14, 3], [10, 4], [11, 4], [12, 4], [13, 4], [14, 4],
    [0, 10], [1, 10], [2, 10], [3, 10], [4, 10], [0, 11], [4, 11], [0, 12], [2, 12], [4, 12], [0, 13], [4, 13], [0, 14], [1, 14], [2, 14], [3, 14], [4, 14],
    [6, 0], [8, 0], [7, 1], [6, 2], [8, 2], [7, 3], [6, 4], [8, 4],
    [0, 6], [2, 6], [4, 6], [6, 6], [8, 6], [10, 6], [12, 6], [14, 6],
    [1, 7], [3, 7], [5, 7], [7, 7], [9, 7], [11, 7], [13, 7],
    [0, 8], [2, 8], [5, 8], [6, 8], [8, 8], [10, 8], [13, 8], [14, 8],
    [6, 9], [8, 9], [11, 9], [12, 9], [14, 9],
    [6, 10], [7, 10], [9, 10], [10, 10], [12, 10], [14, 10],
    [7, 11], [8, 11], [10, 11], [11, 11], [13, 11],
    [6, 12], [8, 12], [9, 12], [12, 12], [14, 12],
    [7, 13], [10, 13], [11, 13], [13, 13], [14, 13],
    [6, 14], [8, 14], [10, 14], [12, 14], [13, 14],
  ];

  if (layout === 'horizontal') {
    return (
      <div
        className="inline-flex items-center gap-4 rounded-2xl p-3.5 pr-6 shadow-elevated text-left"
        style={{ backgroundColor: '#ffffff' }}
      >
        <svg
          width="88"
          height="88"
          viewBox="0 0 150 150"
          role="img"
          aria-label="QR code to install Aralcade GO"
          className="shrink-0"
        >
          {cells.map(([x, y]) => (
            <rect
              key={`${x}-${y}`}
              x={x * 10}
              y={y * 10}
              width="8.5"
              height="8.5"
              rx="1.5"
              fill="#00441b"
            />
          ))}
        </svg>
        <div className="space-y-1 max-w-[170px]">
          <p className="text-sm sm:text-base font-black text-[#00441b] leading-tight">
            Scan to install
          </p>
          <p className="text-xs font-semibold text-[#3f6b4f] leading-snug">
            Get the Android app or the web app on your phone
          </p>
        </div>
      </div>
    );
  }

  const qrSize = compact ? 104 : 148;

  return (
    <div className={compact ? 'relative inline-flex p-1.5' : 'relative inline-flex p-2'}>
      {/* Glowing corner scan brackets with gentle pulse */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.45, 1, 0.45], scale: [0.99, 1.02, 0.99] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0"
      >
        <span className="absolute top-0 left-0 h-4 w-4 rounded-tl-xl border-t-[3px] border-l-[3px] border-arcade-gold" />
        <span className="absolute top-0 right-0 h-4 w-4 rounded-tr-xl border-t-[3px] border-r-[3px] border-arcade-gold" />
        <span className="absolute bottom-0 left-0 h-4 w-4 rounded-bl-xl border-b-[3px] border-l-[3px] border-arcade-gold" />
        <span className="absolute bottom-0 right-0 h-4 w-4 rounded-br-xl border-b-[3px] border-r-[3px] border-arcade-gold" />
      </motion.div>

      <div
        className={[
          'relative inline-flex flex-col items-center rounded-2xl shadow-elevated',
          compact ? 'p-3' : 'p-4',
        ].join(' ')}
        style={{ backgroundColor: '#ffffff' }}
      >
        <svg
          width={qrSize}
          height={qrSize}
          viewBox="0 0 150 150"
          role="img"
          aria-label="QR code to open Aralcade GO on your phone"
        >
          {cells.map(([x, y]) => (
            <rect
              key={`${x}-${y}`}
              x={x * 10}
              y={y * 10}
              width="8.5"
              height="8.5"
              rx="1.5"
              fill="#00441b"
            />
          ))}
        </svg>
        <span
          className={[
            'font-extrabold text-[#00441b]',
            compact ? 'mt-2 text-[10px]' : 'mt-2.5 text-[11px]',
          ].join(' ')}
        >
          Scan to open on your phone
        </span>
      </div>
    </div>
  );
}
