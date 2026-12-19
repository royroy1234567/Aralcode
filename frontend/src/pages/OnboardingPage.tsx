import { useState, type ReactNode } from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import {
  FlashcardsIllustration,
  LaneRunnerIllustration,
  StreakIllustration,
} from '../components/auth/OnboardingIllustrations';

export interface OnboardingPageProps {
  initialStep?: number;
  onSkip: () => void;
  onComplete: () => void;
}

interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  illustration: ReactNode;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'notes',
    title: 'Turn notes into decks',
    description:
      'Paste your notes or upload a PDF and Aralcade builds study cards for you in seconds.',
    illustration: <FlashcardsIllustration />,
  },
  {
    id: 'play',
    title: 'Learn by playing',
    description:
      'Dash through lanes, rescue words, and match terms. Reviewing feels like a game.',
    illustration: <LaneRunnerIllustration />,
  },
  {
    id: 'streak',
    title: 'Build your streak',
    description:
      'Earn coins for every correct answer and keep a daily streak. Small wins add up.',
    illustration: <StreakIllustration />,
  },
];

export function OnboardingPage({
  initialStep = 0,
  onSkip,
  onComplete,
}: OnboardingPageProps) {
  const [step, setStep] = useState(() => Math.min(SLIDES.length - 1, Math.max(0, initialStep)));
  const current = SLIDES[step];
  const isLastStep = step === SLIDES.length - 1;

  const handleBack = () => {
    setStep((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setStep((prev) => Math.min(SLIDES.length - 1, prev + 1));
    }
  };

  return (
    <div className="min-h-dvh w-full bg-green-1 flex flex-col">
      <div className="mx-auto w-full max-w-[430px] flex-1 flex flex-col px-6 pt-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        {/* Top Bar (spacer on step 1, Back button on steps 2-3) */}
        <div className="h-11 flex items-center">
          {step > 0 && (
            <button
              type="button"
              onClick={handleBack}
              aria-label="Back"
              className="-ml-2.5 flex h-11 w-11 items-center justify-center rounded-full text-ink-primary hover:bg-surface-subtle transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
            >
              <ChevronLeft className="w-6 h-6 stroke-[2.75]" />
            </button>
          )}
        </div>

        {/* Centered Illustration */}
        <div className="flex-1 flex items-center justify-center py-4">
          {current.illustration}
        </div>

        {/* Title & Description */}
        <div className="flex flex-col items-center gap-2.5 text-center px-2">
          <h1 className="text-[26px] font-black text-ink-primary leading-[1.15] tracking-tight">
            {current.title}
          </h1>
          <p className="text-[15px] font-semibold leading-[1.5] text-ink-secondary">
            {current.description}
          </p>
        </div>

        {/* Page Indicators */}
        <div
          className="flex justify-center gap-1.5 my-7 mb-6"
          role="tablist"
          aria-label="Onboarding progress"
        >
          {SLIDES.map((slide, index) => {
            const isActive = index === step;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Step ${index + 1}: ${slide.title}`}
                onClick={() => setStep(index)}
                className={[
                  'h-2 rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6',
                  isActive ? 'w-7 bg-green-6' : 'w-2 bg-border-subtle hover:bg-disabled',
                ].join(' ')}
              />
            );
          })}
        </div>

        {/* Bottom Actions */}
        {isLastStep ? (
          <button
            type="button"
            onClick={onComplete}
            className="w-full min-h-[52px] rounded-2xl bg-green-6 hover:bg-green-7 active:bg-green-8 active:scale-[0.99] text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-fab transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2 focus-visible:ring-offset-green-1"
          >
            Get Started
          </button>
        ) : (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onSkip}
              className="min-h-[48px] px-2 text-[15px] font-extrabold text-ink-secondary hover:text-ink-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 rounded-xl"
            >
              Skip
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[52px] rounded-full bg-green-6 hover:bg-green-7 active:bg-green-8 active:scale-[0.98] px-6 text-white text-base font-extrabold inline-flex items-center justify-center gap-2 shadow-fab transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2 focus-visible:ring-offset-green-1"
            >
              <span>Next</span>
              <ArrowRight className="w-[18px] h-[18px] stroke-[2.75]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
