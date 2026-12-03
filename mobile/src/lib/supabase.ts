import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';

/**
 * The phone app's connection to Back To Eden's Supabase project - the same
 * project, database and security rules as the web app.
 *
 * The project URL and publishable key are PUBLIC by design (they ship inside
 * every app); the row level security in supabase/migrations/ protects the
 * data. Point a development build at a local Supabase with
 * EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
 */
const LIVE_URL = 'https://dktaexbiyeezozglslgk.supabase.co';
const LIVE_PUBLISHABLE_KEY = 'sb_publishable_OWfxgoxAhmHzAod6fqGxbQ_DJM4iXM-';

export const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL || LIVE_URL).replace(/\/+$/, '');
export const PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || LIVE_PUBLISHABLE_KEY;

/**
 * The sign-in session is as good as a password, so on a phone it lives in
 * secure storage (iOS Keychain / Android Keystore), as before. A Supabase
 * session is longer than one secure-storage entry should hold (about 2 KB),
 * so it is split over numbered entries. The Expo web preview has no secure
 * storage: there the session lasts until the page is closed.
 */
const CHUNK = 1800;
const secure = Platform.OS === 'ios' || Platform.OS === 'android';
const memory = new Map<string, string>();
const safeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');

const chunkedSecureStorage = {
  async getItem(key: string): Promise<string | null> {
    if (!secure) return memory.get(key) ?? null;
    const count = Number(await SecureStore.getItemAsync(`${safeKey(key)}.n`));
    if (!count) return null;
    const parts: string[] = [];
    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(`${safeKey(key)}.${i}`);
      if (part === null) return null;
      parts.push(part);
    }
    return parts.join('');
  },
  async setItem(key: string, value: string): Promise<void> {
    if (!secure) {
      memory.set(key, value);
      return;
    }
    await chunkedSecureStorage.removeItem(key);
    const count = Math.ceil(value.length / CHUNK);
    for (let i = 0; i < count; i++) {
      await SecureStore.setItemAsync(`${safeKey(key)}.${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK));
    }
    await SecureStore.setItemAsync(`${safeKey(key)}.n`, String(count));
  },
  async removeItem(key: string): Promise<void> {
    if (!secure) {
      memory.delete(key);
      return;
    }
    const count = Number(await SecureStore.getItemAsync(`${safeKey(key)}.n`)) || 0;
    for (let i = 0; i < count; i++) await SecureStore.deleteItemAsync(`${safeKey(key)}.${i}`);
    await SecureStore.deleteItemAsync(`${safeKey(key)}.n`);
  },
};

export const supabase = createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
  auth: {
    storage: chunkedSecureStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

/** Calls an Edge Function and returns the plain Response (status codes as before). */
export async function callFunction(name: string, body: unknown): Promise<Response> {
  const { data } = await supabase.auth.getSession();
  return fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: PUBLISHABLE_KEY,
      ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}),
    },
    body: JSON.stringify(body ?? {}),
  });
}
