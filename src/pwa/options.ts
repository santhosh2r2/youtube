/**
 * PWA configuration, passed to `AstroPWAIntegration` in astro.config.mjs.
 *
 * How the PWA works (end to end):
 *
 *   1. Build    `astro build` writes the site, then this integration generates
 *               `sw.js` (Workbox) and `manifest.webmanifest` into the output dir.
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
 * Icons live in `public/image/` (pwa-*.png, maskable-icon-512x512.png).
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
	manifest: {
		id: BASE,
		name: 'Santhosh Balaji Ramesh | Blog',
		short_name: 'Santhosh Blog',
		description: 'Tech notes, tutorials and tools on automation and IT.',
		lang: 'en',
		start_url: BASE,
		scope: BASE,
		display: 'standalone',
		background_color: '#17181c',
		theme_color: '#4f46e5',
		categories: ['education'],
		icons: [
			{ src: `${BASE}image/pwa-64x64.png`, sizes: '64x64', type: 'image/png' },
			{ src: `${BASE}image/pwa-192x192.png`, sizes: '192x192', type: 'image/png' },
			{ src: `${BASE}image/pwa-512x512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
			{ src: `${BASE}image/maskable-icon-512x512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
		],
	},
	generateSW: {
		// App shell only; everything else is cached at runtime (below).
		globPatterns: ['index.html', '404.html', '_astro/*.{css,js}', 'image/favicon.ico', 'image/pwa-*.png'],
		cleanupOutdatedCaches: true,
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
				urlPattern: ({ url }) => url.pathname.startsWith(`${BASE}pagefind/`),
				handler: 'StaleWhileRevalidate',
				options: { cacheName: 'search-index' },
			},
		],
	},
	experimental: {
		// Serve `/youtube/blog/` from the precached `/youtube/blog/index.html`.
		directoryAndTrailingSlashHandler: true,
	},
};
