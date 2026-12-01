/**
 * Friendly wording for requests that fail because there is no connection.
 *
 * When the installed app is used offline, fetch() rejects with the browser's
 * own text ("Failed to fetch" in Chrome, "Load failed" in Safari, "NetworkError
 * when attempting to fetch resource" in Firefox). Screens show errorMessage()
 * instead of err.message, so people see a plain, translated explanation.
 */

type Translate = (source: string) => string;

/** True when a request failed for lack of a connection rather than a server answer. */
export function isNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  return (
    err instanceof TypeError &&
    /failed to fetch|load failed|networkerror|network request failed/i.test(err.message)
  );
}

/** The translated "you are offline" message. */
export function offlineMessage(t: Translate): string {
  return t('You are offline. This needs an internet connection, so try again when you are connected.');
}

/** What to show for a failed request: the offline message, the server's message, or the fallback. */
export function errorMessage(err: unknown, fallback: string, t: Translate): string {
  if (isNetworkError(err)) return offlineMessage(t);
  const message = (err as { message?: unknown } | null)?.message;
  return typeof message === 'string' && message ? message : fallback;
}
