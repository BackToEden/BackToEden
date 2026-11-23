/**
 * Premium memberships, paid monthly through PayFast.
 *
 * Lives in auth.db next to the users table so that deleting an account
 * (ON DELETE CASCADE) removes its membership and payment records with it.
 *
 *   memberships  one row per member who has ever had Premium: whether it
 *                renews, PayFast's subscription token, and the paid-up date
 *   checkouts    every "Upgrade" click: the reference we send PayFast
 *                (m_payment_id), so a payment can be matched to its account
 *   payments     every payment notification PayFast confirmed, by its
 *                pf_payment_id, so a repeated notification is counted once
 *
 * Card details never reach this server: the member pays on PayFast's own page.
 * Money is stored in cents to avoid rounding.
 */

import { randomBytes } from 'node:crypto';
import { authDb as db, normaliseEmail } from './auth-db';

db.exec(`
  CREATE TABLE IF NOT EXISTS memberships (
    email          TEXT PRIMARY KEY REFERENCES users(email) ON DELETE CASCADE,
    status         TEXT    NOT NULL,  -- active | cancelled | granted
    payfast_token  TEXT    UNIQUE,    -- PayFast subscription token (NULL when granted)
    amount_cents   INTEGER NOT NULL,  -- monthly price when it started
    paid_until     INTEGER NOT NULL,  -- Premium until this time (plus a few days' grace)
    started_at     INTEGER NOT NULL,
    updated_at     INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS checkouts (
    ref           TEXT PRIMARY KEY,
    email         TEXT    NOT NULL REFERENCES users(email) ON DELETE CASCADE,
    amount_cents  INTEGER NOT NULL,
    created_at    INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payments (
    pf_payment_id  TEXT PRIMARY KEY,
    email          TEXT    NOT NULL REFERENCES users(email) ON DELETE CASCADE,
    ref            TEXT,
    amount_cents   INTEGER NOT NULL,
    status         TEXT    NOT NULL,  -- COMPLETE | FAILED | PENDING | CANCELLED
    received_at    INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_checkouts_email ON checkouts (email);
  CREATE INDEX IF NOT EXISTS idx_payments_email ON payments (email);
`);

/** A missed debit order does not cut Premium off at once: PayFast retries for a few days. */
export const GRACE_MS = 3 * 24 * 60 * 60 * 1000;

export type MembershipStatus = 'active' | 'cancelled' | 'granted';

export interface Membership {
  status: MembershipStatus;
  payfastToken: string | null;
  amountCents: number;
  paidUntil: number;
  startedAt: number;
}

/** One calendar month after `from` (31 Jan -> 28/29 Feb, not 3 March). */
export function addMonth(from: number): number {
  const d = new Date(from);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d.getTime();
}

export function getMembership(email: string): Membership | null {
  const row = db
    .prepare('SELECT status, payfast_token, amount_cents, paid_until, started_at FROM memberships WHERE email = ?')
    .get(normaliseEmail(email)) as any;
  return row
    ? {
        status: row.status,
        payfastToken: row.payfast_token,
        amountCents: row.amount_cents,
        paidUntil: row.paid_until,
        startedAt: row.started_at,
      }
    : null;
}

export function isPremium(email: string, now = Date.now()): boolean {
  const m = getMembership(email);
  return Boolean(m && now < m.paidUntil + GRACE_MS);
}

/** Records an "Upgrade" click and returns the reference to send PayFast. */
export function createCheckout(email: string, amountCents: number): string {
  const ref = `BTE-${Date.now().toString(36)}-${randomBytes(6).toString('hex')}`.toUpperCase();
  db.prepare('INSERT INTO checkouts (ref, email, amount_cents, created_at) VALUES (?, ?, ?, ?)').run(
    ref,
    normaliseEmail(email),
    amountCents,
    Date.now(),
  );
  return ref;
}

export function findCheckout(ref: string): { email: string; amountCents: number } | null {
  const row = db.prepare('SELECT email, amount_cents FROM checkouts WHERE ref = ?').get(String(ref)) as any;
  return row ? { email: row.email, amountCents: row.amount_cents } : null;
}

export function emailForToken(token: string): string | null {
  if (!token) return null;
  const row = db.prepare('SELECT email FROM memberships WHERE payfast_token = ?').get(token) as any;
  return row?.email ?? null;
}

/**
 * Stores a confirmed payment notification. Returns false when this
 * pf_payment_id was already recorded (PayFast resends until it gets a 200).
 */
export function recordPayment(p: {
  pfPaymentId: string;
  email: string;
  ref: string | null;
  amountCents: number;
  status: string;
}): boolean {
  const result = db
    .prepare(
      `INSERT OR IGNORE INTO payments (pf_payment_id, email, ref, amount_cents, status, received_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(p.pfPaymentId, normaliseEmail(p.email), p.ref, p.amountCents, p.status, Date.now());
  return result.changes > 0;
}

/** A successful monthly payment: Premium runs one month past the later of now and the paid-up date. */
export function extendMembership(email: string, token: string | null, amountCents: number, now = Date.now()): Membership {
  const key = normaliseEmail(email);
  const existing = getMembership(key);
  const paidUntil = addMonth(Math.max(now, existing?.paidUntil ?? 0));
  db.prepare(
    `INSERT INTO memberships (email, status, payfast_token, amount_cents, paid_until, started_at, updated_at)
     VALUES (?, 'active', ?, ?, ?, ?, ?)
     ON CONFLICT (email) DO UPDATE SET
       status = 'active',
       payfast_token = COALESCE(excluded.payfast_token, memberships.payfast_token),
       amount_cents = excluded.amount_cents,
       paid_until = excluded.paid_until,
       updated_at = excluded.updated_at`,
  ).run(key, token || null, amountCents, paidUntil, now, now);
  return getMembership(key)!;
}

/** Stops renewal. Premium carries on until the paid-up date. */
export function markCancelled(email: string): void {
  db.prepare(`UPDATE memberships SET status = 'cancelled', updated_at = ? WHERE email = ? AND status = 'active'`).run(
    Date.now(),
    normaliseEmail(email),
  );
}

/**
 * Complimentary Premium, given from the server (src/cli/set-premium.ts), e.g.
 * for the client's own team or a competition winner. days <= 0 removes it.
 * A paying member's subscription is left alone.
 */
export function grantPremium(email: string, days: number): Membership | null {
  const key = normaliseEmail(email);
  const existing = getMembership(key);
  if (existing && existing.status !== 'granted') {
    throw new Error(`${key} pays for Premium through PayFast; their membership was left as it is.`);
  }
  if (days <= 0) {
    db.prepare('DELETE FROM memberships WHERE email = ?').run(key);
    return null;
  }
  const now = Date.now();
  db.prepare(
    `INSERT INTO memberships (email, status, payfast_token, amount_cents, paid_until, started_at, updated_at)
     VALUES (?, 'granted', NULL, 0, ?, ?, ?)
     ON CONFLICT (email) DO UPDATE SET paid_until = excluded.paid_until, updated_at = excluded.updated_at`,
  ).run(key, now + days * 24 * 60 * 60 * 1000, now, now);
  return getMembership(key);
}

/** For "download my data". */
export function exportBillingData(email: string) {
  const key = normaliseEmail(email);
  return {
    membership:
      db
        .prepare(
          `SELECT status, amount_cents AS amountCents, paid_until AS paidUntil, started_at AS startedAt
             FROM memberships WHERE email = ?`,
        )
        .get(key) ?? null,
    payments: db
      .prepare(
        `SELECT pf_payment_id AS payfastPaymentId, amount_cents AS amountCents, status, received_at AS receivedAt
           FROM payments WHERE email = ? ORDER BY received_at`,
      )
      .all(key),
  };
}
