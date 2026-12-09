/**
 * PWA configuration, passed to `AstroPWAIntegration` in astro.config.mjs.
 *
 * How the PWA works (end to end):
 *
 *   1. Build    `astro build` writes the site, then this integration generates
 *               `sw.js` (Workbox). The manifest is public/manifest.webmanifest.
 *   2. Register `src/components/PwaPrompt.astro` registers `sw.js` on every page.
 *               The service worker precaches only the app shell (`globPatterns`):
 *               home page, 404, CSS and JS, well under 1 MB.
 *   3. Runtime  Articles, images and the search index are cached the first time
 *               they are opened (`runtimeCaching`). Articles are network-first, so
 *               readers online always get the latest version and visited pages
 *               still open offline.
 *   4. Update   On each visit the browser checks for a new `sw.js`. If the site was
 *               redeployed, `onNeedRefresh` fires and the prompt offers "Reload".
 *               `registerType: 'prompt'` means a reader is never reloaded mid-article.
 *   5. Install  When the browser fires `beforeinstallprompt`, the same prompt offers
 *               "Install". Dismissing it is remembered in localStorage.
 *
 * Manifest: public/manifest.webmanifest. Icons live in `public/image/` (pwa-*.png, maskable-icon-512x512.png).
 */
import type { AstroPWAOptions } from '@vite-pwa/astro/types';

type Options = Partial<AstroPWAOptions<'generateSW', 'classic'>>;

export const BASE = '/youtube/';

export const pwaOptions: Options = {
	base: BASE,
	scope: BASE,
	registerType: 'prompt',
	// Registration is done by PwaPrompt.astro, so the integration must not inject its own script.
	injectRegister: false,
	includeAssets: ['image/apple-touch-icon-180x180.png'],
	// The manifest is a static file, public/manifest.webmanifest, so dev and production serve it the same way.
	manifest: false,
	generateSW: {
		// App shell only; everything else is cached at runtime (below).
		globPatterns: ['index.html', '404.html', '_astro/*.{css,js}', 'manifest.webmanifest', 'image/favicon.ico', 'image/pwa-*.png'],
		cleanupOutdatedCaches: true,
		// This is a multi-page site, not a SPA. The plugin's default fallback would
		// answer every navigation with the cached home page, so links would never open.
		navigateFallback: null,
		// NOTE: `urlPattern` functions are copied into sw.js as source text, so they
		// must not reference anything from this module (e.g. BASE); use literals.
		runtimeCaching: [
			{
				urlPattern: ({ request }) => request.mode === 'navigate',
				handler: 'NetworkFirst',
				options: {
					cacheName: 'pages',
					networkTimeoutSeconds: 3,
					expiration: { maxEntries: 100 },
				},
			},
			{
				urlPattern: ({ request }) => request.destination === 'image',
				handler: 'CacheFirst',
				options: {
					cacheName: 'images',
					expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 },
				},
			},
			{
				urlPattern: /\/youtube\/pagefind\//,
				handler: 'StaleWhileRevalidate',
				options: { cacheName: 'search-index' },
			},
		],
	},
	devOptions: {
		// Serve the manifest and a service worker from `pnpm dev` too, so install
		// and the prompt can be tested without a production build.
		enabled: true,
		enableUISwitcher: false,
	},
	experimental: {
		// Serve `/youtube/blog/` from the precached `/youtube/blog/index.html`.
		directoryAndTrailingSlashHandler: true,
	},
};
