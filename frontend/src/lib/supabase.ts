import { createClient } from '@supabase/supabase-js';

/**
 * The connection to Back To Eden's Supabase project (database, sign-in,
 * photo storage and Edge Functions).
 *
 * The project URL and publishable key below are PUBLIC by design: Supabase
 * says they may be shared, and every app that talks to the project carries
 * them. What protects the data is the row level security in
 * supabase/migrations/, not keeping these secret. The secret key never goes
 * in an app.
 *
 * Local development against `npx supabase start`: put the local values in
 * frontend/.env.local (git-ignored):
 *   VITE_SUPABASE_URL=http://127.0.0.1:54321
 *   VITE_SUPABASE_PUBLISHABLE_KEY=<the local publishable key `supabase start` prints>
 */
const LIVE_URL = 'https://dktaexbiyeezozglslgk.supabase.co';
const LIVE_PUBLISHABLE_KEY = 'sb_publishable_OWfxgoxAhmHzAod6fqGxbQ_DJM4iXM-';

export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL || LIVE_URL;
export const PUBLISHABLE_KEY: string = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || LIVE_PUBLISHABLE_KEY;

export const supabase = createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
  auth: {
    // The session lives in this browser's storage and is refreshed by itself;
    // members stay signed in across visits, as before.
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

/**
 * Calls one of the project's Edge Functions (supabase/functions/) and returns
 * the plain web Response, so callers can read the status (402 "Premium
 * required", 401, ...) exactly as they did with the old /api routes. Sends the
 * member's session when signed in; guests call with the public key only.
 */
export async function callFunction(name: string, body: unknown): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  return fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: PUBLISHABLE_KEY,
      ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}),
    },
    body: JSON.stringify(body ?? {}),
  });
}
