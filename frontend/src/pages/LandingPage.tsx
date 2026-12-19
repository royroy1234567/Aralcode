import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from 'framer-motion';
import {
  CircleDollarSign,
  FileText,
  Flame,
  Heart,
  Moon,
  Play,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';
import { LEARN_GAMES } from '../data/learnGames';
import type { LearnGameId } from '../types/learn';
import { ArcadeCursor } from '../components/landing/ArcadeCursor';
import { GameWheel3D } from '../components/landing/GameWheel3D';
import { HowItWorks3DCards } from '../components/landing/HowItWorks3DCards';
import {
  DownloadSectionBg,
  FeaturesStripBg,
  HeroSectionBg,
  HowItWorksBg,
  MiniGamesBg,
} from '../components/landing/LandingBackgrounds';
import { HeroPhoneMockup, QrCodeCard } from '../components/landing/LandingIllustrations';

export interface LandingPageProps {
  onTryLiveDemo: () => void;
  onDownloadApk: () => void;
  onInstallPwa?: () => void;
}

const GAME_HIGHLIGHTS: Record<LearnGameId, string[]> = {
  'flashcard-review': [
    'See the definition first and flip to reveal the term',
    'Self-grade recall to focus on cards you miss',
    'Supports shuffled, due-only, and full-deck sessions',
  ],
  'multiple-choice': [
    'Randomly mixes definition-to-term and term-to-definition prompts',
    'Smart distractors pulled from your own deck',
    'Instant feedback and streak tracking on every question',
  ],
  'true-or-false': [
    'Rapid-fire verification of term and definition pairs',
    'Ideal for quick 2-minute warm-ups before class',
    'Immediate explanations when a statement is false',
  ],
  'matching-game': [
    'Pair terms with their matching definitions on an interactive board',
    'Configurable pair counts to match your study pace',
    'Tracks accuracy and clears matched pairs smoothly',
  ],
  'fill-in-the-blank': [
    'Randomly prompts for either the missing term or definition',
    'Optional hint reveal when you get stuck on tricky wording',
    'Strengthens active recall beyond passive recognition',
  ],
  'typing-challenge': [
    'Read the definition and type the exact matching term',
    'Configurable strict or lenient spelling tolerance',
    'Locks in spelling and exam-ready precision',
  ],
  'timed-quiz': [
    'Beat the per-question countdown timer for speed bonuses',
    'Adjustable time limits to simulate real exam pressure',
    'Full score, accuracy, and completion time summary',
  ],
  'memory-match': [
    'Flip face-down cards to uncover matching term & definition pairs',
    'Builds visual memory alongside conceptual recall',
    'Tracks moves and accuracy across every round',
  ],
  'word-scramble': [
    'Unscramble shuffled letter tiles using the definition as your clue',
    'Tap tiles or type answers with built-in Shuffle and Hint tools',
    'Handles multi-word terms and special characters cleanly',
  ],
  'crossword-challenge': [
    'Auto-generates intersecting Across and Down grids from your deck',
    'Tap any clue to highlight its cells and fill in letters',
    'Randomized puzzle layout every time you start a new run',
  ],
  'hidden-clues': [
    'Unlock progressive clues derived directly from your definition',
    'Guess the hidden term early to earn higher points',
    'Skip or reveal extra hints without giving away the answer',
  ],
  'detective-mode': [
    'Solve multi-stage cases using definitions as investigation clues',
    'Pick the right suspect term from deck-based distractors',
    'Crack every stage to earn the Case Solved reward',
  ],
  'quiz-maze': [
    'Navigate a randomized maze from start to exit using your deck',
    'Choose the right term at every fork to unlock the path forward',
    'Always generates a guaranteed solvable route to victory',
  ],
};

const HERO_CONTAINER_VARIANTS: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const HERO_ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const STEP_ICON_VARIANTS: Record<string, Variants> = {
  '1': {
    rest: { rotate: 0, scale: 1 },
    hover: {
      rotate: -10,
      scale: 1.08,
      transition: { type: 'spring', stiffness: 400, damping: 18 },
    },
  },
  '2': {
    rest: { rotate: 0, scale: 1 },
    hover: {
      rotate: 14,
      scale: [1, 1.18, 1.08],
      transition: { duration: 0.45, ease: 'easeOut' },
    },
  },
  '3': {
    rest: { x: 0, scale: 1 },
    hover: {
      x: 3,
      scale: 1.1,
      transition: { type: 'spring', stiffness: 420, damping: 18 },
    },
  },
  '4': {
    rest: { rotate: 0, y: 0, scale: 1 },
    hover: {
      rotate: 12,
      y: -3,
      scale: 1.1,
      transition: { type: 'spring', stiffness: 420, damping: 16 },
    },
  },
};

function AnimatedCounter({
  target,
  suffix = '',
  formatCommas = false,
}: {
  target: number;
  suffix?: string;
  formatCommas?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(0, target, {
      duration: 1.2,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
  }, [isInView, target]);

  const formatted = formatCommas ? displayValue.toLocaleString() : String(displayValue);
  return (
    <span ref={ref}>
      {formatted}
      {suffix}
    </span>
  );
}

function AralcadeGoWordmark({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const isDark = tone === 'dark';
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <span
        className="inline-flex items-end gap-[2px] text-[22px] font-black leading-none tracking-[-0.5px]"
        style={{ color: isDark ? '#e5f5e0' : '#00441b' }}
      >
        <span className="inline-flex mb-[1px]">
          <svg width="16" height="19" viewBox="4 4 32 36" aria-hidden="true">
            <path
              d="M4 40V20A16 16 0 0 1 36 20V40L28 34L20 40L12 34Z"
              fill="#1f8040"
              stroke="#1f8040"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="14" cy="21" r="2.8" fill="#ffffff" />
            <circle cx="26" cy="21" r="2.8" fill="#ffffff" />
          </svg>
        </span>
        <span>ralcade</span>
      </span>
      <span
        className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-black tracking-wide"
        style={{ backgroundColor: '#FFB020', color: '#00441b' }}
      >
        GO
      </span>
    </span>
  );
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LANDING_THEME_KEY = 'aralcade_landing_dark_mode';

export function LandingPage({
  onTryLiveDemo,
  onDownloadApk,
}: LandingPageProps) {
  const [activeGameTab, setActiveGameTab] = useState<LearnGameId>(LEARN_GAMES[0].id);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem(LANDING_THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return true;
  });

  const toggleDarkMode = () => {
    setIsDark((prev) => {
      const next = !prev;
      window.localStorage.setItem(LANDING_THEME_KEY, next ? 'dark' : 'light');
      return next;
    });
  };

  const heroSectionRef = useRef<HTMLElement>(null);
  const howHeaderRef = useRef<HTMLDivElement>(null);
  const gamesHeaderRef = useRef<HTMLDivElement>(null);
  const featuresSectionRef = useRef<HTMLElement>(null);
  const downloadSectionRef = useRef<HTMLElement>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setIsScrolled(latest > 40);
  });

  // Hero scroll-linked gentle parallax
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, -28]);
  const heroTextOpacity = useTransform(heroScrollProgress, [0, 0.85], [1, 0.35]);

  // How It Works header scroll-linked 3D zoom-in
  const { scrollYProgress: howHeaderProgress } = useScroll({
    target: howHeaderRef,
    offset: ['start end', 'center center'],
  });
  const howTitleY = useSpring(useTransform(howHeaderProgress, [0, 0.75], [48, 0]), {
    stiffness: 140,
    damping: 22,
  });
  const howTitleScale = useSpring(useTransform(howHeaderProgress, [0, 0.75], [0.72, 1]), {
    stiffness: 140,
    damping: 22,
  });
  const howTitleRotateX = useSpring(useTransform(howHeaderProgress, [0, 0.75], [28, 0]), {
    stiffness: 140,
    damping: 22,
  });
  const howTitleOpacity = useTransform(howHeaderProgress, [0, 0.45], [0, 1]);

  const howSubY = useSpring(useTransform(howHeaderProgress, [0.12, 0.85], [34, 0]), {
    stiffness: 140,
    damping: 22,
  });
  const howSubScale = useSpring(useTransform(howHeaderProgress, [0.12, 0.85], [0.85, 1]), {
    stiffness: 140,
    damping: 22,
  });
  const howSubOpacity = useTransform(howHeaderProgress, [0.12, 0.6], [0, 1]);

  // Mini-Games header scroll-linked 3D zoom-in
  const { scrollYProgress: gamesHeaderProgress } = useScroll({
    target: gamesHeaderRef,
    offset: ['start end', 'center center'],
  });
  const gamesTitleY = useSpring(useTransform(gamesHeaderProgress, [0, 0.75], [44, 0]), {
    stiffness: 140,
    damping: 22,
  });
  const gamesTitleScale = useSpring(useTransform(gamesHeaderProgress, [0, 0.75], [0.74, 1]), {
    stiffness: 140,
    damping: 22,
  });
  const gamesTitleRotateX = useSpring(useTransform(gamesHeaderProgress, [0, 0.75], [26, 0]), {
    stiffness: 140,
    damping: 22,
  });
  const gamesTitleOpacity = useTransform(gamesHeaderProgress, [0, 0.45], [0, 1]);

  const gamesSubY = useSpring(useTransform(gamesHeaderProgress, [0.12, 0.85], [30, 0]), {
    stiffness: 140,
    damping: 22,
  });
  const gamesSubOpacity = useTransform(gamesHeaderProgress, [0.12, 0.6], [0, 1]);

  // Gamification Bento Strip scroll-linked 3D fan-in (Left, Center, Right)
  const { scrollYProgress: featuresProgress } = useScroll({
    target: featuresSectionRef,
    offset: ['start end', 'center center'],
  });
  const featLeftX = useSpring(useTransform(featuresProgress, [0, 0.8], [-110, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featLeftY = useSpring(useTransform(featuresProgress, [0, 0.8], [56, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featLeftRotateY = useSpring(useTransform(featuresProgress, [0, 0.8], [20, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featLeftScale = useSpring(useTransform(featuresProgress, [0, 0.8], [0.86, 1]), {
    stiffness: 130,
    damping: 22,
  });

  const featCenterY = useSpring(useTransform(featuresProgress, [0.06, 0.88], [92, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featCenterRotateX = useSpring(useTransform(featuresProgress, [0.06, 0.88], [22, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featCenterScale = useSpring(useTransform(featuresProgress, [0.06, 0.88], [0.82, 1]), {
    stiffness: 130,
    damping: 22,
  });

  const featRightX = useSpring(useTransform(featuresProgress, [0, 0.8], [110, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featRightY = useSpring(useTransform(featuresProgress, [0, 0.8], [56, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featRightRotateY = useSpring(useTransform(featuresProgress, [0, 0.8], [-20, 0]), {
    stiffness: 130,
    damping: 22,
  });
  const featRightScale = useSpring(useTransform(featuresProgress, [0, 0.8], [0.86, 1]), {
    stiffness: 130,
    damping: 22,
  });
  const featOpacity = useTransform(featuresProgress, [0, 0.45], [0.08, 1]);

  // FAQ section scroll-linked zoom & lift
  const { scrollYProgress: faqScrollProgress } = useScroll({
    target: downloadSectionRef,
    offset: ['start end', 'center center'],
  });
  const faqScale = useSpring(
    useTransform(faqScrollProgress, [0, 1], [0.92, 1]),
    { stiffness: 150, damping: 24 },
  );
  const faqY = useSpring(
    useTransform(faqScrollProgress, [0, 1], [36, 0]),
    { stiffness: 150, damping: 24 },
  );

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className={[
        'min-h-screen flex flex-col transition-colors duration-300',
        isDark ? 'bg-[#0a1f13] text-[#e5f5e0]' : 'bg-green-1 text-ink-primary',
      ].join(' ')}
    >
      <ArcadeCursor isDark={isDark} />
      {/* 1. Top Navbar — Transparent at scrollY=0, Frosted Glass past 40px + Scroll Progress Bar */}
      <header
        className={[
          'sticky top-0 z-40 border-b transition-all duration-300',
          isScrolled
            ? isDark
              ? 'backdrop-blur-md bg-[#0a1f13]/85 border-[#1c4a2f] shadow-soft'
              : 'backdrop-blur-md bg-white/80 border-green-2 shadow-soft'
            : 'bg-transparent border-transparent',
        ].join(' ')}
      >
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothScrollProgress }}
          className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-[#1f8040] via-green-5 to-[#FFB020]"
        />
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 rounded-lg"
          >
            <AralcadeGoWordmark tone={isDark ? 'dark' : 'light'} />
          </a>

          <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className={[
                'text-sm font-extrabold transition-colors',
                isDark
                  ? 'text-[#e5f5e0] hover:text-[#a1d99b]'
                  : 'text-green-9 hover:text-green-7',
              ].join(' ')}
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mini-games')}
              className={[
                'text-sm font-extrabold transition-colors',
                isDark
                  ? 'text-[#e5f5e0] hover:text-[#a1d99b]'
                  : 'text-green-9 hover:text-green-7',
              ].join(' ')}
            >
              Mini-Games
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className={[
                'text-sm font-extrabold transition-colors',
                isDark
                  ? 'text-[#e5f5e0] hover:text-[#a1d99b]'
                  : 'text-green-9 hover:text-green-7',
              ].join(' ')}
            >
              How It Works
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={toggleDarkMode}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={[
                'flex h-10 w-10 items-center justify-center rounded-xl border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                isDark
                  ? 'bg-[#12301f] border-[#1c4a2f] text-[#FFB020] hover:bg-[#1a4a2e]'
                  : 'bg-white border-green-3 text-green-9 hover:bg-green-2/60',
              ].join(' ')}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 450, damping: 22 }}
              onClick={onDownloadApk}
              className="rounded-xl bg-[#1f8040] hover:bg-green-7 px-4 py-2.5 sm:px-5 text-xs sm:text-sm font-extrabold text-white shadow-soft transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
            >
              Download App
            </motion.button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* 2. Hero Section — Staggered Text Reveal + Scroll Parallax + Live Phone Loop */}
        <section
          ref={heroSectionRef}
          className="relative overflow-hidden"
        >
          <HeroSectionBg isDark={isDark} />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-6 pb-12 sm:px-8 sm:pt-8 sm:pb-14 lg:pt-10 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10">
              <motion.div
                style={{ y: heroTextY, opacity: heroTextOpacity }}
                variants={HERO_CONTAINER_VARIANTS}
                initial="hidden"
                animate="visible"
                className="space-y-6 text-center lg:text-left lg:-mt-12"
              >

                <motion.h1
                  variants={HERO_ITEM_VARIANTS}
                  className={[
                    'text-4xl sm:text-5xl lg:text-[52px] font-black leading-[1.08] tracking-tight transition-colors',
                    isDark ? 'text-[#e5f5e0]' : 'text-green-9',
                  ].join(' ')}
                >
                  Turn your lecture notes into playable mini-games.
                </motion.h1>

                <motion.p
                  variants={HERO_ITEM_VARIANTS}
                  className={[
                    'text-sm sm:text-base font-semibold leading-relaxed max-w-lg mx-auto lg:mx-0 transition-colors',
                    isDark ? 'text-[#a1d99b]' : 'text-ink-secondary',
                  ].join(' ')}
                >
                  Upload your PDFs, slides, or notes and master every exam through 3-lane arcade
                  runners, word rescue challenges, and smart flashcards.
                </motion.p>

                <motion.div
                  variants={HERO_ITEM_VARIANTS}
                  className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2"
                >
                  <QrCodeCard layout="horizontal" />

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    onClick={onTryLiveDemo}
                    className={[
                      'inline-flex items-center justify-center rounded-2xl px-6 py-3.5 text-sm sm:text-base font-extrabold border shadow-soft transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                      isDark
                        ? 'bg-[#12301f] hover:bg-[#1a4a2e] text-[#e5f5e0] border-[#a1d99b]'
                        : 'bg-white hover:bg-green-2/50 text-green-9 border-green-3',
                    ].join(' ')}
                  >
                    Try Live Demo
                  </motion.button>
                </motion.div>
              </motion.div>

              <HeroPhoneMockup isDark={isDark} />
            </div>
          </div>
        </section>

        {/* 3. How It Works — Staggered Entrance, Animated Dashed Connector, Micro-Icon Hover */}
        <section
          id="how-it-works"
          className={[
            'relative overflow-hidden py-16 sm:py-20 border-y transition-colors duration-300',
            isDark ? 'bg-[#0d2618] border-[#1c4a2f]' : 'bg-white border-green-2/70',
          ].join(' ')}
        >
          <HowItWorksBg isDark={isDark} />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div
              ref={howHeaderRef}
              style={{ perspective: '900px' }}
              className="text-center max-w-2xl mx-auto mb-12"
            >
              <motion.h2
                style={{
                  y: howTitleY,
                  scale: howTitleScale,
                  rotateX: howTitleRotateX,
                  opacity: howTitleOpacity,
                  transformStyle: 'preserve-3d',
                }}
                className={[
                  'text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight leading-tight',
                  isDark ? 'text-[#e5f5e0]' : 'text-green-9',
                ].join(' ')}
              >
                How it works
              </motion.h2>
              <motion.p
                style={{
                  y: howSubY,
                  scale: howSubScale,
                  opacity: howSubOpacity,
                }}
                className={[
                  'mt-3 text-base sm:text-lg font-semibold',
                  isDark ? 'text-[#a1d99b]' : 'text-ink-secondary',
                ].join(' ')}
              >
                From messy notes to mastery in four steps
              </motion.p>
            </div>

            <HowItWorks3DCards
              isDark={isDark}
              iconVariants={STEP_ICON_VARIANTS}
              steps={[
                {
                  step: '1',
                  icon: <FileText className="w-5 h-5" />,
                  title: 'Drop your notes',
                  body: 'Paste your reviewer, snap a photo, or upload a PDF or PPTX file.',
                },
                {
                  step: '2',
                  icon: <Sparkles className="w-5 h-5" />,
                  title: 'AI builds your deck',
                  body: 'Aralcade GO extracts key terms, definitions, and smart distractors in seconds.',
                },
                {
                  step: '3',
                  icon: <Play className="w-5 h-5" />,
                  title: 'Play to master',
                  body: 'Fast-paced mini-games adapt to the exact questions you keep missing.',
                },
                {
                  step: '4',
                  icon: <CircleDollarSign className="w-5 h-5" />,
                  title: 'Play & unlock games',
                  body: 'Earn coins from review sessions and high scores to permanently unlock new mini-games.',
                },
              ]}
            />
          </div>
        </section>

        {/* 4. Mini-Games Showcase — Shared-Element Tab Pill + Crossfade Slide Preview */}
        <section
          id="mini-games"
          className={[
            'relative overflow-hidden py-16 sm:py-20 transition-colors duration-300',
            isDark ? 'bg-[#0a1f13]' : 'bg-green-1',
          ].join(' ')}
        >
          <MiniGamesBg isDark={isDark} />
          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-3 sm:px-6">
            <div
              ref={gamesHeaderRef}
              style={{ perspective: '900px' }}
              className="text-center max-w-xl mx-auto mb-8"
            >
              <motion.h2
                style={{
                  y: gamesTitleY,
                  scale: gamesTitleScale,
                  rotateX: gamesTitleRotateX,
                  opacity: gamesTitleOpacity,
                  transformStyle: 'preserve-3d',
                }}
                className={[
                  'text-2xl sm:text-3xl font-black tracking-tight',
                  isDark ? 'text-[#e5f5e0]' : 'text-green-9',
                ].join(' ')}
              >
                More than plain quizzes
              </motion.h2>
              <motion.p
                style={{
                  y: gamesSubY,
                  opacity: gamesSubOpacity,
                }}
                className={[
                  'mt-2 text-sm font-semibold',
                  isDark ? 'text-[#a1d99b]' : 'text-ink-secondary',
                ].join(' ')}
              >
                Pick a mini-game and review the way you like
              </motion.p>
            </div>

            {/* Interactive Three.js 3D Spinning Card Ring — all details & highlights inside each 3D card */}
            <GameWheel3D
              games={LEARN_GAMES}
              highlights={GAME_HIGHLIGHTS}
              activeGameId={activeGameTab}
              onSelectGame={setActiveGameTab}
              isDark={isDark}
            />
          </div>
        </section>

        {/* 5. Gamification & Progress Strip — Frosted Glass Bento Widgets */}
        <section
          ref={featuresSectionRef}
          id="features"
          className={[
            'relative overflow-hidden text-[#e5f5e0] py-14 sm:py-16 transition-colors duration-300',
            isDark ? 'bg-[#0f4a28]' : 'bg-green-8 text-white',
          ].join(' ')}
        >
          <FeaturesStripBg />
          <div
            style={{ perspective: '1000px' }}
            className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6"
          >
            {/* Widget 1: Daily Streaks & XP */}
            <motion.div
              style={{
                x: featLeftX,
                y: featLeftY,
                rotateY: featLeftRotateY,
                scale: featLeftScale,
                opacity: featOpacity,
                transformStyle: 'preserve-3d',
              }}
              whileHover={{ y: -4 }}
              className="rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/15 hover:border-[#FFB020]/50 p-6 flex flex-col justify-between gap-5 shadow-soft transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={[
                      'inline-flex h-11 w-11 items-center justify-center rounded-xl shadow-soft',
                      isDark ? 'bg-[#1a4a2e]' : 'bg-white',
                    ].join(' ')}
                  >
                    <Flame className="w-5 h-5 fill-[#F97316] text-[#F97316]" />
                  </span>
                  <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-black text-[#FFB020]">
                    <AnimatedCounter target={14} suffix=" Days" />
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#e5f5e0]">
                  Daily streaks &amp; XP
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#a1d99b] leading-relaxed">
                  Track study consistency without burnout.
                </p>
              </div>

              {/* Mini 7-Day Streak Dots + Daily Goal Fill */}
              <div className="rounded-xl bg-black/15 border border-white/10 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-1">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                    const isDone = idx < 6;
                    return (
                      <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1">
                        <span
                          className={[
                            'flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black',
                            isDone
                              ? 'bg-[#FFB020] text-[#00441b]'
                              : 'bg-white/15 text-[#a1d99b] ring-1 ring-[#FFB020]/60',
                          ].join(' ')}
                        >
                          {isDone ? '✓' : '·'}
                        </span>
                        <span className="text-[9px] font-bold text-[#a1d99b]">{day}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#e5f5e0]">
                    <span>Daily Goal</span>
                    <span className="text-[#FFB020]">85%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-green-9/80 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 0.85 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 1.1, ease: 'easeOut' }}
                      className="h-full w-full origin-left rounded-full bg-[#FFB020]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Widget 2: Coin Shop & Unlockables */}
            <motion.div
              style={{
                y: featCenterY,
                rotateX: featCenterRotateX,
                scale: featCenterScale,
                opacity: featOpacity,
                transformStyle: 'preserve-3d',
              }}
              whileHover={{ y: -4 }}
              className="rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/15 hover:border-[#FFB020]/50 p-6 flex flex-col justify-between gap-5 shadow-soft transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={[
                      'inline-flex h-11 w-11 items-center justify-center rounded-xl shadow-soft',
                      isDark ? 'bg-[#1a4a2e]' : 'bg-white',
                    ].join(' ')}
                  >
                    <CircleDollarSign className="w-5 h-5 text-[#FFB020]" />
                  </span>
                  <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-black text-[#FFB020]">
                    <AnimatedCounter target={1250} formatCommas suffix=" Coins" />
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#e5f5e0]">
                  Coin shop &amp; unlockables
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#a1d99b] leading-relaxed">
                  Earn coins from high scores to unlock mini-games and runner skins.
                </p>
              </div>

              {/* Floating Unlockable Game & Skin Chips */}
              <div className="rounded-xl bg-black/15 border border-white/10 p-3.5 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { label: 'Matching', price: '100', dot: 'bg-[#FFB020]', delay: 0 },
                    { label: 'Quiz Maze', price: '200', dot: 'bg-green-4', delay: 0.35 },
                    { label: 'Crossword', price: '250', dot: 'bg-green-5', delay: 0.7 },
                  ].map((item) => (
                    <motion.div
                      key={item.label}
                      animate={{ y: [-3, 3, -3] }}
                      transition={{
                        duration: 3,
                        delay: item.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/15 px-2.5 py-1.5 text-[11px] font-extrabold text-white"
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                      <span>{item.label}</span>
                      <span className="text-[#FFB020]">· {item.price}</span>
                    </motion.div>
                  ))}
                </div>
                <p className="text-[10px] font-bold text-[#a1d99b]">
                  Unlock permanently with earned study coins
                </p>
              </div>
            </motion.div>

            {/* Widget 3: Smart Weak-Spot Focus */}
            <motion.div
              style={{
                x: featRightX,
                y: featRightY,
                rotateY: featRightRotateY,
                scale: featRightScale,
                opacity: featOpacity,
                transformStyle: 'preserve-3d',
              }}
              whileHover={{ y: -4 }}
              className="rounded-2xl bg-white/[0.08] backdrop-blur-md border border-white/15 hover:border-[#FFB020]/50 p-6 flex flex-col justify-between gap-5 shadow-soft transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={[
                      'inline-flex h-11 w-11 items-center justify-center rounded-xl shadow-soft',
                      isDark ? 'bg-[#1a4a2e]' : 'bg-white',
                    ].join(' ')}
                  >
                    <Target className={['w-5 h-5', isDark ? 'text-[#a1d99b]' : 'text-green-7'].join(' ')} />
                  </span>
                  <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-black text-[#e5f5e0]">
                    <AnimatedCounter target={3} suffix=" Due Now" />
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#e5f5e0]">
                  Smart weak-spot focus
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#a1d99b] leading-relaxed">
                  Spaced repetition brings tricky terms back in your next run.
                </p>
              </div>

              {/* Mini Spaced-Repetition Queue Preview */}
              <div className="rounded-xl bg-black/15 border border-white/10 p-3 space-y-2">
                {[
                  { term: 'Metaphase', status: 'Due', badgeClass: 'bg-[#FFB020] text-[#00441b]' },
                  { term: 'Anaphase', status: 'Learning', badgeClass: 'bg-white/15 text-[#e5f5e0]' },
                  { term: 'Mitosis', status: 'Mastered', badgeClass: 'bg-[#1f8040] text-white' },
                ].map((row) => (
                  <div
                    key={row.term}
                    className="flex items-center justify-between gap-2 text-xs font-extrabold"
                  >
                    <span className="text-[#e5f5e0] truncate">{row.term}</span>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-black ${row.badgeClass}`}
                    >
                      {row.status}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* 6. Questions, Answered — FAQ Section */}
        <section
          ref={downloadSectionRef}
          id="faq"
          className={[
            'relative overflow-hidden py-16 sm:py-20 transition-colors duration-300',
            isDark ? 'bg-[#0a1f13]' : 'bg-green-1',
          ].join(' ')}
        >
          <DownloadSectionBg isDark={isDark} />
          <motion.div
            style={{ scale: faqScale, y: faqY }}
            className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8"
          >
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2
                className={[
                  'text-2xl sm:text-3xl font-black tracking-tight',
                  isDark ? 'text-[#e5f5e0]' : 'text-green-9',
                ].join(' ')}
              >
                Questions, answered
              </h2>
              <p
                className={[
                  'mt-2 text-sm font-semibold',
                  isDark ? 'text-[#a1d99b]' : 'text-ink-secondary',
                ].join(' ')}
              >
                Quick answers before you start
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {[
                {
                  question: 'Is Aralcade GO free?',
                  answer: 'Yes. Your decks and every mini-game are free to use.',
                },
                {
                  question: 'What can I upload?',
                  answer: 'Paste text, snap a photo, or upload a PDF or PPTX file.',
                },
                {
                  question: 'Does it work offline?',
                  answer:
                    'Decks you already made can be played offline. Making new ones needs a connection.',
                },
                {
                  question: 'Can I edit the cards?',
                  answer: 'Yes. Fix or add cards and answer choices before you play.',
                },
              ].map((faq, idx) => (
                <motion.div
                  key={faq.question}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: SMOOTH_EASE }}
                  whileHover={{ y: -3 }}
                  className={[
                    'rounded-2xl border p-6 shadow-soft transition-colors',
                    isDark
                      ? 'bg-[#12301f] border-[#1c4a2f] hover:border-[#a1d99b]/60'
                      : 'bg-white border-green-2 hover:border-green-4',
                  ].join(' ')}
                >
                  <h3
                    className={[
                      'text-base sm:text-lg font-black',
                      isDark ? 'text-[#e5f5e0]' : 'text-green-9',
                    ].join(' ')}
                  >
                    {faq.question}
                  </h3>
                  <p
                    className={[
                      'mt-2 text-xs sm:text-sm font-semibold leading-relaxed',
                      isDark ? 'text-[#a1d99b]' : 'text-ink-secondary',
                    ].join(' ')}
                  >
                    {faq.answer}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>
      </main>

      {/* 7. Footer */}
      <footer
        className={[
          'py-6 transition-colors duration-300',
          isDark ? 'bg-[#04110a] text-[#a1d99b]' : 'bg-green-9 text-green-2/85',
        ].join(' ')}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-5 sm:px-8 text-xs font-semibold">
          <AralcadeGoWordmark tone="dark" />

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#e5f5e0] transition-colors"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('mini-games')}
              className="hover:text-[#e5f5e0] transition-colors"
            >
              Mini-Games
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#e5f5e0] transition-colors"
            >
              How It Works
            </button>
          </div>

          <p className="inline-flex items-center gap-1.5">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 fill-[#e5484d] text-[#e5484d]" aria-label="love" />
            <span>for smarter studying.</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
