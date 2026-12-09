# Youtube Channel - Companion website

[![Built with Starlight](https://astro.badg.es/v2/built-with-starlight/tiny.svg)](https://starlight.astro.build)

Follow my channel for video tips, tricks and tutorials.

[![youtube](./public/icon/youtube.svg)](https://www.youtube.com/channel/UCR_Fuegjqal0Fvy6En2Bs3Q?sub_confirmation=1)

## How to recreate the project

1. Clone the project 
    ```sh
    git clone https://github.com/santhosh2r2/youtube santhosh-blog
    ```

2. Setup `pnpm`
   
    ```sh
    # install pnpm
    curl -fsSL https://get.pnpm.io/install.sh | sh -

    # download and use latest `LTS` version of node
    pnpm env use --global lts
    ```

3. Install dependencies and `playwright` (used to render mermaid diagrams)

    ```sh
    pnpm install
    pnpm exec playwright install chromium
    ```

4. Set alias in the shell configuration file, for e.g. `bashrc` or `config.fish`

    ```sh
    alias pn=pnpm
    ```
## Commands

| Command          | What it does                                                    |
| ---------------- | --------------------------------------------------------------- |
| `pnpm dev`       | Dev server on `http://localhost:60001/youtube/`                 |
| `pnpm build`     | Type-check (`astro check`) and build to `dist/`                 |
| `pnpm preview`   | Serve the production build from `dist/` locally                 |

A pre-commit hook (husky) runs `pnpm run build`, so broken links or type errors block a commit.

## Project structure

```
src/
  components/
    ui/ActionCard.astro    one card for nav links, ToC entries, repo links and downloads
    ui/TagList.astro       tag pills
    Downloads.astro        <Downloads dir="ping" files={[...]} /> for files in public/resource/
    PwaPrompt.astro        service-worker registration + update/install toast
    overrides/             Starlight component overrides (Footer, SiteTitle, TableOfContents, ...)
  data/projects.ts         showcase projects
  lib/utils.ts             withBase(), getDocsEntryHref(), groupBy(), readingTime()
  models/content.ts        Zod schemas, see specs/content-models.spec.md
  pwa/options.ts           PWA manifest + Workbox caching config
  styles/global.css        Tailwind v4 + Starlight theme, the shared `.card-surface` class
```

Styling uses [Tailwind CSS v4](https://tailwindcss.com) through
[`@astrojs/starlight-tailwind`](https://starlight.astro.build/guides/css-and-tailwind/#tailwind-css).
Use Starlight's colour variables, e.g. `text-(--sl-color-gray-3)`, so light and dark mode both work.

## PWA

The site is installable and works offline. All configuration is in
[`src/pwa/options.ts`](src/pwa/options.ts); all client code is in
[`src/components/PwaPrompt.astro`](src/components/PwaPrompt.astro).

```mermaid
flowchart LR
  build["astro build"] --> sw["@vite-pwa/astro writes sw.js"]
  sw --> visit["Reader visits a page"]
  visit --> reg["PwaPrompt registers sw.js"]
  reg --> shell["Precache app shell<br/>(home, 404, CSS, JS)"]
  reg --> runtime["Cache articles, images,<br/>search index on first view"]
  deploy["New deploy"] --> update["Browser finds new sw.js"]
  update --> toast["Toast: New content - Reload"]
  reg --> install["beforeinstallprompt"] --> itoast["Toast: Install"]
```

- **Updates** use `registerType: 'prompt'`: readers see a *Reload* button instead of an unexpected refresh.
- **Articles** are network-first, so online readers always get the latest version.
- **Manifest** is a static file, [`public/manifest.webmanifest`](public/manifest.webmanifest).
- **Testing:** works in both `pnpm dev` and `pnpm build && pnpm preview`. Check DevTools → Application
  → Manifest (no installability errors) and → Service workers.
- **No Install button?** Chrome fires `beforeinstallprompt` only if the site is not already installed
  and, on desktop, after some interaction with the page. The install icon in the address bar works
  regardless. Closing the toast stores `pwa-install-dismissed` in localStorage; delete it to see the toast again.
- **Icons** are in `public/image/` (`pwa-*.png`, `maskable-icon-512x512.png`).

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`:

1. **bump** writes the next `YYYY.MM-build-N` to `VERSION.txt` and pushes it.
2. **build** checks out the bumped commit, installs with pnpm on Node 24, builds to `dist/`.
3. **deploy** publishes `dist/` to GitHub Pages.

## How to add a new project entry

1. Add an entry to `src/data/projects.ts`. Paths are site-relative; `withBase` adds `/youtube`.
2. Put the card image in `public/resource/projects/`.
3. Sample entry:
    ```ts
    {
        title: 'Simple OPCUA Server and Client',
        description: 'A demo project',
        imageUrl: withBase('resource/projects/02-simple-opcua-server-and-client.png'),
        link: withBase('projects/simple-opcua-server-and-client/'),
        tags: ['.net', 'python', 'IoT', 'OPC-UA', 'docker'],
    },
    ```
