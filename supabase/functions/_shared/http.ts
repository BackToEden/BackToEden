// Helpers shared by Back To Eden's Edge Functions.
import { createClient, type SupabaseClient, type User } from 'jsr:@supabase/supabase-js@2';

// The web app is served from a different address than Supabase, so browsers
// ask first (CORS). Only these headers and methods are allowed.
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

/** An error the app shows to the person, in the old server's wording. */
export function fail(message: string, status: number): Response {
  return json({ message }, status);
}

const URL_ = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

/** Full-access client. Bypasses every security rule: use only for the caller's own data. */
export function adminClient(): SupabaseClient {
  return createClient(URL_, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** A client with no session, e.g. to check a password. */
export function publicClient(): SupabaseClient {
  return createClient(URL_, ANON, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** The signed-in person making the request, from their session token; null if none or expired. */
export async function caller(req: Request): Promise<User | null> {
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await adminClient().auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}
