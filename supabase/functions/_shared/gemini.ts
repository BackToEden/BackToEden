// Google Gemini, called over its REST API (no SDK needed in an Edge Function).
// The key is a Supabase secret: GEMINI_API_KEY. Without it, callers use their
// fallbacks - a screen that works without a key beats one that errors.
import { adminClient } from './http.ts';

export const geminiKey = () => Deno.env.get('GEMINI_API_KEY') || '';

/** Reserves one paid model call against today's ceiling (AI_DAILY_LIMIT, default 500). */
export async function takeModelCall(): Promise<boolean> {
  const limit = Math.max(0, Number(Deno.env.get('AI_DAILY_LIMIT')) || 500);
  const { data, error } = await adminClient().rpc('take_model_call', { p_limit: limit });
  if (error) {
    console.error('take_model_call', error);
    return false;
  }
  return data === true;
}

/** Sends one prompt to gemini-2.5-flash and returns its JSON answer, parsed. */
export async function askGeminiJson<T>(prompt: string): Promise<T> {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey() },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const body = await res.json();
  const text: string = body?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('') || '';
  return JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim()) as T;
}
