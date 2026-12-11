# Lipian Labs website

The Lipian Labs marketing site: one static page that introduces Lipian Labs and lists its projects. It is built with [Astro](https://astro.build) as fully static output and is meant to be served from Cloudflare Workers static assets. There is no worker code, no server route, no tracker and no third-party request: fonts and scripts are served from the site itself.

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
| `src/data/settings.ts` | The choices offered in the settings panel. |
| `src/components/glyphs.ts`, `PixelText.astro` | The pixel lettering, drawn as an inline SVG in the current text colour. |
| `src/components/Header.astro`, `SettingsPanel.astro` | The top bar and the settings panel. |
| `src/styles/` | `site.css` (layout and backgrounds), `themes.css` (colours), `fonts.css` (font files and font sets), `hud.css` (cut corners, frames, captions, buttons), `settings.css` (the panel). |
| `src/scripts/motion.ts` | All animation, built on Motion. |
| `src/scripts/shimmer.ts` | The Shimmer background, drawn on one canvas. |
| `public/settings.js` | Applies and remembers the settings, and opens and closes the panel. |
| `public/fonts/` | The font files, each folder with its licence. |
| `public/_headers` | Security headers that Cloudflare adds to every response. |
| `brand/` | The brand files and the script that draws them. |
| `wrangler.jsonc` | The Cloudflare deploy configuration. |

## Settings

The Settings button in the top bar opens a panel with four independent choices: colour theme, font set, background and corners. Each is a radio group, so Tab moves between the groups, the arrow keys change the choice, and Escape closes the panel. Each choice is saved in `localStorage` and applied by `public/settings.js` before the first paint, as an attribute on the `<html>` element.

| Setting | Stored as | Attribute | Default |
|---|---|---|---|
| Colour theme | `lipian-labs-theme` | `data-theme` | Dark |
| Font set | `lipian-labs-fonts` | `data-fonts` | Pixel |
| Background | `lipian-labs-backdrop` | `data-backdrop` | Grid |
| Corners | `lipian-labs-corners` | `data-corners` | Cut |

With JavaScript off the Settings button stays hidden and the page shows the defaults.

### Colour themes

Each theme is two colours, a background and an ink, set as the CSS variables `--bg` and `--fg` in `src/styles/themes.css`. Grid lines and frame lines are mixed from the pair, and text always uses the full ink colour.

| Theme | Background | Ink | Note |
|---|---|---|---|
| Dark | `#141414` | `#B8F135` | The brand and the default. |
| Light | `#B8F135` | `#16210A` | |
| Paper | `#F4F1DE` | `#141414` | |
| Crimson | `#C1121F` | `#FDF0D5` | |
| Phosphor | `#07120B` | `#4DFFA1` | Trial. |
| Ember | `#150C07` | `#FF7A2F` | Trial. |
| Pulse | `#14061A` | `#FF5CD6` | Trial. |
| Auto | | | Dark or Light, following the system setting. |

The three trial themes are there to be compared with the four chosen ones. To remove one, delete its block in `themes.css`, its name in `THEMES` in `public/settings.js`, and its entry in `src/data/settings.ts`. Adding one is the same three places.

### Font sets

A font set is a display face for headings and a text face for everything else, set as `--display` and `--text` in `src/styles/fonts.css`. The pixel wordmark is drawn from `glyphs.ts` and does not change with the font set. A browser downloads a font file only when the chosen set uses it.

| Set | Display | Text |
|---|---|---|
| Pixel (default) | Silkscreen | Space Mono |
| Techno | Tektur | Chakra Petch |
| Wide | Michroma | Oxanium |
| Terminal | VT323 | IBM Plex Mono |
| Orbital | Orbitron | Rajdhani |

To remove a set, delete its block in `fonts.css`, its name in `FONT_SETS` in `public/settings.js`, its entry in `src/data/settings.ts`, and the folders in `public/fonts/` that no other set uses.

### Background

| Choice | What it shows |
|---|---|
| Grid (default) | Grid lines behind the page and scan lines over it, in CSS only. |
| Shimmer | A field of small squares in faint shades of the theme's ink, a few of which glow and fade at random. |
| Off | A plain page. |

Shimmer is drawn by `src/scripts/shimmer.ts` on one `<canvas>` fixed behind the page. The field is drawn once, and after that only the squares that are changing are redrawn, about eleven times a second, and not at all while the tab is hidden. It takes its colour from the theme's `--fg`, so it works in every theme, and it is redrawn when the theme or the window's size changes. Under `prefers-reduced-motion` the field stays and stops moving. With Shimmer on, the hero, the cards and the footer get a veil of the page colour (84% opaque), so a square glowing behind text is dimmed to a sixth of its strength.

### Corners

| Choice | What it shows |
|---|---|
| Cut (default) | The top-left and bottom-right corners of cards, panels, buttons, tags and setting rows are cut off at 45 degrees. |
| Square | Plain rectangles, with a mark in all four corners of a frame. |

The cut is drawn in `src/styles/hud.css` with two layers behind each element: an outline that is a ring following the cut, and the surface inside it. The element itself is not clipped, so focus rings show in full. The sizes are the variables `--cut-card`, `--cut-small` and `--cut-tiny`. With cut corners a frame keeps its corner marks only in the two corners that are not cut.

## Fonts and licences

Every font is under the SIL Open Font License 1.1, which allows commercial use and redistribution of the font files. The files are the Latin subsets in WOFF2 as published by [Fontsource](https://fontsource.org) from the Google Fonts sources, unmodified, and each folder in `public/fonts/` holds the font's own licence as `OFL.txt`. None of these licences declares a Reserved Font Name.

| Font | Copyright holder | Source | Licence | Files |
|---|---|---|---|---|
| Silkscreen | The Silkscreen Project Authors | github.com/googlefonts/silkscreen | OFL-1.1 | 400, 700 |
| Space Mono | The Space Mono Project Authors | github.com/googlefonts/spacemono | OFL-1.1 | 400, 700 |
| Tektur | The Tektur Project Authors | github.com/hyvyys/Tektur | OFL-1.1 | variable 400 to 900 |
| Chakra Petch | The Chakra Petch Project Authors | github.com/m4rc1e/Chakra-Petch | OFL-1.1 | 400, 700 |
| Michroma | The Michroma Project Authors | github.com/googlefonts/Michroma-font | OFL-1.1 | 400 |
| Oxanium | The Oxanium Project Authors | github.com/sevmeyer/oxanium | OFL-1.1 | variable 200 to 800 |
| VT323 | The VT323 Project Authors | npm package `@fontsource/vt323` | OFL-1.1 | 400 |
| IBM Plex Mono | IBM Corp. | npm package `@fontsource/ibm-plex-mono` | OFL-1.1 | 400, 700 |
| Orbitron | The Orbitron Project Authors | github.com/theleagueof/orbitron | OFL-1.1 | variable 400 to 900 |
| Rajdhani | Indian Type Foundry | npm package `@fontsource/rajdhani` | OFL-1.1 | 500, 700 |

A font is added only if its own licence text allows commercial use and redistribution of the font file: SIL OFL, Apache-2.0, or public domain or CC0. A listing's "free" tag is not enough.

## Motion

Animation uses [Motion](https://motion.dev) (the `motion` package, MIT), bundled into the site by Astro. `src/scripts/motion.ts` draws the wordmark in, reveals sections as they scroll into view, lifts project cards on hover, presses buttons, opens and closes the settings panel, and eases a theme or font change.

- The module does nothing when the visitor asks for reduced motion (`prefers-reduced-motion`).
- The page does not depend on it. Elements that animate in are hidden only after `public/settings.js` has run, and are shown again if the module has not arrived within 2.5 seconds.
- Client JavaScript: the bundled module (animation and the Shimmer background) is about 19 KB (7.5 KB gzipped) and `public/settings.js` is about 5 KB (2 KB gzipped). Nothing else is loaded.

## Brand

The wordmark is original pixel lettering on a 5 by 7 grid. `brand/make.py` draws the banner and icon files; `src/components/glyphs.ts` holds the same shapes for the page. The favicon is `brand/lipian-labs-icon-dark` copied to `public/`. See `brand/README.md`.

## Deploy to Cloudflare

The site deploys as a Worker with static assets only. `wrangler.jsonc` points `assets.directory` at `dist/` and has no `main` entry because there is no worker code. No Astro adapter is needed for static output.

### From Git (Workers Builds)

1. The source is the public repository `github.com/lipian-labs/website`.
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

- The content security policy in `public/_headers` allows only same-origin scripts, styles, fonts and images. That is why the settings script is a file and `astro.config.mjs` turns off inlined stylesheets and assets. `astro preview` does not apply `_headers`; `npx wrangler dev` does.

## Licence

The site's code is MIT. See `LICENSE`. Copyright (c) 2026 Lipian Labs. The fonts in `public/fonts/` keep their own licences, listed above.
