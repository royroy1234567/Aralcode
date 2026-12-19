import type { AuthError, Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export interface AuthActionResult {
  user: User | null;
  session: Session | null;
  needsEmailConfirmation?: boolean;
  error: string | null;
}

function formatAuthError(error: AuthError | null): string | null {
  if (!error) return null;
  return error.message || 'Authentication failed. Please try again.';
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthActionResult> {
  if (!supabase) {
    return {
      user: null,
      session: null,
      error: 'Supabase is not configured. Check your .env.local keys.',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  return {
    user: data.user ?? null,
    session: data.session ?? null,
    error: formatAuthError(error),
  };
}

export async function signUpWithEmail(
  fullName: string,
  email: string,
  password: string,
): Promise<AuthActionResult> {
  if (!supabase) {
    return {
      user: null,
      session: null,
      error: 'Supabase is not configured. Check your .env.local keys.',
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: fullName.trim() || 'Student',
      },
      emailRedirectTo: window.location.origin,
    },
  });

  return {
    user: data.user ?? null,
    session: data.session ?? null,
    needsEmailConfirmation: Boolean(data.user && !data.session && !error),
    error: formatAuthError(error),
  };
}

export async function signInWithGoogle(): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: 'Supabase is not configured. Check your .env.local keys.' };
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });

  return { error: formatAuthError(error) };
}

export async function sendPasswordResetEmail(
  email: string,
): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: 'Supabase is not configured. Check your .env.local keys.' };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: window.location.origin,
  });

  return { error: formatAuthError(error) };
}

export async function updateCurrentUserPassword(
  newPassword: string,
): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: null };
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  return { error: formatAuthError(error) };
}

export async function signOutCurrentUser(): Promise<{ error: string | null }> {
  if (!supabase) {
    return { error: null };
  }

  const { error } = await supabase.auth.signOut();
  return { error: formatAuthError(error) };
}
