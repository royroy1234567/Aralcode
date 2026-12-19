import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

type CursorVariant = 'default' | 'pointer' | 'grab';

export function ArcadeCursor({ isDark = true }: { isDark?: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Inner dot follows tightly; outer ring trails with silky spring physics
  const dotX = useSpring(mouseX, { stiffness: 1200, damping: 45, mass: 0.2 });
  const dotY = useSpring(mouseY, { stiffness: 1200, damping: 45, mass: 0.2 });
  const ringX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.5 });
  const ringY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.5 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) return;

    const enableTimer = window.setTimeout(() => setEnabled(true), 0);

    const handleMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setVariant('default');
        return;
      }

      if (target.closest('canvas')) {
        setVariant('grab');
      } else if (target.closest('button, a, [role="button"], [role="tab"], input, select')) {
        setVariant('pointer');
      } else {
        setVariant('default');
      }
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => setVisible(false);
    const handleEnter = () => setVisible(true);

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleLeave);
    document.documentElement.addEventListener('mouseenter', handleEnter);

    return () => {
      window.clearTimeout(enableTimer);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.documentElement.removeEventListener('mouseleave', handleLeave);
      document.documentElement.removeEventListener('mouseenter', handleEnter);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const ringScale = isPressed
    ? 0.78
    : variant === 'grab'
      ? 1.7
      : variant === 'pointer'
        ? 1.5
        : 1;

  const dotScale = isPressed ? 1.45 : variant === 'pointer' ? 0.5 : variant === 'grab' ? 0 : 1;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Trailing Glowing Outer Ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: ringScale,
          opacity: visible ? 1 : 0,
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className={[
          'fixed top-0 left-0 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors duration-200',
          variant === 'pointer'
            ? 'border-[#FFB020] bg-[#FFB020]/15'
            : variant === 'grab'
              ? 'border-[#FFB020] bg-[#1f8040]/25 backdrop-blur-[1px]'
              : isDark
                ? 'border-[#a1d99b]/70 bg-[#1f8040]/10'
                : 'border-[#1f8040]/60 bg-[#1f8040]/5',
        ].join(' ')}
      >
        {variant === 'grab' && (
          <span className="text-[8px] font-black tracking-wider text-[#FFB020] select-none">
            SPIN
          </span>
        )}
      </motion.div>

      {/* Crisp Inner Arcade Dot */}
      <motion.div
        style={{ x: dotX, y: dotY }}
        animate={{
          scale: dotScale,
          opacity: visible ? 1 : 0,
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
        className={[
          'fixed top-0 left-0 -ml-1.5 -mt-1.5 h-3 w-3 rounded-full shadow-soft',
          isDark ? 'bg-[#FFB020]' : 'bg-[#1f8040]',
        ].join(' ')}
      />
    </div>
  );
}
