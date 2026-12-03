// PayFast's payment notifications (ITN): the first payment and every month
// after, plus cancellations. Called by PayFast, never by the apps.
//
// A notification is trusted only when the signature is right, the merchant
// matches, the amount matches, and PayFast itself confirms it ("VALID")
// server to server. Each PayFast payment id is counted once. Always answers
// 200: PayFast resends on anything else, so problems are logged instead.
import { adminClient } from '../_shared/http.ts';
import {
  addMonth, formatAmount, getMembership, markCancelled, notificationSignatureOk,
  paramString, parseAmount, payfastConfig, priceCents,
} from '../_shared/payfast.ts';

const ok = () => new Response('OK', { status: 200 });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const pf = payfastConfig();
  if (!pf) return ok();

  // PayFast posts a form; keep the fields in the order received (the signature depends on it).
  const form = new URLSearchParams(await req.text());
  const fields: Record<string, string> = {};
  for (const [k, v] of form) fields[k] = v;
  const ref = fields.m_payment_id || '';

  if (!(await notificationSignatureOk(fields, pf.passphrase))) {
    console.warn(`PayFast notification ${ref}: bad signature, ignored.`);
    return ok();
  }
  if (fields.merchant_id !== pf.merchantId) {
    console.warn(`PayFast notification ${ref}: for another merchant, ignored.`);
    return ok();
  }
  // PayFast's own check that the notification is genuine.
  let valid = false;
  try {
    const res = await fetch(`${pf.siteUrl}/eng/query/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: paramString(fields, { skipEmpty: false }),
      signal: AbortSignal.timeout(15000),
    });
    valid = res.ok && (await res.text()).trim() === 'VALID';
  } catch (err) {
    console.warn('Could not reach PayFast to confirm a payment', err);
  }
  if (!valid) {
    console.warn(`PayFast notification ${ref}: PayFast did not confirm it, ignored.`);
    return ok();
  }

  const db = adminClient();
  const { data: checkout } = await db.from('checkouts').select('user_id, amount_cents').eq('ref', ref).maybeSingle();
  let userId: string | null = checkout?.user_id ?? null;
  if (!userId && fields.token) {
    const { data } = await db.from('memberships').select('user_id').eq('payfast_token', fields.token).maybeSingle();
    userId = data?.user_id ?? null;
  }
  if (!userId) {
    console.warn(`PayFast notification ${ref}: no account for this payment (deleted?).`);
    return ok();
  }

  const status = String(fields.payment_status || '').toUpperCase();
  if (status === 'CANCELLED') {
    await markCancelled(db, userId);
    console.log(`Premium cancelled at PayFast (${ref}).`);
    return ok();
  }

  const membership = await getMembership(db, userId);
  const paid = parseAmount(fields.amount_gross);
  const expected = checkout?.amount_cents ?? membership?.amountCents ?? priceCents();
  if (status === 'COMPLETE' && paid !== expected) {
    console.warn(`PayFast notification ${ref}: paid ${fields.amount_gross}, expected ${formatAmount(expected)}. Not credited.`);
    return ok();
  }

  // Counted once: a resend of the same pf_payment_id changes nothing.
  const { data: inserted, error } = await db.from('payments').upsert({
    pf_payment_id: fields.pf_payment_id || `${ref}:${status}:${Date.now()}`,
    user_id: userId,
    ref: ref || null,
    amount_cents: Number.isFinite(paid) ? paid : 0,
    status: ['COMPLETE', 'FAILED', 'PENDING', 'CANCELLED'].includes(status) ? status : 'PENDING',
  }, { onConflict: 'pf_payment_id', ignoreDuplicates: true }).select('pf_payment_id');
  if (error) {
    console.error('payfast-notify: payment', error);
    return new Response('Try again', { status: 500 }); // PayFast will resend
  }
  if (!inserted || inserted.length === 0) return ok(); // already counted

  if (status === 'COMPLETE') {
    const now = Date.now();
    const paidUntil = addMonth(Math.max(now, membership?.paidUntil ?? 0));
    await db.from('memberships').upsert({
      user_id: userId,
      status: 'active',
      payfast_token: fields.token || membership?.payfastToken || null,
      amount_cents: expected,
      paid_until: new Date(paidUntil).toISOString(),
      updated_at: new Date(now).toISOString(),
    });
    console.log(`Premium payment received (${ref}); paid up until ${new Date(paidUntil).toISOString().slice(0, 10)}.`);
  }
  return ok();
});
