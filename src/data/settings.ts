// The choices in the settings panel. The values must match SETTINGS in public/settings.js and
// the [data-theme], [data-fonts], [data-layout], [data-width], [data-backdrop] and [data-corners] blocks in the stylesheets.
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
  { value: "phosphor", label: "Phosphor", note: "Trial: black and green" },
  { value: "ember", label: "Ember", note: "Trial: black and orange" },
  { value: "pulse", label: "Pulse", note: "Trial: black and magenta" },
  { value: "acid", label: "Acid", note: "Trial: black, lime, cyan accent" },
  { value: "pink", label: "Pink", note: "Trial: black, white, pink accent" },
  { value: "mint", label: "Mint", note: "Trial: pale mint, ink, red accent" },
  { value: "mono", label: "Mono", note: "Trial: black, white, lime accent" },
  { value: "auto", label: "Auto", note: "Dark or Light, as the system" },
];

export const fontSets: Choice[] = [
  { value: "pixel", label: "Pixel", note: "Silkscreen + Space Mono" },
  { value: "techno", label: "Techno", note: "Tektur + Chakra Petch" },
  { value: "wide", label: "Wide", note: "Michroma + Oxanium" },
  { value: "terminal", label: "Terminal", note: "VT323 + IBM Plex Mono" },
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

export const corners: Choice[] = [
  { value: "cut", label: "Cut", note: "Two opposite corners cut off" },
  { value: "square", label: "Square", note: "Plain rectangles" },
];
