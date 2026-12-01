import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * The web app now runs on its own Vite server and talks to the NestJS backend
 * over HTTP, instead of being mounted as middleware inside the API process.
 *
 * The proxy below is what keeps every existing client path working unchanged:
 * the app still calls /api/... and /uploads/... as if they were local, and Vite
 * forwards them to the backend. Nothing in src/ had to know the API moved.
 */
const BACKEND = process.env.BACKEND_URL || 'http://localhost:3001';

/**
 * Progressive web app: the manifest makes the app installable ("Add to Home
 * Screen"), and the service worker keeps a copy of the app itself so it opens
 * quickly and still opens with no signal.
 *
 * What is cached, and what never is:
 *  - The app shell (index.html, the main script and styles, icons) is stored
 *    when the app is first opened.
 *  - Language files and food photos are stored the first time they are used,
 *    so nobody downloads all ten languages up front on mobile data.
 *  - /api is never cached. Sign-in, posts, budgets and fasts always come live
 *    from the server, so one person's data can never be served from a cache.
 *
 * registerType 'prompt': a new version waits until the person taps Refresh
 * (see PwaUpdatePrompt), so nobody loses what they are typing mid-update.
 */
const LANGUAGE_CHUNKS = 'assets/{af,zu,xh,nso,tn,st,ts,ss,ve,nr}-*.js';
const pwa = VitePWA({
  registerType: 'prompt',
  injectRegister: false,
  includeAssets: ['back-to-eden-mark.png', 'icons/apple-touch-icon.png', 'icons/favicon-64.png'],
  manifest: {
    id: '/',
    name: 'Back To Eden',
    short_name: 'Back To Eden',
    description: 'Preventive health, nutrition and wellness: natural foods, budget meals, fasting guidance and a community kitchen.',
    lang: 'en-ZA',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f7eedd',
    theme_color: '#4e6b3e',
    categories: ['health', 'food', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['index.html', 'assets/*.{js,css,png,svg,woff2}'],
    globIgnores: [LANGUAGE_CHUNKS],
    navigateFallback: '/index.html',
    navigateFallbackDenylist: [/^\/api\//, /^\/uploads\//],
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      {
        // Language files: fingerprinted, so a stored copy never goes stale.
        urlPattern: ({ url }) => /^\/assets\/(af|zu|xh|nso|tn|st|ts|ss|ve|nr)-.*\.js$/.test(url.pathname),
        handler: 'CacheFirst',
        options: { cacheName: 'eden-languages', expiration: { maxEntries: 20 } },
      },
      {
        // Food and recipe photos shipped with the app.
        urlPattern: ({ url }) => url.pathname.startsWith('/images/'),
        handler: 'CacheFirst',
        options: { cacheName: 'eden-images', expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 60 } },
      },
      {
        // Community photos: each file name is unique, so the bytes never change.
        urlPattern: ({ url }) => url.pathname.startsWith('/uploads/'),
        handler: 'CacheFirst',
        options: { cacheName: 'eden-uploads', expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 } },
      },
      {
        urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
        handler: 'StaleWhileRevalidate',
        options: { cacheName: 'eden-fonts', expiration: { maxEntries: 20 } },
      },
    ],
  },
});

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), pwa],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        // Types shared with the Expo app live outside this package.
        '@shared': path.resolve(__dirname, '..', 'shared'),
      },
    },
    server: {
      port: 5173,
      // The translation dictionaries live in ../shared (the Expo app uses them too).
      fs: { allow: [path.resolve(__dirname, '..')] },
      proxy: {
        '/api': { target: BACKEND, changeOrigin: true },
        '/uploads': { target: BACKEND, changeOrigin: true },
      },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
