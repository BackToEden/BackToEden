/**
 * Progressive web app wiring: service worker registration, the "new version"
 * signal, and the browser's install prompt.
 *
 * Kept outside React on purpose. Chrome fires `beforeinstallprompt` once, very
 * early, often before the app has rendered; if nobody is listening the chance
 * to show an Install button is lost until the next visit. So main.tsx imports
 * this file first, and components subscribe to the stored state.
 */
import { useSyncExternalStore } from 'react';
import { registerSW } from 'virtual:pwa-register';

/** The event Chrome/Edge/Samsung Internet fire when the app can be installed. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface PwaState {
  /** A new version has been downloaded and is waiting for the person to refresh. */
  needRefresh: boolean;
  /** The browser offered an install prompt we can show. */
  canPrompt: boolean;
  /** Already running as an installed app (home-screen icon). */
  installed: boolean;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let updateSW: ((reload?: boolean) => Promise<void>) | null = null;

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    // iOS Safari's own flag for home-screen apps.
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

let state: PwaState = { needRefresh: false, canPrompt: false, installed: isStandalone() };
const listeners = new Set<() => void>();

function set(patch: Partial<PwaState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function getPwaState(): PwaState {
  return state;
}

export function subscribePwa(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** React view of the PWA state; re-renders when it changes. */
export function usePwa(): PwaState {
  return useSyncExternalStore(subscribePwa, getPwaState, getPwaState);
}

/** iPhone and iPad have no install prompt; people use Share > Add to Home Screen. */
export function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

/** Shows the browser's install dialog. Returns true if the person accepted. */
export async function promptInstall(): Promise<boolean> {
  if (!deferredPrompt) return false;
  const event = deferredPrompt;
  deferredPrompt = null;
  set({ canPrompt: false });
  await event.prompt();
  const { outcome } = await event.userChoice;
  return outcome === 'accepted';
}

/** Switches to the waiting version and reloads the page. */
export function applyUpdate(): void {
  void updateSW?.(true);
}

export function dismissUpdate(): void {
  set({ needRefresh: false });
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    set({ canPrompt: true });
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    set({ canPrompt: false, installed: true });
  });

  // Service workers need a secure origin (https, or localhost). The Vite dev
  // server does not build one, so this only does anything in a production build.
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    updateSW = registerSW({
      onNeedRefresh() {
        set({ needRefresh: true });
      },
      onRegisteredSW(_url, registration) {
        // People keep an installed app open for days; look for a new version hourly.
        if (registration) {
          setInterval(() => {
            if (navigator.onLine) void registration.update();
          }, 60 * 60 * 1000);
        }
      },
    });
  }
}
