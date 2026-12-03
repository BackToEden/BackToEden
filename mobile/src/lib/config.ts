import { Platform, NativeModules } from 'react-native';

/**
 * Where the Back To Eden WEBSITE lives. The phone app's data comes from
 * Supabase (src/lib/supabase.ts); the website is still where the Food Guide's
 * photographs are served from (/images/...) and where people read the full
 * privacy policy and buy Premium.
 *
 *   1. EXPO_PUBLIC_WEB_URL wins if you set it: the live address, e.g.
 *      https://backtoedenza.co.za, for store builds.
 *   2. Otherwise, on a device or simulator, the host Metro is served from,
 *      with the web dev server's port (5173): the same machine runs both.
 *   3. Android emulators reach the host machine at 10.0.2.2, never localhost.
 *   4. Plain localhost as a last resort, which is correct for web.
 */

const DEV_WEB_PORT = 5173;

function hostFromMetro(): string | null {
  // scriptURL looks like http://192.168.0.12:8081/index.bundle?...
  const scriptURL: string | undefined = NativeModules?.SourceCode?.getConstants?.().scriptURL;
  if (!scriptURL) return null;
  const match = /^https?:\/\/([^/:]+)(?::\d+)?/.exec(scriptURL);
  return match ? match[1] : null;
}

function resolveWebUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_WEB_URL;
  if (fromEnv) return fromEnv.replace(/\/+$/, '');
  if (Platform.OS === 'web') return `http://localhost:${DEV_WEB_PORT}`;
  const host = hostFromMetro();
  if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:${DEV_WEB_PORT}`;
  if (Platform.OS === 'android') return `http://10.0.2.2:${DEV_WEB_PORT}`;
  return `http://localhost:${DEV_WEB_PORT}`;
}

export const WEB_URL = resolveWebUrl();

/** Turns a site path such as /images/... into something Image can load. Full URLs pass through. */
export function absoluteUrl(path: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `${WEB_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}
