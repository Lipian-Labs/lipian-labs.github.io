// The choices in the settings panel. The values must match SETTINGS in public/settings.js and
// the [data-theme], [data-fonts], [data-layout], [data-width], [data-backdrop], [data-ambient], [data-pointer] and [data-corners] blocks in the stylesheets.
export interface Choice {
  value: string;
  label: string;
  note: string;
}

export const themes: Choice[] = [
  { value: "dark", label: "Dark", note: "Ink and lime" },
  { value: "light", label: "Light", note: "Lime and dark green" },
  { value: "paper", label: "Paper", note: "Paper and ink" },
  { value: "crimson", label: "Crimson", note: "Crimson and cream" },
  { value: "mint", label: "Mint", note: "Trial: pale mint, ink, red accent" },
  { value: "mono", label: "Mono", note: "Trial: black, white, lime accent" },
  { value: "frost", label: "Frost", note: "Trial: mint white, ink, lime accent" },
  { value: "frost-dark", label: "Frost dark", note: "Trial: ink, mint white, lime accent" },
  { value: "blush", label: "Blush", note: "Trial: pink white, ink, lime accent" },
  { value: "blush-dark", label: "Blush dark", note: "Trial: ink, pink white, lime accent" },
  { value: "chalk", label: "Chalk", note: "Trial: off-white, ink, lime accent" },
  { value: "auto", label: "Auto", note: "Dark or Light, as the system" },
];

export const fontSets: Choice[] = [
  { value: "pixel", label: "Pixel", note: "Silkscreen + Space Mono" },
  { value: "techno", label: "Techno", note: "Tektur + Chakra Petch" },
  { value: "wide", label: "Wide", note: "Michroma + Oxanium" },
  { value: "orbital", label: "Orbital", note: "Orbitron + Rajdhani" },
  { value: "zen", label: "Zen", note: "Trial: Zen Dots + Chakra Petch" },
  { value: "ace", label: "Ace", note: "Trial: Bruno Ace + Oxanium" },
];

export const layouts: Choice[] = [
  { value: "hud", label: "HUD", note: "Frames, captions and corner marks" },
  { value: "simple", label: "Simple", note: "Wide margins, one rule, flat cards" },
];

export const widths: Choice[] = [
  { value: "narrow", label: "Narrow", note: "A reading column, about 960 px" },
  { value: "wide", label: "Wide", note: "Up to about 1376 px" },
  { value: "full", label: "Full", note: "The whole window" },
];

export const backdrops: Choice[] = [
  { value: "grid", label: "Grid", note: "Grid lines and scan lines" },
  { value: "shimmer", label: "Shimmer", note: "Small squares that glow and fade" },
  { value: "model", label: "3D blocks", note: "The LL in solid blocks, in the hero" },
  { value: "wireframe", label: "3D wireframe", note: "The LL in outline, in the hero" },
  { value: "image", label: "Image", note: "A still isometric drawing, in the hero" },
  { value: "off", label: "Off", note: "A plain page" },
];

export const ambients: Choice[] = [
  { value: "off", label: "Off", note: "Nothing moves behind the page" },
  { value: "drift", label: "Drift", note: "Trial: a field of faint dots, sliding" },
  { value: "sweep", label: "Sweep", note: "Trial: a band of light crossing the page" },
  { value: "blocks", label: "Blocks", note: "Trial: squares that fade in and out" },
  { value: "lines", label: "Lines", note: "Trial: thin lines that draw themselves" },
];

export const pointers: Choice[] = [
  { value: "off", label: "Off", note: "The page does not follow the pointer" },
  { value: "spotlight", label: "Spotlight", note: "Trial: a soft glow under the pointer" },
  { value: "tilt", label: "Tilt", note: "Trial: cards lean, buttons pull" },
  { value: "parallax", label: "Parallax", note: "Trial: the hero picture shifts" },
  { value: "all", label: "All", note: "Trial: the three together" },
];

export const corners: Choice[] = [
  { value: "cut", label: "Cut", note: "Two opposite corners cut off" },
  { value: "square", label: "Square", note: "Plain rectangles" },
];
