// Premium membership for the signed-in member, paid monthly through PayFast.
//
// POST { action: 'status' }   -> the member's Premium status
// POST { action: 'checkout' } -> a signed PayFast form; the browser posts it to PayFast
// POST { action: 'cancel' }   -> stops future debits; Premium lasts to the paid-up date
//
// Secrets (Supabase -> Edge Functions -> Secrets): PAYFAST_MERCHANT_ID,
// PAYFAST_MERCHANT_KEY, PAYFAST_PASSPHRASE, PAYFAST_MODE (sandbox|live),
// PREMIUM_PRICE_ZAR, FREE_AI_RECIPES_PER_DAY, PUBLIC_URL (the web app's
// address, where PayFast sends people back). Without the PayFast ones,
// Premium shows as "not available yet" and nobody can be charged.
import { adminClient, caller, corsHeaders, fail, json } from '../_shared/http.ts';
import {
  cancelAtPayfast, formatAmount, freeRecipesPerDay, getMembership, isPremium,
  payfastConfig, priceCents, signCheckout,
} from '../_shared/payfast.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return fail('Method not allowed.', 405);

  const user = await caller(req);
  if (!user || !user.email) return fail('Create a free account or sign in to do that.', 401);
  const db = adminClient();
  const pf = payfastConfig();
  const body = await req.json().catch(() => ({}));

  const status = async () => {
    const m = await getMembership(db, user.id);
    const premium = isPremium(m);
    return {
      premium,
      // none: never had it, or it ran out
      status: m && premium ? m.status : 'none',
      paidUntil: m && premium ? m.paidUntil : null,
      renews: Boolean(m && premium && m.status === 'active'),
      priceZar: priceCents() / 100,
      freeRecipesPerDay: freeRecipesPerDay(),
      available: Boolean(pf),
      sandbox: Boolean(pf?.sandbox),
    };
  };

  if (body?.action === 'status') return json(await status());

  if (body?.action === 'cancel') {
    try {
      await cancelAtPayfast(db, user.id);
    } catch (err) {
      return fail((err as Error).message, 503);
    }
    return json(await status());
  }

  if (body?.action === 'checkout') {
    if (!pf) return fail('Premium is not available yet.', 503);
    const m = await getMembership(db, user.id);
    if (m && isPremium(m) && m.status !== 'cancelled') return fail('You already have Premium.', 400);

    const base = (Deno.env.get('PUBLIC_URL') || req.headers.get('origin') || '').replace(/\/+$/, '');
    if (!base) return fail('Premium is not available yet.', 503);
    const notifyUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/payfast-notify`;
    const amountCents = priceCents();
    const ref = `BTE-${Date.now().toString(36)}-${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`.toUpperCase();
    const { error } = await db.from('checkouts').insert({ ref, user_id: user.id, amount_cents: amountCents });
    if (error) {
      console.error('billing: checkout', error);
      return fail('Something went wrong. Please try again.', 500);
    }
    const { data: profile } = await db.from('profiles').select('name').eq('id', user.id).maybeSingle();
    const amount = formatAmount(amountCents);
    // Field order is PayFast's documented order; the signature depends on it.
    const fields: Record<string, string> = {
      merchant_id: pf.merchantId,
      merchant_key: pf.merchantKey,
      return_url: `${base}/?premium=success`,
      cancel_url: `${base}/?premium=cancelled`,
      notify_url: notifyUrl,
      name_first: String(profile?.name || '').slice(0, 100),
      email_address: user.email,
      m_payment_id: ref,
      amount,
      item_name: 'Back To Eden Premium (monthly)',
      subscription_type: '1',
      recurring_amount: amount,
      frequency: '3', // monthly
      cycles: '0', // until cancelled
    };
    fields.signature = await signCheckout(fields, pf.passphrase);
    return json({ action: `${pf.siteUrl}/eng/process`, fields });
  }

  return fail('Unknown action.', 400);
});
