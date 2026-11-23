/**
 * Premium membership through PayFast. A small local server stands in for
 * PayFast (payment validation and the subscriptions API), so these tests run
 * offline and never touch a real merchant account.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';
import { startServer, MODERATOR } from './helpers.mjs';

const require = createRequire(import.meta.url);
const { signCheckout, signApi } = require('../dist/billing/payfast.js');

const MERCHANT = { id: '10000100', key: '46f0cd694581a', passphrase: 'test pass phrase' };

// ------------------------------------------------------------- fake PayFast
const fake = { cancels: [], failCancel: false };
const payfast = http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => (body += d));
  req.on('end', () => {
    if (req.method === 'POST' && req.url === '/eng/query/validate') {
      res.end(body.includes('pf_payment_id=FORGED') ? 'INVALID' : 'VALID');
      return;
    }
    const m = /^\/subscriptions\/([^/]+)\/cancel\?testing=true$/.exec(req.url || '');
    if (req.method === 'PUT' && m) {
      const h = req.headers;
      const signed = signApi(
        { 'merchant-id': String(h['merchant-id']), version: String(h.version), timestamp: String(h.timestamp) },
        MERCHANT.passphrase,
      );
      fake.cancels.push({ token: decodeURIComponent(m[1]), signatureOk: signed === h.signature });
      res.statusCode = fake.failCancel ? 500 : 200;
      res.end(JSON.stringify({ code: res.statusCode, status: fake.failCancel ? 'failed' : 'success' }));
      return;
    }
    res.statusCode = 404;
    res.end();
  });
});

let s; // PayFast set up
let plain; // PayFast not set up
before(async () => {
  await new Promise((r) => payfast.listen(0, '127.0.0.1', r));
  s = await startServer({
    env: {
      PAYFAST_MERCHANT_ID: MERCHANT.id,
      PAYFAST_MERCHANT_KEY: MERCHANT.key,
      PAYFAST_PASSPHRASE: MERCHANT.passphrase,
      PAYFAST_MODE: 'sandbox',
      PAYFAST_BASE_URL: `http://127.0.0.1:${payfast.address().port}`,
      PREMIUM_PRICE_ZAR: '59',
      FREE_AI_RECIPES_PER_DAY: '2',
      PUBLIC_URL: 'https://eden.test.example',
    },
  });
  plain = await startServer({ env: { FREE_AI_RECIPES_PER_DAY: '2' } });
});
after(async () => {
  await s?.stop();
  await plain?.stop();
  payfast.close();
});

/** Posts a payment notification the way PayFast does: form-encoded, signed in field order. */
let paymentNo = 0;
async function notify(server, fields, { sign = true } = {}) {
  const ordered = {
    m_payment_id: fields.m_payment_id,
    pf_payment_id: fields.pf_payment_id ?? `PF-${++paymentNo}`,
    payment_status: fields.payment_status ?? 'COMPLETE',
    item_name: 'Back To Eden Premium (monthly)',
    item_description: '',
    amount_gross: fields.amount_gross ?? '59.00',
    amount_fee: '-2.30',
    amount_net: '56.70',
    name_first: 'Test',
    email_address: 'buyer@test.example',
    merchant_id: fields.merchant_id ?? MERCHANT.id,
    token: fields.token ?? 'tok-0001',
    billing_date: '2026-11-23',
  };
  ordered.signature = sign ? signCheckoutLike(ordered) : 'not-a-signature';
  const res = await fetch(`${server.base}/api/billing/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(ordered).toString(),
  });
  assert.equal(res.status, 200, 'PayFast must always get a 200');
}

/** Notification signatures keep empty fields, unlike checkout ones. */
function signCheckoutLike(fields) {
  const { createHash } = require('node:crypto');
  // PHP urlencode, as PayFast does it.
  const enc = (v) =>
    encodeURIComponent(String(v).trim())
      .replace(/[!'()*~]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
      .replace(/%20/g, '+');
  const str = Object.entries(fields)
    .filter(([k]) => k !== 'signature')
    .map(([k, v]) => `${k}=${enc(v)}`)
    .join('&');
  return createHash('md5').update(`${str}&passphrase=${enc(MERCHANT.passphrase)}`).digest('hex');
}

async function checkoutRef(token) {
  const res = await s.api('POST', '/api/billing/checkout', { token });
  assert.equal(res.status, 200, res.text);
  return res.body.fields.m_payment_id;
}

// ------------------------------------------------------------------- tests

test('without PayFast settings Premium is shown as unavailable and cannot be bought', async () => {
  const token = await plain.register('No Shop', 'noshop@test.example');
  const status = await plain.api('GET', '/api/billing/status', { token });
  assert.equal(status.status, 200);
  assert.equal(status.body.available, false);
  assert.equal(status.body.premium, false);
  assert.equal((await plain.api('POST', '/api/billing/checkout', { token })).status, 503);
  assert.equal((await plain.api('GET', '/api/billing/status')).status, 401, 'signed-in only');
});

test('free accounts get a daily allowance of recipe ideas; moderators do not run out', async () => {
  const token = await plain.register('Free Cook', 'freecook@test.example');
  const ask = (t) => plain.api('POST', '/api/ai/recipe-suggest', { token: t, body: { availableIngredients: ['beans'] } });
  assert.equal((await ask(token)).status, 200);
  assert.equal((await ask(token)).status, 200);
  const third = await ask(token);
  assert.equal(third.status, 402);
  assert.equal(third.body.code, 'premium_required');

  const mod = await plain.login(MODERATOR.email, MODERATOR.password);
  await plain.api('POST', '/api/auth/consent', { token: mod, body: { acceptedPrivacyPolicy: true } });
  for (let i = 0; i < 3; i++) assert.equal((await ask(mod)).status, 200);
});

test('checkout returns a correctly signed PayFast subscription form', async () => {
  const token = await s.register('Buyer One', 'buyer1@test.example');
  const res = await s.api('POST', '/api/billing/checkout', { token });
  assert.equal(res.status, 200);
  const { action, fields } = res.body;
  assert.match(action, /\/eng\/process$/);
  assert.equal(fields.merchant_id, MERCHANT.id);
  assert.equal(fields.amount, '59.00');
  assert.equal(fields.recurring_amount, '59.00');
  assert.equal(fields.subscription_type, '1');
  assert.equal(fields.frequency, '3');
  assert.equal(fields.notify_url, 'https://eden.test.example/api/billing/notify');
  const { signature, ...unsigned } = fields;
  assert.equal(signature, signCheckout(unsigned, MERCHANT.passphrase));
  assert.ok(!JSON.stringify(res.body).includes(MERCHANT.passphrase), 'the passphrase never leaves the server');
});

test('a confirmed payment turns Premium on for a month, counted once', async () => {
  const token = await s.register('Buyer Two', 'buyer2@test.example');
  const ref = await checkoutRef(token);

  await notify(s, { m_payment_id: ref, pf_payment_id: 'PF-B2-1', token: 'tok-b2' });
  const st = (await s.api('GET', '/api/billing/status', { token })).body;
  assert.equal(st.premium, true);
  assert.equal(st.status, 'active');
  assert.equal(st.renews, true);
  const days = (st.paidUntil - Date.now()) / 86400000;
  assert.ok(days > 27 && days < 32, `paid for about a month, got ${days}`);
  assert.equal((await s.api('GET', '/api/auth/me', { token })).body.user.isPremium, true);

  // PayFast resends until it sees a 200: the same payment must not add a month.
  await notify(s, { m_payment_id: ref, pf_payment_id: 'PF-B2-1', token: 'tok-b2' });
  assert.equal((await s.api('GET', '/api/billing/status', { token })).body.paidUntil, st.paidUntil);

  // Next month's debit (matched by the subscription token) adds a month.
  await notify(s, { m_payment_id: 'unknown-ref', pf_payment_id: 'PF-B2-2', token: 'tok-b2' });
  assert.ok((await s.api('GET', '/api/billing/status', { token })).body.paidUntil > st.paidUntil + 27 * 86400000);

  // Premium: no daily limit on recipe ideas.
  for (let i = 0; i < 3; i++) {
    assert.equal((await s.api('POST', '/api/ai/recipe-suggest', { token, body: {} })).status, 200);
  }
});

test('forged, mis-signed, underpaid or foreign notifications are ignored', async () => {
  const token = await s.register('Buyer Three', 'buyer3@test.example');
  const ref = await checkoutRef(token);
  const premium = async () => (await s.api('GET', '/api/billing/status', { token })).body.premium;

  await notify(s, { m_payment_id: ref, token: 'tok-b3' }, { sign: false });
  assert.equal(await premium(), false, 'bad signature');
  await notify(s, { m_payment_id: ref, token: 'tok-b3', pf_payment_id: 'FORGED-1' });
  assert.equal(await premium(), false, 'PayFast did not confirm it');
  await notify(s, { m_payment_id: ref, token: 'tok-b3', amount_gross: '1.00' });
  assert.equal(await premium(), false, 'wrong amount');
  await notify(s, { m_payment_id: ref, token: 'tok-b3', merchant_id: '999' });
  assert.equal(await premium(), false, 'another merchant');
  await notify(s, { m_payment_id: ref, token: 'tok-b3', payment_status: 'FAILED' });
  assert.equal(await premium(), false, 'failed payment');
});

test('cancelling stops renewal at PayFast but keeps Premium until the paid-up date', async () => {
  const token = await s.register('Buyer Four', 'buyer4@test.example');
  await notify(s, { m_payment_id: await checkoutRef(token), token: 'tok-b4' });

  const res = await s.api('POST', '/api/billing/cancel', { token });
  assert.equal(res.status, 200, res.text);
  assert.equal(res.body.premium, true);
  assert.equal(res.body.status, 'cancelled');
  assert.equal(res.body.renews, false);
  const call = fake.cancels.find((c) => c.token === 'tok-b4');
  assert.ok(call, 'PayFast was asked to cancel');
  assert.ok(call.signatureOk, 'the API request was signed correctly');
});

test('deleting an account cancels its subscription first, and refuses if PayFast is unreachable', async () => {
  const email = 'buyer5@test.example';
  const token = await s.register('Buyer Five', email);
  await notify(s, { m_payment_id: await checkoutRef(token), token: 'tok-b5' });

  const exported = await s.api('GET', '/api/auth/export', { token });
  assert.equal(exported.body.premium.membership.status, 'active');
  assert.equal(exported.body.premium.payments.length, 1);
  assert.ok(!exported.text.includes('tok-b5'), 'the PayFast token is not personal data and stays out of the export');

  fake.failCancel = true;
  const refused = await s.api('POST', '/api/auth/delete-account', { token, body: { password: 'test-password-1' } });
  assert.equal(refused.status, 503);
  assert.equal((await s.api('GET', '/api/auth/me', { token })).status, 200, 'nothing was deleted');

  fake.failCancel = false;
  const done = await s.api('POST', '/api/auth/delete-account', { token, body: { password: 'test-password-1' } });
  assert.equal(done.status, 200, done.text);
  assert.ok(fake.cancels.some((c) => c.token === 'tok-b5'));

  const db = s.db('auth.db');
  for (const table of ['memberships', 'checkouts', 'payments']) {
    assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE email = ?`).get(email).n, 0, table);
  }
  db.close();
});

test('complimentary Premium can be granted from the server', async () => {
  const { execFileSync } = await import('node:child_process');
  const path = await import('node:path');
  const token = await s.register('Guest Chef', 'chef@test.example');
  execFileSync(process.execPath, [path.resolve('dist/cli/set-premium.js'), 'chef@test.example', '30'], {
    env: { ...process.env, DATA_DIR: s.dataDir },
  });
  const st = (await s.api('GET', '/api/billing/status', { token })).body;
  assert.equal(st.premium, true);
  assert.equal(st.status, 'granted');
  assert.equal(st.renews, false);
});
