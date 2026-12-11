# Lipian Labs website

The Lipian Labs marketing site: one static page that introduces Lipian Labs and lists its projects. It is built with [Astro](https://astro.build) as fully static output and is meant to be served from Cloudflare Workers static assets. There is no worker code, no server route, no tracker and no third-party script.

## Run and build

Needs Node.js 22.12 or later.

```sh
npm install
```

```sh
npm run dev
```

```sh
npm run build
```

```sh
npm run preview
```

`npm run dev` serves the site with live reload, `npm run build` writes the static site to `dist/`, and `npm run preview` serves `dist/` locally. `npm run check` type-checks the Astro and TypeScript files.

## Layout

| Path | What it holds |
|---|---|
| `src/pages/index.astro` | The page. |
| `src/pages/404.astro` | The not-found page. |
| `src/data/projects.ts` | The projects list: add a project here. |
| `src/components/glyphs.ts`, `PixelText.astro` | The pixel lettering, drawn as an inline SVG in the current text colour. |
| `src/components/ThemeSwitcher.astro` | The theme radio buttons. |
| `src/styles/site.css` | All styles, including the four themes. |
| `public/theme.js` | The only script: applies and remembers the theme. |
| `public/_headers` | Security headers that Cloudflare adds to every response. |
| `brand/` | The brand files and the script that draws them. |
| `wrangler.jsonc` | The Cloudflare deploy configuration. |

## Themes

Each theme is two colours, a background and an ink, set as the CSS variables `--bg` and `--fg` in `src/styles/site.css`.

| Theme | Background | Ink |
|---|---|---|
| Dark | `#141414` | `#B8F135` |
| Light | `#B8F135` | `#16210A` |
| Paper | `#F4F1DE` | `#141414` |
| Crimson | `#C1121F` | `#FDF0D5` |

With no saved choice the page follows the system setting: Dark when the system is dark, Light otherwise. `public/theme.js` saves a choice in `localStorage` and sets `data-theme` on the `<html>` element before the first paint. With JavaScript off the switcher stays hidden and the page follows the system setting.

To add a theme, add a `:root[data-theme="name"]` block in `site.css`, the name in `THEMES` in `public/theme.js`, and a choice in `ThemeSwitcher.astro`.

## Brand

The wordmark is original pixel lettering on a 5 by 7 grid. `brand/make.py` draws the banner and icon files; `src/components/glyphs.ts` holds the same shapes for the page. The favicon is `brand/lipian-labs-icon-dark` copied to `public/`. See `brand/README.md`.

## Deploy to Cloudflare

The site deploys as a Worker with static assets only. `wrangler.jsonc` points `assets.directory` at `dist/` and has no `main` entry because there is no worker code. No Astro adapter is needed for static output.

### From Git (Workers Builds)

1. Create the repository `lipian-labs/website` on GitHub and push this repository to it. It can be private.
2. In the Cloudflare dashboard go to Compute, Workers & Pages, Create application, Import a repository, and pick the repository.
3. Set the build command to `npx astro build` and the deploy command to `npx wrangler deploy`. Leave the root directory at the repository root.
4. After the first deploy, add the custom domain under the Worker's Settings, Domains & Routes.

Every push to `main` then builds and deploys.

### From a terminal

```sh
npx wrangler login
```

```sh
npm run deploy
```

`npm run deploy` builds the site and runs `wrangler deploy`.

### Before the first deploy

- Set `compatibility_date` in `wrangler.jsonc` to the day of the deploy.
- Once the domain is known, set `site` in `astro.config.mjs` so a canonical link and a sitemap can be added.

## Adding server logic later

When a page needs server logic, such as a contact form or a sponsor list read from an API, add a worker next to the static assets:

1. Write the worker in `src/worker.ts` with a `fetch` handler for the server paths, for example `/api/contact`.
2. In `wrangler.jsonc` add `"main": "./src/worker.ts"`, give the assets a binding (`"binding": "ASSETS"`), and set `"run_worker_first": ["/api/*"]` so only those paths reach the worker.
3. Loosen `form-action` and add `connect-src 'self'` in `public/_headers` for the paths the page calls. The `_headers` file does not apply to responses the worker makes, so the worker sets its own headers.

If whole pages need to render on the server, add the `@astrojs/cloudflare` adapter instead and follow Astro's Cloudflare guide.

## Notes

- The content security policy in `public/_headers` allows only same-origin scripts, styles and images. That is why the theme script is a file and `astro.config.mjs` turns off inlined stylesheets. `astro preview` does not apply `_headers`; `npx wrangler dev` does.
- No licence has been chosen for this repository yet.
