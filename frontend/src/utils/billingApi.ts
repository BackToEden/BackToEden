import { UserProfile } from '../types';
import { authHeaders, parseResponse } from './auth';

/** Premium membership, from GET /api/billing/status. */
export interface PremiumStatus {
  premium: boolean;
  /** none: never had it, or it ran out. granted: given free by the team. */
  status: 'none' | 'active' | 'cancelled' | 'granted';
  paidUntil: number | null;
  renews: boolean;
  priceZar: number;
  freeRecipesPerDay: number;
  /** False until PayFast is set up on the server. */
  available: boolean;
  /** Test payments only. */
  sandbox: boolean;
}

export async function fetchPremiumStatus(user: UserProfile): Promise<PremiumStatus> {
  return parseResponse<PremiumStatus>(await fetch('/api/billing/status', { headers: authHeaders(user) }));
}

/**
 * Sends the member to PayFast to pay. The server signs the form; the browser
 * posts it, so the member lands on PayFast's own payment page.
 */
export async function startCheckout(user: UserProfile): Promise<void> {
  const res = await fetch('/api/billing/checkout', { method: 'POST', headers: authHeaders(user) });
  const { action, fields } = await parseResponse<{ action: string; fields: Record<string, string> }>(res);
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = action;
  // Field order matters to PayFast's signature check.
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export async function cancelPremium(user: UserProfile): Promise<PremiumStatus> {
  return parseResponse<PremiumStatus>(
    await fetch('/api/billing/cancel', { method: 'POST', headers: authHeaders(user) }),
  );
}
