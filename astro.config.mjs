import { defineConfig } from "astro/config";

// Fully static output: no adapter and no server routes.
export default defineConfig({
  output: "static",
  site: "https://lipian-labs.github.io",
  build: {
    // Keep styles in files so the content security policy needs no 'unsafe-inline'.
    inlineStylesheets: "never",
  },
  vite: {
    build: {
      // Never inline a script or a font into the page, for the same reason.
      assetsInlineLimit: 0,
      // three.js is one large chunk, downloaded only when the 3D blocks background is chosen.
      chunkSizeWarningLimit: 600,
    },
  },
});
