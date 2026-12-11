import { defineConfig } from "astro/config";

// Fully static output: no adapter and no server routes.
export default defineConfig({
  output: "static",
  build: {
    // Keep styles in files so the content security policy needs no 'unsafe-inline'.
    inlineStylesheets: "never",
  },
});
