/**
 * PayFast signatures and URLs, kept free of NestJS so the tests can use them.
 *
 * PayFast signs with MD5 over the fields as a URL-encoded query string
 * (spaces as "+"), with the merchant's passphrase appended. The order matters:
 *   - checkout forms and payment notifications: the order the fields are sent in
 *   - the subscriptions API: alphabetical, passphrase included in the sort
 * Docs: https://developers.payfast.co.za/docs
 */
import { createHash } from 'node:crypto';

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

export function payfastConfigFromEnv(env: NodeJS.ProcessEnv = process.env): PayfastConfig | null {
  const merchantId = String(env.PAYFAST_MERCHANT_ID || '').trim();
  const merchantKey = String(env.PAYFAST_MERCHANT_KEY || '').trim();
  // PayFast requires a passphrase for subscriptions.
  const passphrase = String(env.PAYFAST_PASSPHRASE || '').trim();
  if (!merchantId || !merchantKey || !passphrase) return null;
  const sandbox = String(env.PAYFAST_MODE || 'sandbox').trim().toLowerCase() !== 'live';
  // PAYFAST_BASE_URL is for the automated tests, which stand in for PayFast.
  const override = String(env.PAYFAST_BASE_URL || '').replace(/\/+$/, '');
  return {
    merchantId,
    merchantKey,
    passphrase,
    sandbox,
    siteUrl: override || (sandbox ? 'https://sandbox.payfast.co.za' : 'https://www.payfast.co.za'),
    apiUrl: override || 'https://api.payfast.co.za',
  };
}

/**
 * PHP's urlencode(), which is what PayFast checks against: like
 * encodeURIComponent, but it also escapes ! ' ( ) * ~ and writes spaces as "+".
 * (PayFast's own Node.js sample skips the extra characters, so any field with
 * brackets in it - such as our item name - fails its signature check.)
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

function md5(text: string): string {
  return createHash('md5').update(text).digest('hex');
}

/** Signature for a checkout form. */
export function signCheckout(fields: Record<string, string>, passphrase: string): string {
  return md5(`${paramString(fields, { skipEmpty: true })}&passphrase=${encode(passphrase)}`);
}

/** Checks the signature on a payment notification (ITN), in the order received. */
export function notificationSignatureOk(fields: Record<string, string>, passphrase: string): boolean {
  const expected = md5(`${paramString(fields, { skipEmpty: false })}&passphrase=${encode(passphrase)}`);
  return typeof fields.signature === 'string' && fields.signature.toLowerCase() === expected;
}

/** Signature for the subscriptions API: headers and body fields, sorted, passphrase included. */
export function signApi(fields: Record<string, string>, passphrase: string): string {
  const all: Record<string, string> = { ...fields, passphrase };
  return md5(
    Object.keys(all)
      .sort()
      .map((key) => `${key}=${encode(all[key])}`)
      .join('&'),
  );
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
