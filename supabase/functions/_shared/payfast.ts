// PayFast signatures, URLs and Premium membership records.
// Ported line for line from the NestJS server (backend/src/billing/payfast.ts,
// billing.service.ts, database/billing-db.ts), whose behaviour was tested
// against a stand-in for PayFast.
//
// PayFast signs with MD5 over the fields as a URL-encoded query string
// (spaces as "+"), with the merchant's passphrase appended. The order matters:
//   - checkout forms and payment notifications: the order the fields are sent in
//   - the subscriptions API: alphabetical, passphrase included in the sort
// Docs: https://developers.payfast.co.za/docs
import { crypto } from 'jsr:@std/crypto@1';
import { encodeHex } from 'jsr:@std/encoding@1/hex';
import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';

export interface PayfastConfig {
  merchantId: string;
  merchantKey: string;
  passphrase: string;
  sandbox: boolean;
  /** Where checkout and validation go: www or sandbox.payfast.co.za. */
  siteUrl: string;
  /** The subscriptions API. */
  apiUrl: string;
}

/** Secrets: PAYFAST_MERCHANT_ID, PAYFAST_MERCHANT_KEY, PAYFAST_PASSPHRASE, PAYFAST_MODE (sandbox|live). */
export function payfastConfig(): PayfastConfig | null {
  const merchantId = (Deno.env.get('PAYFAST_MERCHANT_ID') || '').trim();
  const merchantKey = (Deno.env.get('PAYFAST_MERCHANT_KEY') || '').trim();
  // PayFast requires a passphrase for subscriptions.
  const passphrase = (Deno.env.get('PAYFAST_PASSPHRASE') || '').trim();
  if (!merchantId || !merchantKey || !passphrase) return null;
  const sandbox = (Deno.env.get('PAYFAST_MODE') || 'sandbox').trim().toLowerCase() !== 'live';
  // PAYFAST_BASE_URL is for automated tests that stand in for PayFast.
  const override = (Deno.env.get('PAYFAST_BASE_URL') || '').replace(/\/+$/, '');
  return {
    merchantId,
    merchantKey,
    passphrase,
    sandbox,
    siteUrl: override || (sandbox ? 'https://sandbox.payfast.co.za' : 'https://www.payfast.co.za'),
    apiUrl: override || 'https://api.payfast.co.za',
  };
}

/** Monthly price in cents (PREMIUM_PRICE_ZAR, default 59; PayFast's minimum is R5). */
export function priceCents(): number {
  const price = parseAmount(Deno.env.get('PREMIUM_PRICE_ZAR') || '59');
  return Number.isFinite(price) && price >= 500 ? price : 5900;
}

export function freeRecipesPerDay(): number {
  const free = parseInt(Deno.env.get('FREE_AI_RECIPES_PER_DAY') ?? '3', 10);
  return Number.isFinite(free) && free >= 0 ? free : 3;
}

/**
 * PHP's urlencode(), which is what PayFast checks against: like
 * encodeURIComponent, but it also escapes ! ' ( ) * ~ and writes spaces as "+".
 */
function encode(value: string): string {
  return encodeURIComponent(value.trim())
    .replace(/[!'()*~]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
    .replace(/%20/g, '+');
}

/** "a=1&b=2" in the given order. Empty values are skipped for checkouts, kept for notifications. */
export function paramString(fields: Record<string, string>, { skipEmpty }: { skipEmpty: boolean }): string {
  return Object.entries(fields)
    .filter(([key, value]) => key !== 'signature' && (!skipEmpty || String(value ?? '') !== ''))
    .map(([key, value]) => `${key}=${encode(String(value ?? ''))}`)
    .join('&');
}

async function md5(text: string): Promise<string> {
  return encodeHex(await crypto.subtle.digest('MD5', new TextEncoder().encode(text)));
}

/** Signature for a checkout form. */
export function signCheckout(fields: Record<string, string>, passphrase: string): Promise<string> {
  return md5(`${paramString(fields, { skipEmpty: true })}&passphrase=${encode(passphrase)}`);
}

/** Checks the signature on a payment notification (ITN), in the order received. */
export async function notificationSignatureOk(fields: Record<string, string>, passphrase: string): Promise<boolean> {
  const expected = await md5(`${paramString(fields, { skipEmpty: false })}&passphrase=${encode(passphrase)}`);
  return typeof fields.signature === 'string' && fields.signature.toLowerCase() === expected;
}

/** Signature for the subscriptions API: headers and body fields, sorted, passphrase included. */
export function signApi(fields: Record<string, string>, passphrase: string): Promise<string> {
  const all: Record<string, string> = { ...fields, passphrase };
  return md5(Object.keys(all).sort().map((key) => `${key}=${encode(all[key])}`).join('&'));
}

/** Rand to "59.00". */
export function formatAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

/** "59.00" (or "59") to 5900; NaN for anything else. */
export function parseAmount(value: unknown): number {
  const text = String(value ?? '').trim();
  return /^\d+(\.\d{1,2})?$/.test(text) ? Math.round(Number(text) * 100) : NaN;
}

// ---------------------------------------------------------------------------
// Membership records (public.memberships, written only here)
// ---------------------------------------------------------------------------

/** Premium carries on for 3 days past the paid-up date while PayFast retries a failed debit. */
export const GRACE_MS = 3 * 24 * 60 * 60 * 1000;

export interface Membership {
  status: 'active' | 'cancelled' | 'granted';
  payfastToken: string | null;
  amountCents: number;
  paidUntil: number;
}

export async function getMembership(db: SupabaseClient, userId: string): Promise<Membership | null> {
  const { data } = await db.from('memberships')
    .select('status, payfast_token, amount_cents, paid_until').eq('user_id', userId).maybeSingle();
  if (!data) return null;
  return {
    status: data.status,
    payfastToken: data.payfast_token,
    amountCents: data.amount_cents,
    paidUntil: Date.parse(data.paid_until),
  };
}

export const isPremium = (m: Membership | null, now = Date.now()) => Boolean(m && now < m.paidUntil + GRACE_MS);

/** One calendar month later (31 Jan -> 28/29 Feb), in UTC. */
export function addMonth(from: number): number {
  const d = new Date(from);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d.getTime();
}

/** Stops renewal. Premium carries on until the paid-up date. */
export async function markCancelled(db: SupabaseClient, userId: string): Promise<void> {
  await db.from('memberships').update({ status: 'cancelled', updated_at: new Date().toISOString() })
    .eq('user_id', userId).eq('status', 'active');
}

/**
 * Stops future debits at PayFast. Throws when PayFast cannot be reached, so
 * the caller can tell the member (and account deletion can refuse rather than
 * leave a subscription charging).
 */
export async function cancelAtPayfast(db: SupabaseClient, userId: string): Promise<void> {
  const m = await getMembership(db, userId);
  if (!m || m.status !== 'active') return; // nothing renews
  const pf = payfastConfig();
  if (!pf || !m.payfastToken) throw new Error('Could not cancel at PayFast. Please try again later.');
  const headers: Record<string, string> = {
    'merchant-id': pf.merchantId,
    version: 'v1',
    timestamp: new Date().toISOString().slice(0, 19) + '+00:00',
  };
  headers.signature = await signApi(headers, pf.passphrase);
  const url = `${pf.apiUrl}/subscriptions/${encodeURIComponent(m.payfastToken)}/cancel${pf.sandbox ? '?testing=true' : ''}`;
  let ok = false;
  try {
    const res = await fetch(url, { method: 'PUT', headers, signal: AbortSignal.timeout(15000) });
    ok = res.ok;
    if (!ok) console.warn(`PayFast cancel answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  } catch (err) {
    console.warn('PayFast cancel failed', err);
  }
  if (!ok) throw new Error('Could not cancel at PayFast just now. Please try again in a few minutes.');
  await markCancelled(db, userId);
}
