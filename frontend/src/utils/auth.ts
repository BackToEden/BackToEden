import type { AuthError, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';

/**
 * Sign-in through Supabase Auth.
 *
 * Supabase keeps the session in this browser and refreshes it by itself. The
 * database's row level security works out who the caller is from that
 * session alone - nothing else the app sends about itself is trusted. Guests
 * have no session: they can browse, but anything that writes is refused.
 *
 * The functions below keep the names and shapes the screens already use
 * (AuthPage, ConsentScreen, AccountPage, App), so moving off the old server
 * did not change any screen.
 */

export const STORAGE_KEY = 'back_to_eden_user';

/** Fired when the saved session ends (expired, or signed out elsewhere). */
export const AUTH_EXPIRED_EVENT = 'back-to-eden:auth-expired';

/** The saved user, for code that is not handed one as a prop. */
export function storedUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Messages: the same wording the old server used, so translations still fit
// ---------------------------------------------------------------------------

const OFFLINE = 'Could not reach the server. Please check your connection.';

function friendly(error: AuthError | Error | null | undefined, fallback: string): Error {
  if (!error) return new Error(fallback);
  const code = (error as AuthError).code || '';
  const status = (error as AuthError).status;
  if (error.name === 'AuthRetryableFetchError' || status === 0 || /fetch/i.test(error.message)) {
    return new Error(OFFLINE);
  }
  switch (code) {
    case 'invalid_credentials':
      return new Error('That email and password do not match.');
    case 'user_already_exists':
    case 'email_exists':
      return new Error('An account with that email already exists. Try signing in.');
    case 'weak_password':
      return new Error('Passwords need at least 8 characters.');
    case 'email_address_invalid':
    case 'validation_failed':
      return new Error('Please enter a valid email address.');
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return new Error('Too many attempts. Please try again later.');
    case 'email_not_confirmed':
      return new Error('Please confirm your email address first: open the link we sent you.');
  }
  if (status === 429) return new Error('Too many attempts. Please try again later.');
  return new Error(fallback);
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

interface ProfileRow {
  name: string;
  is_admin: boolean;
  policy_version: string | null;
}

async function loadProfile(userId: string): Promise<ProfileRow | null> {
  // Filtered by id: moderators may read every profile.
  const { data, error } = await supabase
    .from('profiles')
    .select('name, is_admin, policy_version')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw friendly(error as unknown as Error, 'Something went wrong. Please try again.');
  return data as ProfileRow | null;
}

async function currentPolicyVersion(): Promise<string> {
  const { data, error } = await supabase.rpc('current_policy_version');
  if (error) throw friendly(error as unknown as Error, 'Something went wrong. Please try again.');
  return String(data);
}

async function toProfile(session: Session): Promise<{ profile: UserProfile; isAdmin: boolean }> {
  const [row, policy] = await Promise.all([loadProfile(session.user.id), currentPolicyVersion()]);
  return {
    profile: {
      name: row?.name || String(session.user.user_metadata?.name || ''),
      email: session.user.email || '',
      isGuest: false,
      token: session.access_token,
      needsConsent: !row || row.policy_version !== policy,
    },
    isAdmin: Boolean(row?.is_admin),
  };
}

// ---------------------------------------------------------------------------
// Sign in, sign up, sign out
// ---------------------------------------------------------------------------

export async function signIn(email: string, password: string) {
  if (!email || !password) throw new Error('Please enter your email and password.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.session) throw friendly(error, 'That email and password do not match.');
  return toProfile(data.session);
}

export async function register(name: string, email: string, password: string, acceptedPrivacyPolicy: boolean) {
  if (!name.trim()) throw new Error('Please enter your name.');
  if (!acceptedPrivacyPolicy) {
    throw new Error('Please read and accept the privacy policy to create an account.');
  }
  if (password.length < 8) throw new Error('Passwords need at least 8 characters.');
  if (password.length > 200) throw new Error('That password is too long.');

  const policy = await currentPolicyVersion();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Read by the database when it creates the profile (handle_new_user):
      // the consent is recorded only because the box was ticked.
      data: { name: name.trim(), policy_version: policy, locale: localStorage.getItem('nourish_locale') || 'en' },
    },
  });
  if (error) throw friendly(error, 'Something went wrong. Please try again.');
  // With email confirmation switched on, Supabase returns no session until
  // the link in the email is opened (and, for an address already in use,
  // a user with no identities - deliberately the same answer).
  if (!data.session) {
    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      throw new Error('An account with that email already exists. Try signing in.');
    }
    throw new Error('Check your email: open the link we sent you to finish creating your account.');
  }
  return toProfile(data.session);
}

/** Re-reads the account: checks the session and the consent state. */
export async function fetchMe(_user: UserProfile): Promise<{ needsConsent: boolean } | null> {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      return null;
    }
    const { profile } = await toProfile(data.session);
    return { needsConsent: Boolean(profile.needsConsent) };
  } catch {
    return null; // Offline: keep going with what we have.
  }
}

export async function acceptPrivacyPolicy(_user: UserProfile): Promise<void> {
  const policy = await currentPolicyVersion();
  const { error } = await supabase.rpc('accept_privacy_policy', { p_version: policy });
  if (error) throw new Error(error.message || 'Something went wrong. Please try again.');
}

/** Ends the session. Never throws: signing out locally always works. */
export async function signOut(_user: UserProfile | null): Promise<void> {
  try {
    await supabase.auth.signOut();
  } catch {
    // The local session is dropped either way.
  }
}

// ---------------------------------------------------------------------------
// POPIA rights: download and delete (Edge Functions, they need the server key)
// ---------------------------------------------------------------------------

async function callFunction<T>(name: string, body?: unknown): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body: body ?? {} });
  if (error) {
    // The function's own message (e.g. "That password is not right.") is in the response body.
    let message = '';
    try {
      const context = (error as { context?: Response }).context;
      if (context) message = ((await context.json()) as { message?: string })?.message || '';
    } catch {
      // not JSON
    }
    if (!message && /fetch|network/i.test(error.message)) message = OFFLINE;
    throw new Error(message || 'Something went wrong. Please try again.');
  }
  return data as T;
}

/** Downloads everything the project holds about this account as a JSON file. */
export async function downloadMyData(_user: UserProfile): Promise<void> {
  const data = await callFunction<unknown>('export-my-data');
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `back-to-eden-my-data-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Permanently deletes the account and all its data. Needs the password again. */
export async function deleteAccount(_user: UserProfile, password: string): Promise<void> {
  await callFunction('delete-account', { password });
  await supabase.auth.signOut().catch(() => undefined);
}

/**
 * Keeps the app's saved user in step with Supabase: a refreshed token is
 * saved, and a session ended elsewhere signs the app out.
 */
export function watchSession(onExpired: () => void, onToken: (token: string) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT') onExpired();
    else if (event === 'TOKEN_REFRESHED' && session) onToken(session.access_token);
  });
  return () => data.subscription.unsubscribe();
}
