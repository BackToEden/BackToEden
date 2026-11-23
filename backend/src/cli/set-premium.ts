/**
 * Gives an account complimentary Premium (no payment), or takes it away.
 * For the client's own team, reviewers, competition winners and demos.
 *
 *   Local:   node dist/cli/set-premium.js someone@example.com 30     30 days
 *            node dist/cli/set-premium.js someone@example.com off    remove it
 *   Docker:  docker compose exec app node dist/cli/set-premium.js someone@example.com 30
 *
 * Members who pay through PayFast are left alone: cancel those in the app or
 * on the PayFast dashboard.
 */

import { findUser, isValidEmail, normaliseEmail } from '../database/auth-db';
import { grantPremium } from '../database/billing-db';

const email = normaliseEmail(process.argv[2]);
const arg = String(process.argv[3] || '').trim().toLowerCase();
const days = arg === 'off' ? 0 : Number(arg);

if (!isValidEmail(email) || !Number.isInteger(days) || days < 0 || days > 3660) {
  console.error('Usage: node dist/cli/set-premium.js <email> <days | off>');
  process.exit(1);
}
if (!findUser(email)) {
  console.error(`No account for ${email}. They need to sign up first.`);
  process.exit(1);
}

try {
  const m = grantPremium(email, days);
  console.log(
    m
      ? `${email} has complimentary Premium until ${new Date(m.paidUntil).toISOString().slice(0, 10)}.`
      : `Complimentary Premium removed from ${email}.`,
  );
} catch (err: any) {
  console.error(err?.message || err);
  process.exit(1);
}
