// POPIA section 23: a member may ask what we hold about them.
// Returns everything stored for the signed-in member, as one JSON file.
import { adminClient, caller, corsHeaders, fail, json } from '../_shared/http.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return fail('Method not allowed.', 405);

  const user = await caller(req);
  if (!user) return fail('Create a free account or sign in to do that.', 401);

  const db = adminClient();
  const id = user.id;
  const pick = async (table: string, column: string, select = '*') => {
    const { data, error } = await db.from(table).select(select).eq(column, id);
    if (error) throw error;
    return data ?? [];
  };

  try {
    const [profile, posts, comments, reactions, reports, fasting, prefs, membership, payments] = await Promise.all([
      pick('profiles', 'id', 'name, locale, policy_version, policy_accepted_at, created_at'),
      pick('posts', 'author_id', '*, post_ingredients(*), post_steps(*)'),
      pick('comments', 'author_id'),
      pick('reactions', 'user_id'),
      pick('reports', 'reporter_id', 'target_type, target_id, reason, created_at, resolved_at'),
      pick('fasting_sessions', 'user_id'),
      pick('fasting_prefs', 'user_id'),
      pick('memberships', 'user_id', 'status, amount_cents, paid_until, started_at, updated_at'),
      pick('payments', 'user_id', 'pf_payment_id, ref, amount_cents, status, received_at'),
    ]);

    return json({
      exportedAt: new Date().toISOString(),
      account: {
        email: user.email,
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at,
        ...(profile[0] ?? {}),
      },
      recipes: posts,
      comments,
      reactions,
      reportsFiled: reports,
      fastingHistory: fasting,
      fastingPreferences: prefs[0] ?? null,
      premium: membership[0] ?? null,
      payments,
    });
  } catch (err) {
    console.error('export-my-data failed', err);
    return fail('Could not download your data.', 500);
  }
});
