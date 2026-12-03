// POPIA section 24: a member may have their information deleted.
// Checks the password again, removes the member's photos, then deletes the
// Auth user; every table row goes with it (ON DELETE CASCADE).
import { adminClient, caller, corsHeaders, fail, json, publicClient } from '../_shared/http.ts';
import { cancelAtPayfast } from '../_shared/payfast.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return fail('Method not allowed.', 405);

  const user = await caller(req);
  if (!user || !user.email) return fail('Create a free account or sign in to do that.', 401);

  const { password } = await req.json().catch(() => ({ password: '' }));
  if (!password || typeof password !== 'string') return fail('Please enter your password.', 400);

  // The password again, so a phone left signed in cannot be used to erase the account.
  const check = await publicClient().auth.signInWithPassword({ email: user.email, password });
  if (check.error || check.data.user?.id !== user.id) return fail('That password is not right.', 401);

  const db = adminClient();

  // A running PayFast subscription is cancelled first, or PayFast would keep
  // charging. If PayFast cannot be reached, refuse rather than leave it running.
  try {
    await cancelAtPayfast(db, user.id);
  } catch (err) {
    return fail((err as Error).message, 503);
  }

  // Photos live in the member's own folder: post-photos/<user id>/...
  const bucket = db.storage.from('post-photos');
  const { data: files } = await bucket.list(user.id, { limit: 1000 });
  if (files && files.length) {
    const { error } = await bucket.remove(files.map((f) => `${user.id}/${f.name}`));
    if (error) {
      console.error('delete-account: photos', error);
      return fail('Could not delete the account. Please try again.', 500);
    }
  }

  const { error } = await db.auth.admin.deleteUser(user.id);
  if (error) {
    console.error('delete-account: user', error);
    return fail('Could not delete the account. Please try again.', 500);
  }
  return json({ ok: true });
});
