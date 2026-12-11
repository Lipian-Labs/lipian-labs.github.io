// licences.txt: the site's own licence, Motion's, and the licence of every font it serves. The
// font files are build assets (src/fonts/, imported by src/styles/fonts.css), so their OFL.txt
// files are not copied into the site with them; this page carries them instead, read from
// src/fonts/ at build time, so a font added there is listed with no change here.
import license from "../../LICENSE?raw";
import motionLicense from "../../node_modules/motion/LICENSE.md?raw";

const FONT_LICENCES = import.meta.glob<string>("../fonts/*/OFL.txt", {
  eager: true,
  query: "?raw",
  import: "default",
});
const RULE = "=".repeat(78);

function part(title: string, text: string): string {
  return `${RULE}\n${title}\n${RULE}\n\n${text.trim()}\n\n`;
}

function fontParts(): string[] {
  return Object.entries(FONT_LICENCES)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, text]) => part(`Font: ${path.split("/").at(-2) ?? path}`, text));
}

export function GET(): Response {
  const text = [
    part("This site's code and design (MIT)", license),
    part("Motion (motion.dev), the animations", motionLicense),
    ...fontParts(),
  ].join("");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
