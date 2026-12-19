import { useState, type FormEvent } from 'react';
import { ChevronLeft, Loader2, Lock, Mail, User } from 'lucide-react';
import { AralcadeLogo } from '../components/common/AralcadeLogo';
import { AuthField } from '../components/auth/AuthField';
import { GoogleButton } from '../components/auth/GoogleButton';
import { signInWithGoogle, signUpWithEmail } from '../services/authService';

export interface RegisterPageProps {
  onBack: () => void;
  onRegister: (fullName: string) => void;
  onGoogleContinue?: () => void;
  onGoToLogin: () => void;
}

export function RegisterPage({
  onBack,
  onRegister,
  onGoogleContinue,
  onGoToLogin,
}: RegisterPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agreedTerms) return;
    setErrorMessage(null);
    setConfirmationMessage(null);

    if (!email.trim() || password.length < 6) {
      setErrorMessage('Please enter a valid email and a password of at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    const result = await signUpWithEmail(fullName, email, password);
    setIsSubmitting(false);

    if (result.error) {
      setErrorMessage(result.error);
      return;
    }

    if (result.needsEmailConfirmation) {
      setConfirmationMessage(
        `Account created! Please check ${email.trim()} to confirm your email, then log in.`,
      );
      return;
    }

    onRegister(fullName.trim());
  };

  const handleGoogleClick = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    const result = await signInWithGoogle();
    setIsSubmitting(false);

    if (result.error) {
      setErrorMessage(result.error);
      return;
    }
    onGoogleContinue?.();
  };

  return (
    <div className="min-h-dvh w-full bg-green-1 flex flex-col">
      <div className="mx-auto w-full max-w-[430px] flex-1 flex flex-col px-6 pt-6 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
        {/* Back button */}
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="-ml-2.5 flex h-11 w-11 items-center justify-center rounded-full text-ink-primary hover:bg-surface-subtle transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6"
        >
          <ChevronLeft className="w-6 h-6 stroke-[2.75]" />
        </button>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-3.5 mt-1">
          {/* Brand Icon + Heading */}
          <div className="flex flex-col items-center gap-1.5 text-center mb-1">
            <AralcadeLogo variant="icon" size="lg" className="scale-[1.12] my-1" />
            <h1 className="mt-1.5 text-[26px] font-black text-ink-primary leading-tight">
              Create your account
            </h1>
            <p className="text-sm font-semibold text-ink-secondary">
              Start turning notes into games
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-status-error/30 bg-status-error-soft px-3.5 py-2.5 text-xs font-bold text-status-error"
            >
              {errorMessage}
            </div>
          )}

          {confirmationMessage && (
            <div
              role="status"
              className="rounded-xl border border-green-3 bg-green-2/60 px-3.5 py-2.5 text-xs font-bold text-green-8"
            >
              {confirmationMessage}
            </div>
          )}

          <AuthField
            label="Full name"
            type="text"
            placeholder="Your name"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            icon={<User className="w-5 h-5" />}
          />

          <AuthField
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail className="w-5 h-5" />}
          />

          <AuthField
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock className="w-5 h-5" />}
          />

          <label className="flex items-center gap-2.5 min-h-[44px] text-[13px] font-semibold text-ink-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreedTerms}
              onChange={(e) => setAgreedTerms(e.target.checked)}
              className="h-5 w-5 shrink-0 accent-green-6 rounded cursor-pointer"
            />
            <span>I agree to the Terms and Privacy Policy</span>
          </label>

          <button
            type="submit"
            disabled={!agreedTerms || isSubmitting}
            className="w-full min-h-[52px] rounded-2xl bg-green-6 hover:bg-green-7 active:bg-green-8 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-fab transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2 focus-visible:ring-offset-green-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Creating account…</span>
              </>
            ) : (
              'Create Account'
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 text-[13px] font-bold text-ink-muted">
            <span className="flex-1 h-px bg-border-subtle" />
            <span>or</span>
            <span className="flex-1 h-px bg-border-subtle" />
          </div>

          <GoogleButton onClick={handleGoogleClick} />

          {/* Footer link */}
          <div className="mt-auto pt-2 text-center text-sm font-semibold text-ink-secondary min-h-[44px] flex items-center justify-center gap-1.5">
            <span>Already have an account?</span>
            <button
              type="button"
              onClick={onGoToLogin}
              className="min-h-[44px] inline-flex items-center font-extrabold text-green-7 hover:text-green-8 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 rounded-lg px-1"
            >
              Log in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
