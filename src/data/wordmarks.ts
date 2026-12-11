// The hero's wordmark in each font set that has a typeface for it. The Pixel set is not here:
// its wordmark is the hand-drawn lettering in src/components/glyphs.ts.
//
// The numbers are the display face's own measurements at a font size of 100, taken in a browser
// with canvas measureText: how far each word advances, where its ink starts and ends, and how
// tall a capital is. The ink ends closer to the box's edge after an S than after an N, so each
// word has its own measurement: a drawing sized as if both ended alike cuts the S off. The drawing is laid out from them, so its box is the right shape before the font
// file arrives, and a fallback font is fitted to the same width.
export interface Wordmark {
  /** The font set's value in src/data/settings.ts. */
  set: string;
  /** Height of a capital letter. */
  capHeight: number;
  /** Space between the left edge of a word's box and its ink. */
  inkStart: number;
  /** Advance width of each word. */
  lipian: number;
  labs: number;
  /** Space between each word's ink and the right edge of its box. */
  lipianEnd: number;
  labsEnd: number;
}

export const wordmarks: Wordmark[] = [
  { set: "techno", capHeight: 70, inkStart: 4, lipian: 340.1, labs: 252.7, lipianEnd: 5.7, labsEnd: 3.7 },
  { set: "wide", capHeight: 75, inkStart: 9, lipian: 454.3, labs: 395.2, lipianEnd: 8.3, labsEnd: 5.6 },
  { set: "orbital", capHeight: 72, inkStart: 5, lipian: 366.6, labs: 327.4, lipianEnd: 5.2, labsEnd: 4.7 },
  { set: "zen", capHeight: 72, inkStart: 6, lipian: 419.5, labs: 356.3, lipianEnd: 5.8, labsEnd: 2.3 },
  { set: "ace", capHeight: 70, inkStart: 8, lipian: 412.2, labs: 355.3, lipianEnd: 7.2, labsEnd: 3 },
];
