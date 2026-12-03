import type { AuthError, Session } from '@supabase/supabase-js';
import { callFunction, supabase } from './supabase';
import type {
  CommunityComment,
  CommunityPost,
  FastingSession,
  FastingState,
  FeedPage,
  ReactionKind,
  UserProfile,
} from '../../../shared/types';

/**
 * The phone app on Supabase: the same project, tables, security rules and
 * Edge Functions as the web app (supabase/). Who may see or change what is
 * decided by the database's row level security, never by this file.
 *
 * The functions keep the names and shapes the screens already used with the
 * old server, so no screen changed.
 */

const OFFLINE = 'Could not reach the server. Please check your connection.';
const SIGN_IN_FIRST = 'Create a free account or sign in to do that.';

/** Called when the saved session ends (expired, or signed out elsewhere). App.tsx signs the person out. */
let onSessionExpired: () => void = () => {};
export function setOnSessionExpired(handler: () => void): void {
  onSessionExpired = handler;
}
supabase.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') onSessionExpired();
});

function readable(error: { code?: string; message?: string; hint?: string; status?: number } | null, fallback: string): Error {
  if (!error) return new Error(fallback);
  const code = error.code || '';
  if (/fetch|network/i.test(error.message || '') || error.status === 0) return new Error(OFFLINE);
  if (error.hint === 'rate_limited' || /too many attempts/i.test(error.message || '')) {
    return new Error('Too many attempts. Please try again later.');
  }
  switch (code) {
    case 'invalid_credentials': return new Error('That email and password do not match.');
    case 'user_already_exists':
    case 'email_exists': return new Error('An account with that email already exists. Try signing in.');
    case 'weak_password': return new Error('Passwords need at least 8 characters.');
    case 'email_address_invalid':
    case 'validation_failed': return new Error('Please enter a valid email address.');
    case 'over_request_rate_limit': return new Error('Too many attempts. Please try again later.');
    case '42501': return new Error(SIGN_IN_FIRST);
    case 'P0001': return new Error(error.message || fallback);
  }
  return new Error(fallback);
}

async function viewerId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

// --- Account ---------------------------------------------------------------

async function policyVersion(): Promise<string> {
  const { data, error } = await supabase.rpc('current_policy_version');
  if (error) throw readable(error, 'Something went wrong.');
  return String(data);
}

async function toProfile(session: Session): Promise<UserProfile> {
  const [{ data: row }, policy] = await Promise.all([
    supabase.from('profiles').select('name, policy_version').eq('id', session.user.id).maybeSingle(),
    policyVersion(),
  ]);
  return {
    name: row?.name || String(session.user.user_metadata?.name || ''),
    email: session.user.email || '',
    isGuest: false,
    token: session.access_token,
    needsConsent: !row || row.policy_version !== policy,
  };
}

export async function signIn(email: string, password: string): Promise<UserProfile> {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error || !data.session) throw readable(error as AuthError, 'That email and password do not match.');
  return toProfile(data.session);
}

export async function register(name: string, email: string, password: string): Promise<UserProfile> {
  // Only called once the person has ticked the consent box on the sign-up form.
  const policy = await policyVersion();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { name: name.trim(), policy_version: policy } },
  });
  if (error) throw readable(error as AuthError, 'Something went wrong.');
  if (!data.session) {
    if (data.user && (data.user.identities?.length ?? 0) === 0) {
      throw new Error('An account with that email already exists. Try signing in.');
    }
    throw new Error('Check your email: open the link we sent you to finish creating your account.');
  }
  return toProfile(data.session);
}

export async function acceptPrivacyPolicy(_user: UserProfile): Promise<void> {
  const { error } = await supabase.rpc('accept_privacy_policy', { p_version: await policyVersion() });
  if (error) throw readable(error, 'Something went wrong.');
}

/** Checks a saved session on launch: null if it is no longer valid. */
export async function fetchMe(_user: UserProfile): Promise<{ needsConsent: boolean } | null> {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return null;
    const profile = await toProfile(data.session);
    return { needsConsent: Boolean(profile.needsConsent) };
  } catch (err) {
    // Offline: keep the saved session and let the screens report the network.
    if (err instanceof Error && err.message === OFFLINE) return { needsConsent: false };
    return null;
  }
}

async function fn<T>(name: string, body: unknown, fallback: string): Promise<T> {
  let res: Response;
  try {
    res = await callFunction(name, body);
  } catch {
    throw new Error(OFFLINE);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string })?.message || fallback);
  return data as T;
}

/**
 * Premium status, read only. Premium is bought on the web app: app-store rules
 * forbid taking payment for digital features outside Apple's and Google's own
 * billing, so the phone app shows the membership but does not sell it.
 */
export function fetchPremiumStatus(
  _user: UserProfile,
): Promise<{ premium: boolean; status: string; paidUntil: number | null; renews: boolean }> {
  return fn('billing', { action: 'status' }, 'Something went wrong.');
}

/** Permanently deletes the account and all its data. Needs the password again. */
export async function deleteAccount(_user: UserProfile, password: string): Promise<void> {
  await fn('delete-account', { password }, 'Could not delete the account.');
  await supabase.auth.signOut().catch(() => {});
}

export async function signOut(_user: UserProfile): Promise<void> {
  await supabase.auth.signOut().catch(() => {});
}

// --- Community -------------------------------------------------------------

const FEED_COLUMNS =
  'id, author_id, author_name, title, description, servings, prep_time, cook_time, total_cost_zar, image_path, status, created_at, like_count, cooked_count, comment_count';

function photoUrl(path: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path) || path.startsWith('/')) return path;
  return supabase.storage.from('post-photos').getPublicUrl(path).data.publicUrl;
}

export async function fetchFeed(
  _user: UserProfile,
  sort: 'recent' | 'popular' = 'recent',
  limit = 8,
  offset = 0,
): Promise<FeedPage> {
  const viewer = await viewerId();
  let query = supabase.from('feed_posts').select(FEED_COLUMNS, { count: 'exact' }).is('removed_at', null);
  query = viewer
    ? query.or(`status.eq.approved,and(author_id.eq.${viewer},status.eq.pending)`)
    : query.eq('status', 'approved');
  if (sort === 'popular') query = query.order('score', { ascending: false });
  const { data, count, error } = await query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);
  if (error) throw readable(error, 'Could not load the community feed.');
  const rows = data || [];
  const ids = rows.map((r) => r.id);
  const [ingredients, steps, mine] = await Promise.all([
    supabase.from('post_ingredients').select('post_id, name, amount, cost_zar').in('post_id', ids).order('position'),
    supabase.from('post_steps').select('post_id, body').in('post_id', ids).order('position'),
    viewer
      ? supabase.from('reactions').select('post_id, kind').in('post_id', ids).eq('user_id', viewer)
      : Promise.resolve({ data: [] as { post_id: string; kind: ReactionKind }[] }),
  ]);
  const posts: CommunityPost[] = rows.map((row) => {
    const servings = row.servings || 1;
    const total = Number(row.total_cost_zar) || 0;
    return {
      id: row.id,
      authorKey: row.author_id,
      authorName: row.author_name,
      title: row.title,
      description: row.description,
      servings,
      prepTime: row.prep_time,
      cookTime: row.cook_time,
      totalCostZar: total,
      costPerServingZar: total / servings,
      createdAt: Date.parse(row.created_at),
      imageUrl: photoUrl(row.image_path),
      ingredients: (ingredients.data || []).filter((i) => i.post_id === row.id)
        .map((i) => ({ name: i.name, amount: i.amount, costZar: Number(i.cost_zar) || 0 })),
      steps: (steps.data || []).filter((s) => s.post_id === row.id).map((s) => s.body),
      likeCount: row.like_count,
      cookedCount: row.cooked_count,
      commentCount: row.comment_count,
      viewerReactions: (mine.data || []).filter((m) => m.post_id === row.id).map((m) => m.kind as ReactionKind),
      isOwn: viewer !== null && row.author_id === viewer,
      status: row.status,
    } as CommunityPost;
  });
  const total = count ?? posts.length;
  return { posts, total, hasMore: offset + posts.length < total };
}

export async function toggleReaction(_user: UserProfile, postId: string, kind: ReactionKind): Promise<boolean> {
  const viewer = await viewerId();
  if (!viewer) throw new Error(SIGN_IN_FIRST);
  const removed = await supabase.from('reactions').delete()
    .eq('post_id', postId).eq('user_id', viewer).eq('kind', kind).select('kind');
  if (removed.error) throw readable(removed.error, 'Something went wrong.');
  if ((removed.data || []).length > 0) return false;
  const { error } = await supabase.from('reactions').insert({ post_id: postId, kind });
  if (error) throw readable(error, 'Something went wrong.');
  return true;
}

export async function fetchComments(_user: UserProfile, postId: string): Promise<CommunityComment[]> {
  const viewer = await viewerId();
  const { data, error } = await supabase.from('comments')
    .select('id, post_id, author_id, author_name, body, created_at')
    .eq('post_id', postId).is('removed_at', null).order('created_at', { ascending: true }).limit(200);
  if (error) throw readable(error, 'Could not load comments.');
  return (data || []).map((c) => ({
    id: c.id,
    postId: c.post_id,
    authorName: c.author_name,
    body: c.body,
    createdAt: Date.parse(c.created_at),
    isOwn: viewer !== null && c.author_id === viewer,
  }));
}

export async function addComment(user: UserProfile, postId: string, body: string): Promise<CommunityComment[]> {
  const { error } = await supabase.from('comments').insert({ post_id: postId, body: body.trim().slice(0, 1000) });
  if (error) throw readable(error, 'Could not post that comment.');
  return fetchComments(user, postId);
}

export async function createPost(
  _user: UserProfile,
  input: {
    title: string;
    description: string;
    servings: number;
    prepTime: string;
    cookTime: string;
    ingredients: { name: string; amount: string; costZar: number }[];
    steps: string[];
  },
): Promise<{ id: string }> {
  const { data, error } = await supabase.rpc('create_post', {
    p_title: input.title,
    p_description: input.description,
    p_servings: input.servings,
    p_prep_time: input.prepTime,
    p_cook_time: input.cookTime,
    p_total_cost_zar: input.ingredients.reduce((sum, i) => sum + (Number(i.costZar) || 0), 0),
    p_image_path: null,
    p_ingredients: input.ingredients.filter((i) => i.name.trim()),
    p_steps: input.steps.filter((s) => s.trim()),
  });
  if (error) throw readable(error, 'Could not share that recipe.');
  return { id: String(data) };
}

// --- Fasting ---------------------------------------------------------------

const FASTING_COLUMNS = 'id, schedule_id, target_hours, started_at, ended_at, note';

interface FastingRow {
  id: string;
  schedule_id: string;
  target_hours: number | string;
  started_at: string;
  ended_at: string | null;
  note: string;
}

function toSession(row: FastingRow, now = Date.now()): FastingSession {
  const startedAt = Date.parse(row.started_at);
  const endedAt = row.ended_at ? Date.parse(row.ended_at) : null;
  const targetHours = Number(row.target_hours);
  const durationMs = Math.max(0, (endedAt ?? now) - startedAt);
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    targetHours,
    startedAt,
    endedAt,
    note: row.note || '',
    durationMs,
    reachedGoal: endedAt !== null && durationMs >= targetHours * 3600000,
  } as FastingSession;
}

async function activeFast(): Promise<FastingSession | null> {
  const { data, error } = await supabase.from('fasting_sessions').select(FASTING_COLUMNS).is('ended_at', null).maybeSingle();
  if (error) throw readable(error, 'Could not load your fasting history.');
  return data ? toSession(data as FastingRow) : null;
}

export async function fetchFastingState(_user: UserProfile): Promise<FastingState> {
  const [active, history, totals, prefs] = await Promise.all([
    activeFast(),
    supabase.from('fasting_sessions').select(FASTING_COLUMNS).not('ended_at', 'is', null)
      .order('started_at', { ascending: false }).limit(90),
    supabase.rpc('fasting_totals'),
    supabase.from('fasting_prefs').select('schedule_id, target_hours').maybeSingle(),
  ]);
  const err = history.error || totals.error || prefs.error;
  if (err) throw readable(err, 'Could not load your fasting history.');
  const now = Date.now();
  const t = (totals.data || {}) as Record<string, number>;
  return {
    active,
    sessions: ((history.data || []) as FastingRow[]).map((r) => toSession(r, now)),
    totals: {
      sessionCount: Number(t.sessionCount) || 0,
      goalCount: Number(t.goalCount) || 0,
      totalHours: Number(t.totalHours) || 0,
      longestHours: Number(t.longestHours) || 0,
    },
    lastSchedule: prefs.data ? { scheduleId: prefs.data.schedule_id, targetHours: Number(prefs.data.target_hours) } : null,
  } as FastingState;
}

export async function startFast(_user: UserProfile, scheduleId: string, targetHours: number): Promise<FastingSession> {
  const viewer = await viewerId();
  if (!viewer) throw new Error(SIGN_IN_FIRST);
  const target = Math.min(16, Math.max(4, Math.round(Number(targetHours) * 4) / 4 || 16));
  const schedule = String(scheduleId || '').toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 32) || 'custom';
  const { data, error } = await supabase.from('fasting_sessions')
    .insert({ schedule_id: schedule, target_hours: target }).select(FASTING_COLUMNS).single();
  if (error) {
    if (error.code === '23505') {
      const running = await activeFast();
      if (running) return running;
    }
    throw readable(error, 'Could not start the fast.');
  }
  await supabase.from('fasting_prefs')
    .upsert({ user_id: viewer, schedule_id: schedule, target_hours: target, updated_at: new Date().toISOString() });
  return toSession(data as FastingRow);
}

export async function stopFast(_user: UserProfile): Promise<FastingSession | null> {
  const { data, error } = await supabase.from('fasting_sessions')
    .update({ ended_at: new Date().toISOString() }).is('ended_at', null).select(FASTING_COLUMNS).maybeSingle();
  if (error) throw readable(error, 'Could not end the fast.');
  return data ? toSession(data as FastingRow) : null;
}

export async function discardFast(_user: UserProfile): Promise<unknown> {
  const { error } = await supabase.from('fasting_sessions').delete().is('ended_at', null);
  if (error) throw readable(error, 'Could not discard the fast.');
  return null;
}
