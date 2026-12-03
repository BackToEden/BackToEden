import { callFunction } from '../lib/supabase';
import { UserProfile } from '../types';

/**
 * Premium membership, through the `billing` Edge Function
 * (supabase/functions/billing). PayFast's merchant details and passphrase stay
 * in Supabase's secrets; this file only ever sees a signed form to post.
 */

/** Premium membership status for the signed-in member. */
export interface PremiumStatus {
  premium: boolean;
  /** none: never had it, or it ran out. granted: given free by the team. */
  status: 'none' | 'active' | 'cancelled' | 'granted';
  paidUntil: number | null;
  renews: boolean;
  priceZar: number;
  freeRecipesPerDay: number;
  /** False until PayFast is set up (Supabase secrets). */
  available: boolean;
  /** Test payments only. */
  sandbox: boolean;
}

async function billing<T>(action: string): Promise<T> {
  let res: Response;
  try {
    res = await callFunction('billing', { action });
  } catch {
    throw new Error('Could not reach the server. Please check your connection.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      res.status === 401
        ? 'Create a free account or sign in to do that.'
        : (data as { message?: string })?.message || 'Something went wrong. Please try again.',
    );
  }
  return data as T;
}

export function fetchPremiumStatus(_user: UserProfile): Promise<PremiumStatus> {
  return billing<PremiumStatus>('status');
}

/**
 * Sends the member to PayFast to pay. The server signs the form; the browser
 * posts it, so the member lands on PayFast's own payment page.
 */
export async function startCheckout(_user: UserProfile): Promise<void> {
  const { action, fields } = await billing<{ action: string; fields: Record<string, string> }>('checkout');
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

export function cancelPremium(_user: UserProfile): Promise<PremiumStatus> {
  return billing<PremiumStatus>('cancel');
}
