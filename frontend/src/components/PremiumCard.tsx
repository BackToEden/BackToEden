import React, { useCallback, useEffect, useState } from 'react';
import { Check, Crown, Loader2 } from 'lucide-react';
import { UserProfile } from '../types';
import { cancelPremium, fetchPremiumStatus, PremiumStatus, startCheckout } from '../utils/billingApi';
import { useTranslation } from '../i18n/useTranslation';
import { errorMessage } from '../utils/networkError';

/** Read once: PayFast sends people back to /?premium=success or /?premium=cancelled. */
function takeReturnFlag(): string | null {
  const url = new URL(window.location.href);
  const flag = url.searchParams.get('premium');
  if (flag) {
    url.searchParams.delete('premium');
    window.history.replaceState({}, '', url.toString());
  }
  return flag;
}

/** Premium membership on the Account page: what it gives, upgrade, status and cancel. */
export const PremiumCard: React.FC<{ user: UserProfile }> = ({ user }) => {
  const { t: translate, locale } = useTranslation();
  // Translate, then fill {placeholders}, so translators can move them around.
  const t = (source: string, vars?: Record<string, string>) =>
    translate(source).replace(/\{(\w+)\}/g, (whole, key) => vars?.[key] ?? whole);
  const [status, setStatus] = useState<PremiumStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [returned] = useState(takeReturnFlag);

  const load = useCallback(async () => {
    try {
      setStatus(await fetchPremiumStatus(user));
    } catch (err) {
      setError(errorMessage(err, t('Something went wrong. Please try again.'), t));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    void load();
    // PayFast's confirmation can arrive a little after the member is sent back.
    if (returned !== 'success') return;
    const timers = [3000, 8000, 20000].map((ms) => setTimeout(load, ms));
    return () => timers.forEach(clearTimeout);
  }, [load, returned]);

  const upgrade = async () => {
    setBusy(true);
    setError('');
    try {
      await startCheckout(user); // leaves the page
    } catch (err) {
      setError(errorMessage(err, t('Something went wrong. Please try again.'), t));
      setBusy(false);
    }
  };

  const cancel = async () => {
    setBusy(true);
    setError('');
    try {
      setStatus(await cancelPremium(user));
      setConfirmCancel(false);
    } catch (err) {
      setError(errorMessage(err, t('Something went wrong. Please try again.'), t));
    } finally {
      setBusy(false);
    }
  };

  // Browsers have month names for English and Afrikaans but not most other
  // South African languages; those get a number date rather than English.
  const date = (ms: number | null) => {
    if (!ms) return '';
    const tag = locale === 'en' ? 'en-ZA' : locale;
    const named = Intl.DateTimeFormat.supportedLocalesOf([tag]).length > 0;
    return new Date(ms).toLocaleDateString(
      named ? tag : 'en-ZA',
      named ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: '2-digit', month: '2-digit', year: 'numeric' },
    );
  };
  const price = status ? `R${status.priceZar.toFixed(2)}` : '';

  const card = 'bg-[#fdfaf3] border border-[#e9dfc8] rounded-2xl p-5 sm:p-6';
  const button =
    'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <section className={`${card} space-y-4`}>
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <Crown className="w-5 h-5 text-[#b8862b]" /> {t('Premium membership')}
        </h2>
        {status?.premium && (
          <span className="text-xs font-bold uppercase tracking-wider bg-[#f3e6c4] text-[#7a5a17] px-2.5 py-1 rounded-full">
            {t('Premium')}
          </span>
        )}
      </div>

      {returned === 'success' && !status?.premium && (
        <p className="text-sm bg-[#eef3e3] text-[#2f4026] rounded-lg px-3 py-2">
          {t('Thank you! Your payment is being confirmed. This usually takes under a minute.')}
        </p>
      )}
      {returned === 'cancelled' && !status?.premium && (
        <p className="text-sm bg-[#f7eedd] text-[#5a6b4f] rounded-lg px-3 py-2">{t('No payment was made.')}</p>
      )}

      {!status ? (
        !error && <Loader2 className="w-5 h-5 animate-spin text-[#4e6b3e]" />
      ) : status.premium ? (
        <div className="space-y-3 text-sm text-[#3e5531]">
          <p>
            {status.status === 'active' &&
              t('Your membership renews on {date}. {price} a month.', { date: date(status.paidUntil), price })}
            {status.status === 'cancelled' &&
              t('Your membership has been cancelled. Premium stays on until {date}.', { date: date(status.paidUntil) })}
            {status.status === 'granted' &&
              t('You have complimentary Premium until {date}.', { date: date(status.paidUntil) })}
          </p>
          {status.status === 'cancelled' && status.available && (
            <button onClick={upgrade} disabled={busy} className={`${button} bg-[#4e6b3e] text-white hover:bg-[#3e5531]`}>
              {busy && <Loader2 className="w-4 h-4 animate-spin" />} {t('Renew Premium')}
            </button>
          )}
          {status.renews &&
            (!confirmCancel ? (
              <button
                onClick={() => setConfirmCancel(true)}
                className={`${button} border border-[#e9dfc8] hover:bg-[#f7eedd]`}
              >
                {t('Cancel membership')}
              </button>
            ) : (
              <div className="space-y-2">
                <p>{t('Stop the monthly payment? You keep Premium until {date}.', { date: date(status.paidUntil) })}</p>
                <div className="flex gap-3 flex-wrap">
                  <button onClick={cancel} disabled={busy} className={`${button} bg-rose-700 text-white hover:bg-rose-800`}>
                    {busy && <Loader2 className="w-4 h-4 animate-spin" />} {t('Yes, cancel')}
                  </button>
                  <button
                    onClick={() => setConfirmCancel(false)}
                    className={`${button} border border-[#e9dfc8] hover:bg-[#f7eedd]`}
                  >
                    {t('Keep Premium')}
                  </button>
                </div>
              </div>
            ))}
        </div>
      ) : (
        <div className="space-y-4 text-sm text-[#3e5531]">
          <ul className="space-y-1.5">
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-[#4e6b3e] shrink-0 mt-0.5" />
              {t('Unlimited recipe ideas from the Leftover Assistant (free accounts get {count} a day).', {
                count: String(status.freeRecipesPerDay),
              })}
            </li>
            <li className="flex gap-2">
              <Check className="w-4 h-4 text-[#4e6b3e] shrink-0 mt-0.5" />
              {t('Support the Community Kitchen and help keep Back To Eden going.')}
            </li>
          </ul>
          {status.available ? (
            <>
              <button onClick={upgrade} disabled={busy} className={`${button} bg-[#4e6b3e] text-white hover:bg-[#3e5531]`}>
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crown className="w-4 h-4" />}
                {t('Get Premium for {price} a month', { price })}
              </button>
              <p className="text-xs text-[#7b8370]">
                {t('Paid securely through PayFast. Cancel any time.')}
                {status.sandbox && ` ${t('Test mode: no real money is taken.')}`}
              </p>
            </>
          ) : (
            <p className="text-xs text-[#7b8370]">{t('Premium is not available yet.')}</p>
          )}
        </div>
      )}

      {error && <p className="text-sm text-rose-700">{error}</p>}
    </section>
  );
};
