// The Leftover Assistant: one affordable recipe from the ingredients a member
// has. Signed-in only, because each idea can cost money (Gemini).
//
// Limits, as on the old server but now stored so a restart does not reset them:
//   * 20 ideas an hour for everyone (Premium included);
//   * free accounts: FREE_AI_RECIPES_PER_DAY in any 24 hours (default 3);
//     Premium members and moderators are not counted;
//   * AI_DAILY_LIMIT paid calls a day across everyone (cost cap).
// Without GEMINI_API_KEY, or past the cap, a real curated recipe is returned.
import { adminClient, caller, corsHeaders, fail, json } from '../_shared/http.ts';
import { askGeminiJson, geminiKey, takeModelCall } from '../_shared/gemini.ts';
import { CURATED_FALLBACK, ERROR_FALLBACK } from '../_shared/fallback-recipes.ts';

const GRACE_MS = 3 * 24 * 60 * 60 * 1000;

function cleanList(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  const out = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string' && item.trim() && item.length <= maxLength) out.add(item);
    if (out.size >= maxItems) break;
  }
  return [...out];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return fail('Method not allowed.', 405);

  const user = await caller(req);
  if (!user) return fail('Create a free account or sign in to do that.', 401);
  const db = adminClient();

  // Limits (counted in public.rate_limits, like posting limits).
  const since = (ms: number) => new Date(Date.now() - ms).toISOString();
  const count = async (action: string, ms: number) => {
    const { count: n } = await db.from('rate_limits').select('*', { count: 'exact', head: true })
      .eq('user_id', user.id).eq('action', action).gt('at', since(ms));
    return n ?? 0;
  };
  if (await count('recipe_idea', 60 * 60 * 1000) >= 20) {
    return fail('Too many attempts. Please try again later.', 429);
  }
  const [{ data: profile }, { data: membership }] = await Promise.all([
    db.from('profiles').select('is_admin').eq('id', user.id).maybeSingle(),
    db.from('memberships').select('paid_until').eq('user_id', user.id).maybeSingle(),
  ]);
  const premium = Boolean(membership && Date.now() < Date.parse(membership.paid_until) + GRACE_MS);
  const unlimited = premium || Boolean(profile?.is_admin);
  if (!unlimited) {
    const free = Math.max(0, Number(Deno.env.get('FREE_AI_RECIPES_PER_DAY') ?? 3));
    if (await count('recipe_free', 24 * 60 * 60 * 1000) >= free) {
      return json({
        statusCode: 402,
        code: 'premium_required',
        message: `You have used your ${free} free recipe ideas for today. Premium members get unlimited ideas.`,
      }, 402);
    }
    await db.from('rate_limits').insert({ user_id: user.id, action: 'recipe_free' });
  }
  await db.from('rate_limits').insert({ user_id: user.id, action: 'recipe_idea' });

  const body = await req.json().catch(() => ({}));
  const availableIngredients = cleanList(body?.availableIngredients, 30, 60);
  const budget = Math.min(100_000, Math.max(1, Number(body?.budget) || 50));
  const targetServings = Math.min(20, Math.max(1, Math.round(Number(body?.targetServings) || 4)));
  const currency = /^[A-Z]{3}$/.test(String(body?.currency)) ? String(body.currency) : 'ZAR';

  if (!geminiKey()) return json({ success: true, recipe: CURATED_FALLBACK, source: 'curated-fallback' });
  if (!(await takeModelCall())) return json({ success: true, recipe: CURATED_FALLBACK, source: 'daily-limit' });

  const prompt = `You are an expert nutritionist and budget meal planning advisor.
The user has the following ingredients and constraints:
- Available or chosen ingredients: ${JSON.stringify(
    availableIngredients.length ? availableIngredients : ['beans', 'spinach', '100% whole-grain mabele', 'onions'],
  )}
- Target budget limit: ${currency} ${budget || 50}
- Desired servings: ${targetServings || 4}
- Currency: ${currency}

Create 1 nutritious, affordable recipe that stays within this financial limit.
Rules:
- For a starchy staple, prefer 100% whole-grain mabele (sorghum), brown rice or oats; do not present refined white maize meal as a whole grain.
- List every ingredient with its quantity and an estimated cost; estimatedTotalCost must equal the sum of the ingredient costs, and costPerServing must equal estimatedTotalCost divided by servings.
- Do not claim the recipe cures, treats, prevents or reverses any medical condition.
Respond strictly with valid JSON format:
{
  "title": "string",
  "description": "string",
  "estimatedTotalCost": number,
  "costPerServing": number,
  "servings": number,
  "prepTime": "string",
  "cookTime": "string",
  "ingredients": [
    { "name": "string", "amount": "string", "cost": number, "nutrition": "string" }
  ],
  "steps": ["string"],
  "nutritionalHighlights": ["string"]
}
Do not include markdown ticks \`\`\`json. Output plain JSON.`;

  try {
    const recipe = await askGeminiJson(prompt);
    return json({ success: true, recipe, source: 'gemini' });
  } catch (err) {
    console.error('recipe-suggest: Gemini failed', err);
    return json({ success: true, recipe: ERROR_FALLBACK, source: 'fallback' });
  }
});
