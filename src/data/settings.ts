// The choices in the settings panel. The values must match SETTINGS in public/settings.js and
// the [data-theme], [data-fonts], [data-backdrop] and [data-corners] blocks in the stylesheets.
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
  { value: "auto", label: "Auto", note: "Dark or Light, as the system" },
];

export const fontSets: Choice[] = [
  { value: "pixel", label: "Pixel", note: "Silkscreen + Space Mono" },
  { value: "techno", label: "Techno", note: "Tektur + Chakra Petch" },
  { value: "wide", label: "Wide", note: "Michroma + Oxanium" },
  { value: "terminal", label: "Terminal", note: "VT323 + IBM Plex Mono" },
  { value: "orbital", label: "Orbital", note: "Orbitron + Rajdhani" },
];

export const backdrops: Choice[] = [
  { value: "grid", label: "Grid", note: "Grid lines and scan lines" },
  { value: "shimmer", label: "Shimmer", note: "Small squares that glow and fade" },
  { value: "model", label: "3D blocks", note: "The LL in solid blocks, with three.js" },
  { value: "wireframe", label: "3D wireframe", note: "The LL in outline, drawn by hand" },
  { value: "image", label: "Image", note: "A still isometric yard of blocks" },
  { value: "off", label: "Off", note: "A plain page" },
];

export const corners: Choice[] = [
  { value: "cut", label: "Cut", note: "Two opposite corners cut off" },
  { value: "square", label: "Square", note: "Plain rectangles" },
];
