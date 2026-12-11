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
| `src/pages/licences.txt.ts` | `/licences.txt`: the site's licence, Motion's and every font's, read at build time (the font files are build assets, so their `OFL.txt` files are not copied with them). |
| `src/data/projects.ts` | The projects list: add a project here. |
| `src/data/settings.ts` | The settings: every choice, where it is stored, the attribute it sets and its default, for the panel, `<html>` and `settings.js` alike. `shellSettings()` narrows them for another site. |
| `src/data/base.ts` | `withBase()`: an address under the base path of the site using the shell. |
| `src/layouts/Base.astro` | The page shell: `<html>` with the defaults, the shared `<head>` and the settings table for `settings.js`. |
| `src/components/glyphs.ts`, `PixelText.astro` | The pixel lettering, drawn as an inline SVG in the current text colour. |
| `src/components/Wordmark.astro`, `src/data/wordmarks.ts` | The hero's wordmark in every font set, and each display face's measurements. |
| `src/components/Header.astro`, `SettingsPanel.astro` | The top bar (with a site's own links, if it passes any) and the settings panel. |
| `src/components/Effects.astro` | Loads the animation and the background effects; each page includes it. |
| `src/styles/` | `site.css` (layout, the scrolling shell and scroll bars), `themes.css` (colours), `fonts.css` (font files and font sets), `hud.css` (cut corners, frames, captions, buttons), `backdrops.css` (backgrounds and the stage), `ambient.css` (background motion), `glitch.css` (the glitch), `simple.css` (the Simple layout), `settings.css` (the panel). |
| `src/scripts/motion.ts` | All animation, built on Motion. |
| `src/scripts/follow.ts`, `backdrop.ts` | Run the Background, Background motion and Pointer settings: `follow.ts` downloads the chosen choice's module and starts or stops it, `backdrop.ts` lists the website's modules. |
| `src/scripts/shimmer.ts`, `model.ts`, `wireframe.ts`, `scene.ts` | The Shimmer, 3D blocks, 3D wireframe and Image backgrounds. `canvas.ts` and `letters.ts` are what they share. |
| `scripts/make-scene.mjs`, `src/assets/scene.svg` | The script that draws the Image background, and the drawing. |
| `src/scripts/settings.js` | Applies and remembers the settings, and opens and closes the panel. Served as a file, not bundled. |
| `src/fonts/` | The font files, each folder with its licence. |
| `src/assets/favicon.svg`, `favicon.png` | The favicon. |
| `public/_headers` | Security headers that Cloudflare adds to every response. |
| `brand/` | The brand files and the script that draws them. |
| `wrangler.jsonc` | The Cloudflare deploy configuration. |

## Settings

The Settings button in the top bar opens a panel with nine independent choices: colour theme, font set, layout, width, background, background motion, glitch, pointer and corners. Each is a radio group, so Tab moves between the groups, the arrow keys change the choice, and Escape closes the panel. Each choice is saved in `localStorage` and applied by `src/scripts/settings.js` before the first paint, as an attribute on the `<html>` element. The script reads the table of settings from a `<meta name="lipian-settings">` tag that `Base.astro` writes from `src/data/settings.ts`, so the table is in one place.

| Setting | Stored as | Attribute | Default |
|---|---|---|---|
| Colour theme | `lipian-labs-theme` | `data-theme` | Light |
| Font set | `lipian-labs-fonts` | `data-fonts` | Ace |
| Layout | `lipian-labs-layout` | `data-layout` | Simple |
| Width | `lipian-labs-width` | `data-width` | Wide |
| Background | `lipian-labs-backdrop` | `data-backdrop` | Image |
| Background motion | `lipian-labs-ambient` | `data-ambient` | Drift |
| Glitch | `lipian-labs-glitch` | `data-glitch` | Soft |
| Pointer | `lipian-labs-pointer` | `data-pointer` | All |
| Corners | `lipian-labs-corners` | `data-corners` | Cut |

With JavaScript off the Settings button stays hidden and the page shows the defaults.

### Colour themes

Each theme is a background and an ink, set as the CSS variables `--bg` and `--fg` in `src/styles/themes.css`, and in some a third colour, the accent (`--accent`, with `--on-accent` for text on it). The accent colours the main button, caption blocks, the logo square in the top bar, and the tops of the 3D model; a theme without one uses its ink. Grid lines and frame lines are mixed from the background and the ink, and text always uses the full ink colour.

| Theme | Background | Ink | Accent | Text contrast | Note |
|---|---|---|---|---|---|
| Light | `#f1f7f1` | `#16210a` | `#b8f135` | 15.4:1 | The default: mint white. |
| Dark | `#121614` | `#e6f2e8` | `#b8f135` | 15.8:1 | Light's twin. |
| Crimson | `#c1121f` | `#fdf0d5` | | | |
| Mint | `#dfe9e2` | `#17211d` | `#c8321a` | 13.3:1 | |
| Auto | | | | | Dark or Light, following the system setting. |

Text on the accent is at least 5.3:1 in each (calculated from the colour values). In Light the lime is only 1.2:1 against the ground, so there it is a fill behind ink text, never text or a line on its own, and the main button is outlined in the ink.

To remove a theme, delete its block in `themes.css` and its entry in `src/data/settings.ts`. Adding one is the same two places. A saved choice that is no longer offered falls back to the default.

### Layout

| Choice | What it shows |
|---|---|
| HUD | Frames with corner marks, captions, grid and scan lines. |
| Simple (default) | The same page with almost nothing on it: no frames, corner marks, captions, grid or scan lines; wide margins; one rule between sections; flat cards with room around the text. |

Simple is `src/styles/simple.css`, a set of overrides under `[data-layout="simple"]`: the markup is the same. It works with every theme, font set, background and corner choice. The Grid background shows as a plain page in Simple.

### Background motion and Pointer

Two settings add movement without adding anything to the layout, so the Simple layout stays plain. By default Background motion is Drift and Pointer is All; both work with every background, layout and theme, and all their choices are trials.

Background motion is a second layer behind the whole page, drawn faintly in the theme's ink:

| Choice | What moves | Made with | Size (gzip) |
|---|---|---|---|
| Drift | A field of faint dots slides slowly. | CSS only, one transform | none |
| Sweep | One soft band of light crosses the page every ten seconds. | CSS only, one transform | none |
| Blocks | Squares on a coarse grid fade in and out, a few at a time. | `ambient` module, a canvas redrawn about 12 times a second, only the squares that change | 2.5 KB (1.2 KB) |
| Lines | Thin right-angled lines draw themselves, rest and fade. | `ambient` module, a canvas redrawn about 30 times a second | the same module |

With any of them on and the Image background chosen, about a third of the picture's blocks slowly rise and settle (the letters stay put). Each block in `scene.svg` is one group, moved with the Web Animations API.

Glitch makes the whole page stutter for a moment every few seconds (`src/styles/glitch.css`, CSS only): the titles and the brand jump sideways in slices with a red and a cyan ghost, the hero's picture splits into the same two ghosts, and a few bands tear across the window. Soft is a small stutter every nine seconds, Hard a bigger one every four, and Off is none. Nothing stutters under `prefers-reduced-motion`.

Pointer makes the page answer the mouse:

| Choice | What happens |
|---|---|
| Spotlight | A soft glow behind the content follows the pointer. |
| Tilt | A project card leans towards the pointer and its outline lights up near it; buttons are pulled a little towards it. |
| Parallax | The hero's picture or 3D model shifts slightly against the pointer. |
| All | The three together. |

The `pointer` module is 2.1 KB (1 KB gzip), loaded only when chosen. It changes transforms only, at most once a frame, and only while the pointer moves. It does nothing on a touch device (`hover: hover` and `pointer: fine` are required), and nothing takes clicks, focus or text selection: the glow ignores the pointer and sits behind the content.

Under `prefers-reduced-motion` the dots stand still, the sweep and the glow are not shown, Blocks and Lines draw one still frame, the picture's blocks stay put and the pointer effects are off. Canvas drawing stops while the tab is hidden. A saved value that is not in the list falls back to Off.

### Width

| Choice | The content column |
|---|---|
| Narrow | At most 60rem (960 px): a reading column. |
| Wide (default) | At most 86rem (1376 px). |
| Full | The whole window, less the side padding. |

The column's widest size is one CSS variable, `--content`, in `src/styles/site.css`. The space at each side, `--side`, is the usual gutter or whatever it takes to centre a column of that width, and the hero, the projects, the footer and the top bar all use it, so the top bar's logo and Settings button line up with the column's edges. `settings.js` measures the page's scroll bar into `--scroll-bar` so that the bar, which has no scroll bar beside it, stays on the same column. On a window narrower than the column, and so on every phone, the three choices look the same.

### Scrolling

When scripts run, `settings.js` adds the class `shell` to `<html>`: only the page (`.page`) scrolls, and the top bar lies over its top edge. Scrolling down slides the bar away and scrolling up brings it back; it stays while the settings panel is open or the focus is in it, and it does not slide under `prefers-reduced-motion`, it just goes. Keys that scroll a document (arrows, Page Up and Down, Space, Home, End) are passed on to that page when nothing in it has the focus. Without scripts the document scrolls as usual and the bar is sticky. Scroll bars are thin and square, with the track in the page colour and the thumb in the ink at reduced strength, stronger under the pointer.

### Font sets

A font set is a display face for headings and a text face for everything else, set as `--display` and `--text` in `src/styles/fonts.css`. A browser downloads a font file only when the chosen set uses it.

The hero's wordmark follows the font set. In Pixel it is the hand-drawn lettering from `glyphs.ts`. In every other set it is the words LIPIAN LABS as text in that set's display face, in the ink colour. `src/components/Wordmark.astro` draws each as an SVG whose box is worked out from the face's own measurements in `src/data/wordmarks.ts` (the advance width of each word and the height of a capital, at a font size of 100). So the wordmark fills the hero's width exactly at every window width, on one line where there is room and on two below 40rem, and it cannot overflow or wrap. The box has its final height before the font file arrives, and each word has a fixed length (`textLength`), so a fallback font is fitted to the same space and nothing moves when the real font loads. Whichever drawing shows, the heading is one `h1` whose text is "Lipian Labs"; the drawings are hidden from screen readers.

To add a font set with its own wordmark, add its measurements to `wordmarks.ts` (measure with canvas `measureText` in a browser once the font has loaded) and its name to the wordmark selectors in `site.css`.

In the top bar the square "LL" is always the pixel logo, and the name beside it uses the set's display face. The 3D and Image backgrounds keep the block "LL" in every set.

| Set | Display | Text |
|---|---|---|
| Ace (default, the only one on offer) | Bruno Ace | Oxanium |
| Pixel (hidden) | Silkscreen | Space Mono |
| Techno (hidden) | Tektur | Chakra Petch |
| Wide (hidden) | Michroma | Oxanium |
| Orbital (hidden) | Orbitron | Rajdhani |
| Zen (hidden) | Zen Dots | Chakra Petch |

The hidden sets are still in `fonts.css` and `src/fonts/`, but not in `src/data/settings.ts`, so a stored choice of one falls back to Ace. To offer one again, add its entry to `fontSets` there; the panel shows the Font set group once there are two.

To remove a set, delete its block in `fonts.css`, its entry in `src/data/settings.ts`, and the folders in `src/fonts/` that no other set uses.

### Background

| Choice | What it shows |
|---|---|
| Grid | Grid lines behind the page and scan lines over it, in CSS only. |
| Shimmer | A field of small squares in faint shades of the theme's ink, a few of which glow and fade at random. |
| 3D blocks | The pixel "LL" of the logo built from solid blocks, swaying slowly and leaning a little towards the pointer. Drawn with [three.js](https://threejs.org) (MIT). |
| 3D wireframe | The same "LL" as an outline, with the same movement. Drawn by hand on a canvas, with no library. |
| Image (default) | A still isometric drawing of a yard of blocks with the "LL" standing in the middle, shown in the hero. |
| Off | A plain page in the theme's background colour: nothing is drawn and nothing moves. |

Shimmer is drawn by `src/scripts/shimmer.ts` on one `<canvas>` fixed behind the page. The field is drawn once, and after that only the squares that are changing are redrawn, about eleven times a second, and not at all while the tab is hidden. It takes its colour from the theme's `--fg`, so it works in every theme, and it is redrawn when the theme or the window's size changes. Under `prefers-reduced-motion` the field stays and stops moving. With Shimmer on, the hero, the cards and the footer get a veil of the page colour (84% opaque), so a square glowing behind text is dimmed to a sixth of its strength.

The two 3D choices and the Image are not spread behind the page: each is drawn inside the stage, an empty box in the hero (`.stage` in `src/styles/backdrops.css`), beside the text on a wide window and under it on a narrow one. The stage takes no room unless one of them is chosen, and each drawing is centred in it and scaled to fit it at every width, so nothing sits behind text or crosses a frame. Both 3D choices take their colours from the theme and are redrawn when the theme changes. Under `prefers-reduced-motion` each is one still frame, and neither draws while the tab is hidden or the stage is scrolled out of view.

- **3D blocks** (`src/scripts/model.ts`) uses three.js, pinned to an exact version in `package.json` and bundled into the site. The camera backs off until the whole model fits the stage. The tops of the blocks take the theme's accent. If WebGL is not available the background falls back to Off for that visit, the panel shows Off, and the saved choice is kept. If frames take too long to draw, it stops moving and stays as a still.
- **3D wireframe** (`src/scripts/wireframe.ts`) projects the outline's lines by hand on a 2D canvas.

The Image is `src/assets/scene.svg`, drawn by `scripts/make-scene.mjs`: run `npm run scene` to draw it again. Block heights come from a fixed hash of each block's place, so the drawing is the same every time. `src/scripts/scene.ts` fetches the file when Image is chosen and puts it into the stage as inline SVG, so `site.css` can mix each face's colour from the theme's two colours. The file also carries its own colours (the brand's ink and lime) for when it is opened alone.

Nothing is downloaded for a background that is not chosen: `backdrop.ts` imports each one's module on demand. With JavaScript off the page shows Grid.

| Background | Downloaded when chosen | Size (gzipped) |
|---|---|---|
| Grid, Off | Nothing | 0 |
| Shimmer | `shimmer` and `canvas` modules | 2 KB (1.2 KB) |
| 3D blocks | three.js with the model, and `letters` | 532 KB (131 KB) |
| 3D wireframe | `wireframe`, `canvas` and `letters` modules | 3 KB (1.7 KB) |
| Image | `scene` and `canvas` modules and `scene.svg` | 22 KB (4 KB) |

To remove a background, delete its entry in `src/data/settings.ts`, its line in `backdrop.ts` and its module. Removing 3D blocks also removes the `three` and `@types/three` packages.

### Corners

| Choice | What it shows |
|---|---|
| Cut (default) | The top-left and bottom-right corners of cards, panels, buttons, tags and setting rows are cut off at 45 degrees. |
| Square | Plain rectangles, with a mark in all four corners of a frame. |

The cut is drawn in `src/styles/hud.css` with two layers behind each element: an outline that is a ring following the cut, and the surface inside it. The element itself is not clipped, so focus rings show in full. The sizes are the variables `--cut-card`, `--cut-small` and `--cut-tiny`. With cut corners a frame keeps its corner marks only in the two corners that are not cut.

## Fonts and licences

Every font is under the SIL Open Font License 1.1, which allows commercial use and redistribution of the font files. The files are the Latin subsets in WOFF2 as published by [Fontsource](https://fontsource.org) from the Google Fonts sources, unmodified, and each folder in `src/fonts/` holds the font's own licence as `OFL.txt`; the built site carries them all in `/licences.txt`. None of these licences declares a Reserved Font Name.

| Font | Copyright holder | Source | Licence | Files |
|---|---|---|---|---|
| Silkscreen | The Silkscreen Project Authors | github.com/googlefonts/silkscreen | OFL-1.1 | 400, 700 |
| Space Mono | The Space Mono Project Authors | github.com/googlefonts/spacemono | OFL-1.1 | 400, 700 |
| Tektur | The Tektur Project Authors | github.com/hyvyys/Tektur | OFL-1.1 | variable 400 to 900 |
| Chakra Petch | The Chakra Petch Project Authors | github.com/m4rc1e/Chakra-Petch | OFL-1.1 | 400, 700 |
| Michroma | The Michroma Project Authors | github.com/googlefonts/Michroma-font | OFL-1.1 | 400 |
| Oxanium | The Oxanium Project Authors | github.com/sevmeyer/oxanium | OFL-1.1 | variable 200 to 800 |
| Orbitron | The Orbitron Project Authors | github.com/theleagueof/orbitron | OFL-1.1 | variable 400 to 900 |
| Zen Dots | The Dots Project Authors | github.com/googlefonts/zen-dots | OFL-1.1 | 400 |
| Bruno Ace | The Bruno Ace Project Authors | github.com/googlefonts/Bruno-ace | OFL-1.1 | 400 |
| Rajdhani | Indian Type Foundry | npm package `@fontsource/rajdhani` | OFL-1.1 | 500, 700 |

A font is added only if its own licence text allows commercial use and redistribution of the font file: SIL OFL, Apache-2.0, or public domain or CC0. A listing's "free" tag is not enough.

## Motion

Animation uses [Motion](https://motion.dev) (the `motion` package, MIT), bundled into the site by Astro. `src/scripts/motion.ts` draws the wordmark in, reveals sections as they scroll into view, lifts project cards on hover, presses buttons, opens and closes the settings panel, and eases a theme or font change.

- The module does nothing when the visitor asks for reduced motion (`prefers-reduced-motion`).
- The page does not depend on it. Elements that animate in are hidden only after `settings.js` has run, and are shown again if the module has not arrived within 2.5 seconds.
- Client JavaScript on every visit: the bundled module (animation and the background loader) is about 20 KB (8 KB gzipped) and `settings.js` is about 7 KB (2 KB gzipped). A background that draws adds its own module when chosen: see the table under Background.

## Brand

The wordmark is original pixel lettering on a 5 by 7 grid. `brand/make.py` draws the banner and icon files; `src/components/glyphs.ts` holds the same shapes for the page. The favicon is `brand/lipian-labs-icon-dark` copied to `src/assets/`. See `brand/README.md`.

## Using the shell from another site

Another Astro site can use this site's shell, so the two look and behave the same and cannot drift apart: the layout, the top bar, the settings panel, `settings.js`, the stylesheets, the fonts and the effect scripts. The ERPCraft docs at https://lipian-labs.github.io/erpcraft/ do (`docs/site/` in the ERPCraft repository). The other site imports the files from this repository; nothing is copied by hand.

1. Depend on this repository at a fixed commit, and on the same versions of Astro and Motion as `package.json` here:

   ```json
   "dependencies": {
     "astro": "7.5.0",
     "lipian-labs-website": "github:lipian-labs/lipian-labs.github.io#<commit>",
     "motion": "15.0.2"
   }
   ```

   Moving to a later commit is how the other site takes up changes made here.
2. In its `astro.config.mjs`, have Vite compile the package's source (`vite.ssr.noExternal: ["lipian-labs-website"]`) and keep `build.inlineStylesheets: "never"` and `vite.build.assetsInlineLimit: 0`, as here. Give it its own `base` (for example `"/erpcraft/"`).
3. Import the pieces from `lipian-labs-website/src/`: `layouts/Base.astro`, `components/Header.astro`, `components/SettingsPanel.astro`, `data/settings.ts`, `data/base.ts` and `scripts/follow.ts`.

What the other site chooses:

| What | How |
|---|---|
| Its settings | `shellSettings({ choose, extra })` from `data/settings.ts`. `choose` names a setting and gives the choices it offers and its default, for example `{ backdrop: { values: ["grid", "shimmer", "off"], fallback: "grid" } }`; a setting not named keeps the website's. `extra` adds settings of its own, each a full `Setting` with its own `localStorage` key. Pass the result to both `Base` (`settings`) and `SettingsPanel` (`settings`). |
| Its top bar | `Header`'s `brand` (`href`, `label`, `ariaLabel`) and `links` (`href`, `label`, an optional `short` label for narrow windows, and `current` for the page shown). |
| Its `<head>` | Anything put in `Base`'s `head` slot (`<Fragment slot="head">`) goes after the shared head. |
| Its effects | `Base` loads none. The website's pages include `Effects.astro`; another site writes its own `<script>` that imports `scripts/motion` and calls `follow()` from `scripts/follow.ts` with the modules of the choices it offers (`scripts/shimmer`, `scripts/ambient`, `scripts/pointer`), so it never bundles a background it does not offer. |

How it fits together:

- Every address the shell emits respects the other site's base path. The fonts are referenced by relative paths in `fonts.css`, and `settings.js`, the favicon and `scene.svg` are imported with `?url`, so Vite copies each into the other site's build under its base. Files in `public/` here are not used by the other site.
- The settings keep the website's `localStorage` keys (`lipian-labs-theme` and so on). Both sites are served from the same origin, so a choice made on one applies on the other; a value the other site does not offer falls back to its default there.
- No inline script or style is added: the settings table travels in a meta tag, as here.
- Keep the files named above, their props and the `Setting` type stable, or change the other site in the same step: it imports them by path.

## Deploy to GitHub Pages

For now the site is published on GitHub Pages at https://lipian-labs.github.io/. The repository is named `lipian-labs.github.io`, which is what makes GitHub serve it at the root of that address; each project's own Pages site then sits under it, so the ERPCraft docs are at https://lipian-labs.github.io/erpcraft/. `.github/workflows/pages.yml` builds and publishes on every push to `main`.

GitHub Pages ignores `public/_headers`, so the security headers in it are not sent there. The page still loads nothing from another origin.

## Deploy to Cloudflare

Not in use yet; kept for when the site moves to its own domain.

The site deploys as a Worker with static assets only. `wrangler.jsonc` points `assets.directory` at `dist/` and has no `main` entry because there is no worker code. No Astro adapter is needed for static output.

### From Git (Workers Builds)

1. The source is the public repository `github.com/lipian-labs/lipian-labs.github.io`.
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

- The content security policy in `public/_headers` allows only same-origin scripts, styles, fonts, images and fetches (the Image background fetches `scene.svg`). That is why the settings script is a file, its table is read from a meta tag rather than written into the page as a script, and `astro.config.mjs` turns off inlined stylesheets and assets. `astro preview` does not apply `_headers`; `npx wrangler dev` does.

## Licence

The site's code is MIT. See `LICENSE`. Copyright (c) 2026 Lipian Labs. The fonts in `src/fonts/` keep their own licences, listed above.
