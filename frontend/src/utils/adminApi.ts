import { supabase } from '../lib/supabase';
import { AdminOverview, CommunityPost, ModerationReport, UserProfile } from '../types';
import { deleteComment, deletePost, FEED_COLUMNS, hydratePosts } from './communityApi';

/**
 * Moderation on Supabase.
 *
 * Whether someone is a moderator is decided by the database (profiles.is_admin,
 * set only by the operator in the Supabase dashboard), never by this file. What
 * `fetchOverview` returns is the database's answer, and the UI only uses it to
 * decide what to show. Every moderation action is checked again by the row
 * level security in supabase/migrations/: a non-moderator's attempt changes
 * nothing.
 */

const NOT_ADMIN: AdminOverview = { isAdmin: false, pendingCount: 0, reportCount: 0 };

function fail(message: string): never {
  throw new Error(message);
}

/** Safe for anyone to call: it only describes the caller. */
export async function fetchOverview(_user: UserProfile): Promise<AdminOverview> {
  try {
    const { data, error } = await supabase.rpc('community_overview');
    if (error || !data) return NOT_ADMIN;
    const o = data as AdminOverview;
    return { isAdmin: Boolean(o.isAdmin), pendingCount: o.pendingCount || 0, reportCount: o.reportCount || 0 };
  } catch {
    // A failed check must not grant anything, so fall back to "not an admin".
    return NOT_ADMIN;
  }
}

export async function fetchPending(_user: UserProfile): Promise<CommunityPost[]> {
  const { data: session } = await supabase.auth.getSession();
  const { data, error } = await supabase
    .from('feed_posts')
    .select(FEED_COLUMNS)
    .eq('status', 'pending')
    .is('removed_at', null)
    .order('created_at', { ascending: true })
    .limit(50);
  if (error) fail('Could not load the moderation queue.');
  return hydratePosts((data || []) as Parameters<typeof hydratePosts>[0], session.session?.user.id ?? null);
}

async function setStatus(postId: string, status: 'approved' | 'rejected'): Promise<void> {
  const { data, error } = await supabase.from('posts').update({ status }).eq('id', postId).select('id');
  if (error || !data || data.length === 0) fail('That did not work. Please try again.');
}

export function approvePost(_user: UserProfile, postId: string): Promise<void> {
  return setStatus(postId, 'approved');
}

export function rejectPost(_user: UserProfile, postId: string): Promise<void> {
  return setStatus(postId, 'rejected');
}

/** Removes a post whoever wrote it, with its photo. */
export function removePost(user: UserProfile, postId: string): Promise<void> {
  return deletePost(user, postId);
}

export async function fetchReports(_user: UserProfile): Promise<ModerationReport[]> {
  const { data, error } = await supabase
    .from('open_reports')
    .select('id, target_type, target_id, reason, created_at, target_summary, target_author')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) fail('Could not load the moderation queue.');
  return (data || []).map((r) => ({
    id: r.id,
    targetType: r.target_type,
    targetId: r.target_id,
    reason: r.reason,
    createdAt: Date.parse(r.created_at),
    targetSummary: r.target_summary ?? null,
    targetAuthor: r.target_author ?? null,
  }));
}

/** Dismisses a report and leaves the reported content alone. */
export async function resolveReport(_user: UserProfile, reportId: string): Promise<void> {
  const { data, error } = await supabase
    .from('reports')
    .update({ resolved_at: new Date().toISOString() })
    .eq('id', reportId)
    .select('id');
  if (error || !data || data.length === 0) fail('That did not work. Please try again.');
}

export function removeComment(user: UserProfile, commentId: string): Promise<void> {
  return deleteComment(user, commentId);
}
