// The settings: one table that the settings panel (SettingsPanel.astro), the defaults on <html>
// (Base.astro) and the script that applies them (src/scripts/settings.js, which reads the table
// from a meta tag Base.astro writes) all use. The values must match the [data-theme],
// [data-fonts], [data-layout], [data-width], [data-backdrop], [data-ambient], [data-pointer] and
// [data-corners] blocks in the stylesheets. Another site using the shell picks its own choices
// and defaults, and adds settings of its own, with shellSettings() below.
export interface Choice {
  value: string;
  label: string;
  note: string;
}

/** How the panel shows each choice: a colour swatch, "Aa" in the font set, or the label alone. */
export type Sample = "swatch" | "font" | "plain";

export interface Setting {
  /** The radio group's name in the panel. */
  name: string;
  /** Where the choice is kept in localStorage. Two sites on one origin share a choice by its key. */
  key: string;
  /** The attribute it sets on <html>. */
  attribute: string;
  /** The group's title in the panel. */
  legend: string;
  choices: Choice[];
  /** The default, and what a stored value that is no longer offered falls back to. */
  fallback: string;
  sample: Sample;
  /** Whether <html> carries the default before any script runs. */
  withoutScripts: boolean;
}

const themes: Choice[] = [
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

// Ace is the only set on offer. The other sets (pixel, techno, wide, orbital, zen) are hidden,
// not removed: their blocks are still in fonts.css. To offer one again, list it here; the panel
// shows the group once there are two.
const fontSets: Choice[] = [{ value: "ace", label: "Ace", note: "Bruno Ace + Oxanium" }];

const layouts: Choice[] = [
  { value: "hud", label: "HUD", note: "Frames, captions and corner marks" },
  { value: "simple", label: "Simple", note: "Wide margins, one rule, flat cards" },
];

const widths: Choice[] = [
  { value: "narrow", label: "Narrow", note: "A reading column, about 960 px" },
  { value: "wide", label: "Wide", note: "Up to about 1376 px" },
  { value: "full", label: "Full", note: "The whole window" },
];

const backdrops: Choice[] = [
  { value: "grid", label: "Grid", note: "Grid lines and scan lines" },
  { value: "shimmer", label: "Shimmer", note: "Small squares that glow and fade" },
  { value: "model", label: "3D blocks", note: "The LL in solid blocks, in the hero" },
  { value: "wireframe", label: "3D wireframe", note: "The LL in outline, in the hero" },
  { value: "image", label: "Image", note: "A still isometric drawing, in the hero" },
  { value: "off", label: "Off", note: "A plain page" },
];

const ambients: Choice[] = [
  { value: "off", label: "Off", note: "Nothing moves behind the page" },
  { value: "drift", label: "Drift", note: "Trial: a field of faint dots, sliding" },
  { value: "sweep", label: "Sweep", note: "Trial: a band of light crossing the page" },
  { value: "blocks", label: "Blocks", note: "Trial: squares that fade in and out" },
  { value: "lines", label: "Lines", note: "Trial: thin lines that draw themselves" },
];

const pointers: Choice[] = [
  { value: "off", label: "Off", note: "The page does not follow the pointer" },
  { value: "spotlight", label: "Spotlight", note: "Trial: a soft glow under the pointer" },
  { value: "tilt", label: "Tilt", note: "Trial: cards lean, buttons pull" },
  { value: "parallax", label: "Parallax", note: "Trial: the hero picture shifts" },
  { value: "all", label: "All", note: "Trial: the three together" },
];

const corners: Choice[] = [
  { value: "cut", label: "Cut", note: "Two opposite corners cut off" },
  { value: "square", label: "Square", note: "Plain rectangles" },
];

interface SettingOptions {
  fallback: string;
  sample?: Sample;
  withoutScripts?: boolean;
}

/** One of the website's settings: stored as lipian-labs-<name>, set as data-<name>. */
function shared(name: string, legend: string, choices: Choice[], options: SettingOptions): Setting {
  const { fallback, sample = "plain", withoutScripts = true } = options;
  return {
    name,
    key: `lipian-labs-${name}`,
    attribute: `data-${name}`,
    legend,
    choices,
    fallback,
    sample,
    withoutScripts,
  };
}

/** The website's settings, in the panel's order. */
export const settings: Setting[] = [
  shared("theme", "Colour theme", themes, { fallback: "frost", sample: "swatch" }),
  shared("fonts", "Font set", fontSets, { fallback: "ace", sample: "font" }),
  shared("layout", "Layout", layouts, { fallback: "simple" }),
  shared("width", "Width", widths, { fallback: "wide" }),
  shared("backdrop", "Background", backdrops, { fallback: "image", withoutScripts: false }),
  shared("ambient", "Background motion", ambients, { fallback: "drift" }),
  shared("pointer", "Pointer", pointers, { fallback: "all", withoutScripts: false }),
  shared("corners", "Corners", corners, { fallback: "cut" }),
];

/** What another site keeps of one setting: the choices it offers, in this order, and its default. */
export interface Narrowing {
  values?: string[];
  fallback?: string;
}

export interface ShellSettingsOptions {
  /** By setting name: the choices to offer and the default. A setting not named keeps the website's. */
  choose?: Record<string, Narrowing>;
  /** Settings of the site's own, after the website's. */
  extra?: Setting[];
}

function narrow(setting: Setting, narrowing: Narrowing | undefined): Setting {
  if (!narrowing) {
    return setting;
  }
  const values = narrowing.values ?? setting.choices.map((choice) => choice.value);
  const choices = values.map((value) => {
    const choice = setting.choices.find((offered) => offered.value === value);
    if (!choice) {
      throw new Error(`The ${setting.name} setting has no choice "${value}".`);
    }
    return choice;
  });
  const fallback = narrowing.fallback ?? setting.fallback;
  if (!values.includes(fallback)) {
    throw new Error(`The ${setting.name} setting's default "${fallback}" is not among its choices.`);
  }
  return { ...setting, choices, fallback };
}

/** The website's settings as another site offers them: narrowed by `choose`, with `extra` added. */
export function shellSettings({ choose = {}, extra = [] }: ShellSettingsOptions = {}): Setting[] {
  const unknown = Object.keys(choose).filter((name) => !settings.some((setting) => setting.name === name));
  if (unknown.length > 0) {
    throw new Error(`There is no setting named ${unknown.join(", ")}.`);
  }
  return [...settings.map((setting) => narrow(setting, choose[setting.name])), ...extra];
}

/** The part of the table settings.js needs, as the JSON Base.astro puts in its meta tag. */
export function scriptTable(table: Setting[]): string {
  return JSON.stringify(
    table.map(({ name, key, attribute, choices, fallback }) => ({
      name,
      key,
      attribute,
      values: choices.map((choice) => choice.value),
      fallback,
    })),
  );
}

/** The attributes <html> carries before any script runs: the defaults of the settings that say so. */
export function defaultAttributes(table: Setting[]): Record<string, string> {
  return Object.fromEntries(
    table.filter((setting) => setting.withoutScripts).map((setting) => [setting.attribute, setting.fallback]),
  );
}
