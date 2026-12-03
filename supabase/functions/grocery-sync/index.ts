// Grocery lists shared by code (no account needed: a household member may
// just have the code). Lists live in public.grocery_rooms, which the apps
// cannot read directly; only this function, with the code, can.
//
// POST { action: 'get',  code }                      -> the list, or 404
// POST { action: 'save', code, items, budget, ... }  -> creates or updates it
//
// Same cleaning rules as the old NestJS SyncService: only the fields the app
// uses, sane sizes, at most 300 items. Lists idle for 90 days are removed.
import { adminClient, corsHeaders, fail, json } from '../_shared/http.ts';

const MAX_ITEMS = 300;
const CODE_PATTERN = /^[A-Z0-9-]{4,24}$/;

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

function cleanItems(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_ITEMS).flatMap((item: Record<string, unknown>) => {
    const name = text(item?.name, 120);
    if (!name) return [];
    const clean: Record<string, unknown> = {
      id: text(item?.id, 64) || `item-${crypto.randomUUID().slice(0, 8)}`,
      name,
      category: text(item?.category, 40) || 'other',
      priceZar: Math.round(num(item?.priceZar, 0, 100_000, 0) * 100) / 100,
      quantity: Math.round(num(item?.quantity, 0, 999, 1)),
      checked: item?.checked === true,
    };
    const recipeSource = text(item?.recipeSource, 120);
    const note = text(item?.note, 300);
    if (recipeSource) clean.recipeSource = recipeSource;
    if (note) clean.note = note;
    return [clean];
  });
}

// Looking up codes that do not exist is how someone would hunt for other
// people's lists, so misses are limited per address (60 per 15 minutes).
const misses = new Map<string, number[]>();
function tooManyMisses(ip: string): boolean {
  const now = Date.now();
  const recent = (misses.get(ip) || []).filter((t) => now - t < 15 * 60 * 1000);
  misses.set(ip, recent);
  return recent.length >= 60;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return fail('Method not allowed.', 405);

  const body = await req.json().catch(() => ({}));
  const code = String(body?.code || '').toUpperCase().trim();
  if (!CODE_PATTERN.test(code)) return fail('That list code does not look right.', 400);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const db = adminClient();

  const { data: row, error } = await db.from('grocery_rooms').select('data').eq('code', code).maybeSingle();
  if (error) {
    console.error('grocery-sync read', error);
    return fail('Something went wrong. Please try again.', 500);
  }

  if (body?.action === 'get') {
    if (tooManyMisses(ip)) return fail('Too many attempts. Please try again later.', 429);
    if (!row) {
      misses.get(ip)!.push(Date.now());
      return fail('Sync code not found', 404);
    }
    return json(row.data);
  }

  if (body?.action !== 'save') return fail('Unknown action.', 400);

  const current = (row?.data as Record<string, unknown>) ||
    { code, items: [], budget: 500, currency: 'ZAR', householdSize: 2 };
  const updated = {
    code,
    items: Array.isArray(body.items) ? cleanItems(body.items) : current.items,
    budget: body.budget !== undefined ? num(body.budget, 0, 1_000_000, current.budget as number) : current.budget,
    currency: text(body.currency, 8).toUpperCase() || current.currency,
    householdSize: body.householdSize !== undefined
      ? Math.round(num(body.householdSize, 1, 50, current.householdSize as number))
      : current.householdSize,
    lastUpdated: Date.now(),
    deviceAgent: text(req.headers.get('user-agent'), 40) || 'Unknown device',
  };
  const { error: saveError } = await db
    .from('grocery_rooms')
    .upsert({ code, data: updated, updated_at: new Date().toISOString() });
  if (saveError) {
    console.error('grocery-sync save', saveError);
    return fail('Something went wrong. Please try again.', 500);
  }

  // Now and then, clear lists nobody has touched for 90 days.
  if (Math.random() < 0.02) {
    await db.from('grocery_rooms').delete().lt('updated_at', new Date(Date.now() - 90 * 864e5).toISOString());
  }
  return json(updated);
});
