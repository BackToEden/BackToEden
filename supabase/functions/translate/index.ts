// Machine translation of interface text the hand-written dictionaries miss.
// Public (the sign-in page is translated too). Stored translations are free;
// only strings that need the model count against limits: 60 batches an hour
// per address, the shared AI_DAILY_LIMIT, and 20,000 stored strings per
// language. Without GEMINI_API_KEY it answers `available: false` and the app
// stays on the hand-written text and English.
import { adminClient, corsHeaders, fail, json } from '../_shared/http.ts';
import { askGeminiJson, geminiKey, takeModelCall } from '../_shared/gemini.ts';

// Names come from here, never from the request, because they go into the prompt.
const LOCALES: Record<string, { languageName: string; nativeName: string }> = {
  af: { languageName: 'Afrikaans', nativeName: 'Afrikaans' },
  zu: { languageName: 'Zulu', nativeName: 'isiZulu' },
  xh: { languageName: 'Xhosa', nativeName: 'isiXhosa' },
  nso: { languageName: 'Northern Sotho', nativeName: 'Sepedi' },
  st: { languageName: 'Southern Sotho', nativeName: 'Sesotho' },
  tn: { languageName: 'Tswana', nativeName: 'Setswana' },
  ss: { languageName: 'Swati', nativeName: 'siSwati' },
  nr: { languageName: 'Southern Ndebele', nativeName: 'isiNdebele' },
  ts: { languageName: 'Tsonga', nativeName: 'Xitsonga' },
  ve: { languageName: 'Venda', nativeName: 'Tshivenḓa' },
};
const MAX_STRINGS = 200, MAX_LENGTH = 500, MAX_PER_LOCALE = 20_000;

const batches = new Map<string, number[]>();
function mayCallModel(ip: string): boolean {
  const now = Date.now();
  const recent = (batches.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (recent.length >= 60) return false;
  recent.push(now);
  batches.set(ip, recent);
  return true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return fail('Method not allowed.', 405);

  const body = await req.json().catch(() => ({}));
  const locale = String(body?.locale || '');
  const meta = LOCALES[locale];
  const strings = [...new Set((Array.isArray(body?.strings) ? body.strings : [])
    .filter((s: unknown) => typeof s === 'string' && s.trim() && s.length <= MAX_LENGTH))].slice(0, MAX_STRINGS) as string[];
  if (!meta || strings.length === 0) {
    return fail('A supported locale and a non-empty strings array are required', 400);
  }

  const db = adminClient();
  const translations: Record<string, string> = {};
  const { data: cached } = await db.from('translations').select('source, translated').eq('locale', locale).in('source', strings);
  for (const row of cached || []) translations[row.source] = row.translated;
  const missing = strings.filter((s) => !(s in translations));
  if (missing.length === 0) return json({ translations, source: 'cache' });

  if (!geminiKey()) {
    return json({ translations, available: false, reason: 'GEMINI_API_KEY is not set, so only hand-written translations are available.' });
  }
  const { count } = await db.from('translations').select('*', { count: 'exact', head: true }).eq('locale', locale);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if ((count ?? 0) >= MAX_PER_LOCALE || !mayCallModel(ip) || !(await takeModelCall())) {
    return json({ translations, source: 'partial', error: 'rate_limited' });
  }

  const prompt = `You are a professional translator working into ${meta.nativeName} (${meta.languageName}), an official language of South Africa.

Translate each string in the JSON array below from English. These are user interface labels and food/nutrition content for a South African grocery budgeting app.

Rules:
- Keep the translation short and natural for a UI. Do not pad or explain.
- Preserve numbers, currency amounts, units (g, kg, ml, tbsp, tsp) and proper nouns exactly.
- Keep any leading/trailing punctuation and capitalisation style of the source.
- Use everyday vocabulary a home cook would recognise, not academic register.
- If a term has no established equivalent, keep the widely used English loanword.

Input:
${JSON.stringify(missing, null, 2)}

Respond with ONLY a JSON object mapping each exact English source string to its translation. No markdown fences, no commentary.`;

  try {
    const parsed = await askGeminiJson<Record<string, string>>(prompt);
    const asked = new Set(missing);
    const rows: { locale: string; source: string; translated: string }[] = [];
    for (const [source, translated] of Object.entries(parsed)) {
      if (asked.has(source) && typeof translated === 'string' && translated.trim()) {
        const value = translated.slice(0, MAX_LENGTH * 3);
        translations[source] = value;
        rows.push({ locale, source, translated: value });
      }
    }
    if (rows.length) await db.from('translations').upsert(rows);
    return json({ translations, source: 'gemini' });
  } catch (err) {
    console.error('translate: Gemini failed', err);
    return json({ translations, source: 'partial', error: 'translation_failed' });
  }
});
