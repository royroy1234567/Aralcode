 import { useRef, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from 'framer-motion';

export interface HowItWorksStepItem {
  step: string;
  icon: ReactNode;
  title: string;
  body: string;
}

interface HowItWorks3DCardsProps {
  steps: HowItWorksStepItem[];
  iconVariants: Record<string, Variants>;
  isDark: boolean;
}

function Step3DCard({
  item,
  index,
  scrollYProgress,
  iconVariant,
  isDark,
}: {
  item: HowItWorksStepItem;
  index: number;
  scrollYProgress: MotionValue<number>;
  iconVariant: Variants;
  isDark: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Each card flies in from its own distinct 3D corner/angle before locking cleanly into place
  const ENTRY_ANGLES = [
    { x: -260, y: -170, z: -900, rx: -36, ry: 42, rz: -16 }, // Step 1: far top-left
    { x: -110, y: 220, z: -960, rx: 46, ry: 22, rz: 10 },   // Step 2: far bottom-left
    { x: 110, y: -190, z: -960, rx: -40, ry: -24, rz: -10 }, // Step 3: far top-right
    { x: 260, y: 190, z: -900, rx: 42, ry: -42, rz: 16 },    // Step 4: far bottom-right
  ];
  const entry = ENTRY_ANGLES[index] ?? ENTRY_ANGLES[0];

  const start = index * 0.04;
  const mid = Math.min(0.6, start + 0.42);
  const end = 1;

  const rawScrollZ = useTransform(scrollYProgress, [start, mid, end], [entry.z, 0, -110]);
  const rawScrollX = useTransform(scrollYProgress, [start, mid, end], [entry.x, 0, entry.x * 0.08]);
  const rawScrollY = useTransform(scrollYProgress, [start, mid, end], [entry.y, 0, -20]);
  const rawScrollScale = useTransform(scrollYProgress, [start, mid, end], [0.34, 1, 0.94]);
  const rawScrollRotateX = useTransform(scrollYProgress, [start, mid, end], [entry.rx, 0, -6]);
  const rawScrollRotateY = useTransform(scrollYProgress, [start, mid, end], [entry.ry, 0, -entry.ry * 0.12]);
  const rawScrollRotateZ = useTransform(scrollYProgress, [start, mid, end], [entry.rz, 0, 0]);
  const scrollOpacity = useTransform(scrollYProgress, [start, start + 0.26], [0.05, 1]);

  const scrollZ = useSpring(rawScrollZ, { stiffness: 120, damping: 22 });
  const scrollX = useSpring(rawScrollX, { stiffness: 120, damping: 22 });
  const scrollY = useSpring(rawScrollY, { stiffness: 120, damping: 22 });
  const scrollScale = useSpring(rawScrollScale, { stiffness: 120, damping: 22 });
  const scrollRotateX = useSpring(rawScrollRotateX, { stiffness: 120, damping: 22 });
  const scrollRotateY = useSpring(rawScrollRotateY, { stiffness: 120, damping: 22 });
  const scrollRotateZ = useSpring(rawScrollRotateZ, { stiffness: 120, damping: 22 });

  // Interactive 3D pointer tilt on hover
  const hoverTiltX = useMotionValue(0);
  const hoverTiltY = useMotionValue(0);
  const smoothTiltX = useSpring(hoverTiltX, { stiffness: 260, damping: 22 });
  const smoothTiltY = useSpring(hoverTiltY, { stiffness: 260, damping: 22 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    hoverTiltX.set(-py * 14);
    hoverTiltY.set(px * 14);
  };

  const handlePointerLeave = () => {
    hoverTiltX.set(0);
    hoverTiltY.set(0);
  };

  return (
    <div style={{ perspective: '800px' }} className="h-full">
      <motion.div
        style={{
          z: scrollZ,
          x: scrollX,
          y: scrollY,
          scale: scrollScale,
          rotateX: scrollRotateX,
          rotateY: scrollRotateY,
          rotateZ: scrollRotateZ,
          opacity: scrollOpacity,
          transformStyle: 'preserve-3d',
        }}
        className="h-full"
      >
        <motion.div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{
            rotateX: smoothTiltX,
            rotateY: smoothTiltY,
            transformStyle: 'preserve-3d',
          }}
          whileHover="hover"
          animate="rest"
          className={[
            'group relative h-full rounded-2xl border p-6 flex flex-col gap-5 transition-colors duration-300',
            isDark
              ? 'bg-[#12301f] border-[#1c4a2f] hover:border-[#FFB020]/70 shadow-[0_18px_36px_-12px_rgba(4,17,10,0.75)]'
              : 'bg-[#ffffff] border-green-2 hover:border-green-5 shadow-[0_16px_32px_-12px_rgba(0,68,27,0.14)]',
          ].join(' ')}
        >
          {/* Subtle 3D glossy rim highlight */}
          <div
            aria-hidden="true"
            className={[
              'pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300',
              isDark
                ? 'bg-gradient-to-br from-[#a1d99b]/12 via-transparent to-[#FFB020]/10'
                : 'bg-gradient-to-br from-green-2/50 via-transparent to-[#FFB020]/12',
            ].join(' ')}
          />

          {/* Bottom 3D depth edge */}
          <div
            aria-hidden="true"
            className={[
              'pointer-events-none absolute inset-x-3 -bottom-[5px] h-[5px] rounded-b-xl transition-colors',
              isDark ? 'bg-[#1c4a2f]' : 'bg-green-3/80',
            ].join(' ')}
          />

          <div
            style={{ transform: 'translateZ(26px)' }}
            className="relative z-10 flex items-start justify-between gap-2"
          >
            <motion.span
              variants={iconVariant}
              className={[
                'flex h-11 w-11 items-center justify-center rounded-xl shadow-soft',
                isDark ? 'bg-[#1a4a2e] text-[#a1d99b]' : 'bg-green-2 text-green-8',
              ].join(' ')}
            >
              {item.icon}
            </motion.span>
            <span
              className={[
                'text-2xl font-black leading-none',
                isDark ? 'text-[#1c4a2f] group-hover:text-[#FFB020]' : 'text-green-3 group-hover:text-[#1f8040]',
                'transition-colors duration-300',
              ].join(' ')}
            >
              {item.step}
            </span>
          </div>

          <div style={{ transform: 'translateZ(18px)' }} className="relative z-10">
            <h3
              className={[
                'text-lg font-extrabold',
                isDark ? 'text-[#e5f5e0]' : 'text-green-9',
              ].join(' ')}
            >
              {item.title}
            </h3>
            <p
              className={[
                'mt-2 text-sm font-medium leading-relaxed',
                isDark ? 'text-[#a1d99b]' : 'text-ink-secondary',
              ].join(' ')}
            >
              {item.body}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function HowItWorks3DCards({
  steps,
  iconVariants,
  isDark,
}: HowItWorks3DCardsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  return (
    <div ref={containerRef} className="relative">
      {/* Animated SVG Dashed Connector Line (Desktop) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 60"
        preserveAspectRatio="none"
        className="pointer-events-none hidden lg:block absolute top-11 left-[12%] right-[12%] w-[76%] h-10 z-0"
      >
        <motion.path
          d="M 0 30 Q 250 6 500 30 T 1000 30"
          fill="none"
          stroke={isDark ? '#1c4a2f' : '#a1d99b'}
          strokeWidth="3"
          strokeDasharray="8 8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        />
      </svg>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((item, idx) => (
          <Step3DCard
            key={item.step}
            item={item}
            index={idx}
            scrollYProgress={scrollYProgress}
            iconVariant={iconVariants[item.step]}
            isDark={isDark}
          />
        ))}
      </div>
    </div>
  );
}
