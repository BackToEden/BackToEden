import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import type { Request } from 'express';
import {
  createCheckout,
  emailForToken,
  extendMembership,
  findCheckout,
  getMembership,
  isPremium,
  markCancelled,
  recordPayment,
} from '../database/billing-db';
import {
  formatAmount,
  notificationSignatureOk,
  paramString,
  parseAmount,
  PayfastConfig,
  payfastConfigFromEnv,
  signApi,
  signCheckout,
} from './payfast';

/**
 * Premium membership through PayFast subscriptions (monthly, until cancelled).
 *
 * How a payment flows:
 *   1. checkout()  records a reference and returns a signed form; the browser
 *                  posts it to PayFast, where the member pays.
 *   2. PayFast calls POST /api/billing/notify (the ITN) for the first payment
 *      and again every month. handleNotification() trusts it only when the
 *      signature is right, the merchant matches, the amount matches, and
 *      PayFast itself confirms the data ("VALID") server to server.
 *   3. Each confirmed payment moves the paid-up date a month on.
 *
 * Settings (backend/.env): PAYFAST_MERCHANT_ID, PAYFAST_MERCHANT_KEY,
 * PAYFAST_PASSPHRASE, PAYFAST_MODE (sandbox|live), PREMIUM_PRICE_ZAR,
 * FREE_AI_RECIPES_PER_DAY, PUBLIC_URL. Without the PayFast ones, Premium shows
 * as "not available yet" and nobody can be charged.
 */
@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  readonly payfast: PayfastConfig | null = payfastConfigFromEnv();
  readonly priceCents: number;
  readonly freeRecipesPerDay: number;
  private readonly publicUrl = String(process.env.PUBLIC_URL || '').replace(/\/+$/, '');

  constructor() {
    const price = parseAmount(process.env.PREMIUM_PRICE_ZAR || '59');
    // PayFast's minimum subscription amount is R5.
    this.priceCents = Number.isFinite(price) && price >= 500 ? price : 5900;
    const free = parseInt(String(process.env.FREE_AI_RECIPES_PER_DAY ?? '3'), 10);
    this.freeRecipesPerDay = Number.isFinite(free) && free >= 0 ? free : 3;

    if (!this.payfast) {
      this.logger.warn('PayFast is not set up - Premium cannot be bought. See PAYFAST_* in backend/.env.example.');
    } else {
      this.logger.log(`PayFast ${this.payfast.sandbox ? 'SANDBOX (test payments only)' : 'LIVE'}; Premium R${formatAmount(this.priceCents)}/month.`);
    }
  }

  isPremium(email: string): boolean {
    return isPremium(email);
  }

  status(email: string) {
    const m = getMembership(email);
    const premium = isPremium(email);
    return {
      premium,
      // none: never had it, or it ran out
      status: m && premium ? m.status : 'none',
      paidUntil: m && premium ? m.paidUntil : null,
      renews: Boolean(m && premium && m.status === 'active'),
      priceZar: this.priceCents / 100,
      freeRecipesPerDay: this.freeRecipesPerDay,
      available: Boolean(this.payfast),
      sandbox: Boolean(this.payfast?.sandbox),
    };
  }

  /** The signed form the browser posts to PayFast. */
  checkout(user: { email: string; name: string }, req: Request) {
    const pf = this.payfast;
    if (!pf) throw new ServiceUnavailableException('Premium is not available yet.');
    const m = getMembership(user.email);
    if (m && isPremium(user.email) && m.status !== 'cancelled') {
      throw new BadRequestException('You already have Premium.');
    }

    const base = this.baseUrl(req);
    const ref = createCheckout(user.email, this.priceCents);
    const amount = formatAmount(this.priceCents);
    // Field order is PayFast's documented order; the signature depends on it.
    const fields: Record<string, string> = {
      merchant_id: pf.merchantId,
      merchant_key: pf.merchantKey,
      return_url: `${base}/?premium=success`,
      cancel_url: `${base}/?premium=cancelled`,
      notify_url: `${base}/api/billing/notify`,
      name_first: user.name.slice(0, 100),
      email_address: user.email,
      m_payment_id: ref,
      amount,
      item_name: 'Back To Eden Premium (monthly)',
      subscription_type: '1',
      recurring_amount: amount,
      frequency: '3', // monthly
      cycles: '0', // until cancelled
    };
    fields.signature = signCheckout(fields, pf.passphrase);
    return { action: `${pf.siteUrl}/eng/process`, fields };
  }

  /**
   * A PayFast payment notification. Never throws: PayFast only needs a 200,
   * and resends on anything else, so problems are logged instead.
   */
  async handleNotification(body: Record<string, string>): Promise<void> {
    const pf = this.payfast;
    if (!pf || !body || typeof body !== 'object') return;
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(body)) fields[k] = typeof v === 'string' ? v : String(v ?? '');
    const ref = fields.m_payment_id || '';

    if (!notificationSignatureOk(fields, pf.passphrase)) {
      this.logger.warn(`PayFast notification ${ref}: bad signature, ignored.`);
      return;
    }
    if (fields.merchant_id !== pf.merchantId) {
      this.logger.warn(`PayFast notification ${ref}: for another merchant, ignored.`);
      return;
    }
    if (!(await this.confirmWithPayfast(fields))) {
      this.logger.warn(`PayFast notification ${ref}: PayFast did not confirm it, ignored.`);
      return;
    }

    const checkout = findCheckout(ref);
    const email = checkout?.email ?? emailForToken(fields.token);
    if (!email) {
      this.logger.warn(`PayFast notification ${ref}: no account for this payment (deleted?).`);
      return;
    }

    const status = String(fields.payment_status || '').toUpperCase();
    if (status === 'CANCELLED') {
      markCancelled(email);
      this.logger.log(`Premium cancelled at PayFast (${ref}).`);
      return;
    }

    const paid = parseAmount(fields.amount_gross);
    const expected = checkout?.amountCents ?? getMembership(email)?.amountCents ?? this.priceCents;
    if (status === 'COMPLETE' && paid !== expected) {
      this.logger.warn(`PayFast notification ${ref}: paid ${fields.amount_gross}, expected ${formatAmount(expected)}. Not credited.`);
      return;
    }

    const isNew = recordPayment({
      pfPaymentId: fields.pf_payment_id || `${ref}:${status}:${Date.now()}`,
      email,
      ref: ref || null,
      amountCents: Number.isFinite(paid) ? paid : 0,
      status: status || 'UNKNOWN',
    });
    if (!isNew) return; // a resend of one we already counted
    if (status === 'COMPLETE') {
      const m = extendMembership(email, fields.token || null, expected);
      this.logger.log(`Premium payment received (${ref}); paid up until ${new Date(m.paidUntil).toISOString().slice(0, 10)}.`);
    }
  }

  /**
   * Stops future debits at PayFast. Premium lasts until the paid-up date.
   * Throws when PayFast cannot be reached, so the caller can tell the member.
   */
  async cancel(email: string): Promise<void> {
    const m = getMembership(email);
    if (!m || m.status !== 'active') return; // nothing renews
    const pf = this.payfast;
    if (!pf || !m.payfastToken) {
      throw new ServiceUnavailableException('Could not cancel at PayFast. Please try again later.');
    }
    const headers: Record<string, string> = {
      'merchant-id': pf.merchantId,
      version: 'v1',
      timestamp: new Date().toISOString().slice(0, 19) + '+00:00',
    };
    headers.signature = signApi(headers, pf.passphrase);
    const url = `${pf.apiUrl}/subscriptions/${encodeURIComponent(m.payfastToken)}/cancel${pf.sandbox ? '?testing=true' : ''}`;
    let ok = false;
    try {
      const res = await fetch(url, { method: 'PUT', headers, signal: AbortSignal.timeout(15000) });
      ok = res.ok;
      if (!ok) this.logger.warn(`PayFast cancel answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
    } catch (err: any) {
      this.logger.warn(`PayFast cancel failed: ${err?.message || err}`);
    }
    if (!ok) throw new ServiceUnavailableException('Could not cancel at PayFast just now. Please try again in a few minutes.');
    markCancelled(email);
  }

  /** PayFast's own check that a notification is genuine. */
  private async confirmWithPayfast(fields: Record<string, string>): Promise<boolean> {
    try {
      const res = await fetch(`${this.payfast!.siteUrl}/eng/query/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: paramString(fields, { skipEmpty: false }),
        signal: AbortSignal.timeout(15000),
      });
      return res.ok && (await res.text()).trim() === 'VALID';
    } catch (err: any) {
      this.logger.warn(`Could not reach PayFast to confirm a payment: ${err?.message || err}`);
      return false;
    }
  }

  /** The address PayFast sends people back to and notifies. PUBLIC_URL wins. */
  private baseUrl(req: Request): string {
    if (this.publicUrl) return this.publicUrl;
    return `${req.protocol}://${req.get('host')}`;
  }
}
