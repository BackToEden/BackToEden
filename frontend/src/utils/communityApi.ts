import { supabase } from '../lib/supabase';
import { CommunityComment, CommunityPost, PostStatus, ReactionKind, UserProfile } from '../types';

/**
 * The Community Kitchen on Supabase.
 *
 * Reads and writes go straight to the database. Who may see or change what is
 * decided there, by the row level security in supabase/migrations/: approved
 * recipes are public, new ones wait for a moderator, and the author of every
 * post, comment and reaction is set from the signed-in session, never from
 * what this file sends. Browsing works for guests; writing needs an account.
 *
 * The functions keep the names and shapes the screens already used with the
 * old /api server, so CommunityFeed, PostCard and PostComposer are unchanged.
 */

const PHOTO_BUCKET = 'post-photos';
const SIGN_IN_FIRST = 'Create a free account or sign in to do that.';

/** Database errors in plain words; the database's own message when it wrote one for people. */
function readable(error: { code?: string; message?: string; hint?: string } | null, fallback: string): Error {
  if (!error) return new Error(fallback);
  if (error.hint === 'rate_limited' || /too many attempts/i.test(error.message || '')) {
    return new Error('Too many attempts. Please try again later.');
  }
  if (error.code === 'P0001' && error.message) return new Error(error.message);
  if (error.code === '42501') return new Error(SIGN_IN_FIRST);
  if (/fetch|network/i.test(error.message || '')) {
    return new Error('Could not reach the server. Please check your connection.');
  }
  return new Error(fallback);
}

async function viewerId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/** A public address for a stored photo (or an old-style /uploads path, kept as it is). */
export function photoUrl(path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('/') || path.startsWith('http')) return path;
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

interface FeedRow {
  id: string;
  author_id: string;
  author_name: string;
  title: string;
  description: string;
  servings: number;
  prep_time: string;
  cook_time: string;
  total_cost_zar: number | string;
  image_path: string | null;
  status: PostStatus;
  created_at: string;
  like_count: number;
  cooked_count: number;
  comment_count: number;
}

/** Turns database rows into the posts the screens use, with ingredients, steps and the viewer's reactions. */
export async function hydratePosts(rows: FeedRow[], viewer: string | null): Promise<CommunityPost[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [ingredients, steps, mine] = await Promise.all([
    supabase.from('post_ingredients').select('post_id, position, name, amount, cost_zar').in('post_id', ids).order('position'),
    supabase.from('post_steps').select('post_id, position, body').in('post_id', ids).order('position'),
    viewer
      ? supabase.from('reactions').select('post_id, kind').in('post_id', ids).eq('user_id', viewer)
      : Promise.resolve({ data: [] as { post_id: string; kind: ReactionKind }[], error: null }),
  ]);
  const err = ingredients.error || steps.error || mine.error;
  if (err) throw readable(err, 'Could not load the community feed.');

  return rows.map((row) => {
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
      ingredients: (ingredients.data || [])
        .filter((i) => i.post_id === row.id)
        .map((i) => ({ name: i.name, amount: i.amount, costZar: Number(i.cost_zar) || 0 })),
      steps: (steps.data || []).filter((s) => s.post_id === row.id).map((s) => s.body),
      likeCount: row.like_count,
      cookedCount: row.cooked_count,
      commentCount: row.comment_count,
      viewerReactions: (mine.data || []).filter((m) => m.post_id === row.id).map((m) => m.kind as ReactionKind),
      isOwn: viewer !== null && row.author_id === viewer,
      status: row.status,
    };
  });
}

export const FEED_COLUMNS =
  'id, author_id, author_name, title, description, servings, prep_time, cook_time, total_cost_zar, image_path, status, created_at, like_count, cooked_count, comment_count';

export interface FeedPage {
  posts: CommunityPost[];
  total: number;
  /** True when more posts exist beyond this page. */
  hasMore: boolean;
}

export async function fetchPosts(
  _user: UserProfile,
  sort: 'recent' | 'popular' = 'recent',
  limit = 8,
  offset = 0,
): Promise<FeedPage> {
  const viewer = await viewerId();
  // Approved recipes, plus the viewer's own pending ones so an author can see
  // what they submitted is still waiting. (Moderators review pending recipes
  // on the Admin page, not in the feed.)
  let query = supabase.from('feed_posts').select(FEED_COLUMNS, { count: 'exact' }).is('removed_at', null);
  query = viewer
    ? query.or(`status.eq.approved,and(author_id.eq.${viewer},status.eq.pending)`)
    : query.eq('status', 'approved');
  if (sort === 'popular') query = query.order('score', { ascending: false });
  query = query.order('created_at', { ascending: false }).range(offset, offset + limit - 1);

  const { data, count, error } = await query;
  if (error) throw readable(error, 'Could not load the community feed.');
  const posts = await hydratePosts((data || []) as FeedRow[], viewer);
  const total = count ?? posts.length;
  return { posts, total, hasMore: offset + posts.length < total };
}

export interface NewPostInput {
  title: string;
  description: string;
  servings: number;
  prepTime: string;
  cookTime: string;
  ingredients: { name: string; amount: string; costZar: number }[];
  steps: string[];
  /** JPEG data URL from prepareImage(), or undefined for a post with no photo. */
  imageDataUrl?: string;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(',', 2);
  const mime = /data:([^;]+)/.exec(head)?.[1] || 'image/jpeg';
  const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  return new Blob([bytes], { type: mime });
}

export async function createPost(_user: UserProfile, input: NewPostInput): Promise<void> {
  const viewer = await viewerId();
  if (!viewer) throw new Error(SIGN_IN_FIRST);

  // The photo goes into the member's own folder first; the recipe then points at it.
  let imagePath: string | null = null;
  if (input.imageDataUrl) {
    const blob = dataUrlToBlob(input.imageDataUrl);
    const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
    imagePath = `${viewer}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(imagePath, blob, { contentType: blob.type, upsert: false });
    if (error) throw new Error('That image could not be used.');
  }

  const { error } = await supabase.rpc('create_post', {
    p_title: input.title,
    p_description: input.description,
    p_servings: input.servings,
    p_prep_time: input.prepTime,
    p_cook_time: input.cookTime,
    p_total_cost_zar: input.ingredients.reduce((sum, i) => sum + (Number(i.costZar) || 0), 0),
    p_image_path: imagePath,
    p_ingredients: input.ingredients.filter((i) => i.name.trim()),
    p_steps: input.steps.filter((s) => s.trim()),
  });
  if (error) {
    // Don't leave an orphaned photo behind.
    if (imagePath) await supabase.storage.from(PHOTO_BUCKET).remove([imagePath]);
    throw readable(error, 'Could not share that recipe.');
  }
}

/** Deletes a recipe and its photo (its author, or a moderator). */
export async function deletePost(_user: UserProfile, postId: string): Promise<void> {
  const { data, error } = await supabase.from('posts').delete().eq('id', postId).select('image_path');
  if (error) throw readable(error, 'Could not delete that post.');
  if (!data || data.length === 0) throw new Error('Could not delete that post.');
  const path = data[0]?.image_path as string | null;
  if (path && !path.startsWith('/')) await supabase.storage.from(PHOTO_BUCKET).remove([path]);
}

/** Turns a like or "cooked this" on or off. Returns whether it is now on. */
export async function toggleReaction(_user: UserProfile, postId: string, kind: ReactionKind): Promise<boolean> {
  const viewer = await viewerId();
  if (!viewer) throw new Error(SIGN_IN_FIRST);
  const removed = await supabase
    .from('reactions')
    .delete()
    .eq('post_id', postId)
    .eq('user_id', viewer)
    .eq('kind', kind)
    .select('kind');
  if (removed.error) throw readable(removed.error, 'That did not work. Please try again.');
  if (removed.data && removed.data.length > 0) return false;
  const { error } = await supabase.from('reactions').insert({ post_id: postId, kind });
  if (error) throw readable(error, 'That did not work. Please try again.');
  return true;
}

export async function fetchComments(_user: UserProfile, postId: string): Promise<CommunityComment[]> {
  const viewer = await viewerId();
  const { data, error } = await supabase
    .from('comments')
    .select('id, post_id, author_id, author_name, body, created_at')
    .eq('post_id', postId)
    .is('removed_at', null)
    .order('created_at', { ascending: true })
    .limit(200);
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
  const text = body.trim().slice(0, 1000);
  if (!text) throw new Error('Write something first.');
  const { error } = await supabase.from('comments').insert({ post_id: postId, body: text });
  if (error) throw readable(error, 'Could not post that comment.');
  return fetchComments(user, postId);
}

export async function deleteComment(_user: UserProfile, commentId: string): Promise<void> {
  const { data, error } = await supabase.from('comments').delete().eq('id', commentId).select('id');
  if (error) throw readable(error, 'Could not delete that comment.');
  if (!data || data.length === 0) throw new Error('Could not delete that comment.');
}

export async function reportContent(
  _user: UserProfile,
  targetType: 'post' | 'comment',
  targetId: string,
  reason: string,
): Promise<void> {
  const { error } = await supabase
    .from('reports')
    .insert({ target_type: targetType, target_id: targetId, reason: reason.trim().slice(0, 300) || 'No reason given' });
  if (error) throw readable(error, 'Could not send that report.');
}
