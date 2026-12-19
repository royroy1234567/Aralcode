import { useState, type FormEvent } from 'react';
import { ChevronLeft, Loader2, Lock, Mail } from 'lucide-react';
import { AralcadeLogo } from '../components/common/AralcadeLogo';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { AuthField } from '../components/auth/AuthField';
import { GoogleButton } from '../components/auth/GoogleButton';
import {
  sendPasswordResetEmail,
  signInWithEmail,
  signInWithGoogle,
} from '../services/authService';

export interface LoginPageProps {
  onBack: () => void;
  onLogin: (email: string) => void;
  onGoogleContinue?: () => void;
  onGoToRegister: () => void;
}

export function LoginPage({
  onBack,
  onLogin,
  onGoogleContinue,
  onGoToRegister,
}: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage('Please enter your email and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await signInWithEmail(email, password);
    setIsSubmitting(false);

    if (result.error) {
      setErrorMessage(result.error);
      return;
    }

    onLogin(result.user?.email ?? email.trim());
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

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!resetEmail.trim()) {
      setResetError('Please enter your email address.');
      return;
    }

    setIsResetting(true);
    const result = await sendPasswordResetEmail(resetEmail);
    setIsResetting(false);

    if (result.error) {
      setResetError(result.error);
      return;
    }
    setResetSent(true);
  };

  const handleCloseForgot = () => {
    setIsForgotOpen(false);
    setResetSent(false);
    setResetEmail('');
    setResetError(null);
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

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col gap-4 mt-1">
          {/* Brand Icon + Heading */}
          <div className="flex flex-col items-center gap-1.5 text-center mb-1.5">
            <AralcadeLogo variant="icon" size="lg" className="scale-[1.12] my-1" />
            <h1 className="mt-1.5 text-[26px] font-black text-ink-primary leading-tight">
              Welcome back
            </h1>
            <p className="text-sm font-semibold text-ink-secondary">
              Log in to keep your streak going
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
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock className="w-5 h-5" />}
          />

          <button
            type="button"
            onClick={() => {
              setResetEmail(email);
              setResetSent(false);
              setResetError(null);
              setIsForgotOpen(true);
            }}
            className="self-end min-h-[44px] -mt-2.5 inline-flex items-center text-[13px] font-extrabold text-green-7 hover:text-green-8 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 rounded-lg px-1"
          >
            Forgot password?
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[52px] rounded-2xl bg-green-6 hover:bg-green-7 active:bg-green-8 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-fab transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 focus-visible:ring-offset-2 focus-visible:ring-offset-green-1"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Logging in…</span>
              </>
            ) : (
              'Log In'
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
          <div className="mt-auto pt-3 text-center text-sm font-semibold text-ink-secondary min-h-[44px] flex items-center justify-center gap-1.5">
            <span>Don&apos;t have an account?</span>
            <button
              type="button"
              onClick={onGoToRegister}
              className="min-h-[44px] inline-flex items-center font-extrabold text-green-7 hover:text-green-8 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-green-6 rounded-lg px-1"
            >
              Register
            </button>
          </div>
        </form>
      </div>

      {/* Password Reset Modal */}
      <Modal
        isOpen={isForgotOpen}
        onClose={handleCloseForgot}
        title="Reset password"
        subtitle="Enter your email address and we’ll send you a reset link."
      >
        {resetSent ? (
          <div className="space-y-4 text-center py-2">
            <p className="text-sm font-extrabold text-ink-primary">
              Reset link sent!
            </p>
            <p className="text-xs font-semibold text-ink-secondary">
              Check your inbox at{' '}
              <span className="font-extrabold text-ink-primary">{resetEmail.trim()}</span> to reset
              your password.
            </p>
            <Button variant="primary" size="md" fullWidth onClick={handleCloseForgot}>
              Back to Log In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-4">
            {resetError && (
              <div
                role="alert"
                className="rounded-xl border border-status-error/30 bg-status-error-soft px-3 py-2 text-xs font-bold text-status-error"
              >
                {resetError}
              </div>
            )}
            <AuthField
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
            />
            <div className="flex gap-2.5 pt-1">
              <Button variant="secondary" size="md" fullWidth onClick={handleCloseForgot}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" fullWidth disabled={isResetting}>
                {isResetting ? 'Sending…' : 'Send Reset Link'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
