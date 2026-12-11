// The Lipian Labs pixel lettering: each glyph is 5 cells wide and 7 tall.
// The shapes are the ones in brand/make.py.
export const GLYPH_HEIGHT = 7;
const LETTER_GAP = 1;

const GLYPHS: Record<string, string[]> = {
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#.#.#", "#..##", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
};

export interface Lettering {
  /** One SVG path with a unit square for every filled cell. */
  path: string;
  /** Width in cells. */
  width: number;
}

export function letter(text: string): Lettering {
  const squares: string[] = [];
  let x = 0;
  for (const char of text) {
    const glyph = GLYPHS[char];
    if (!glyph) {
      throw new Error(`No pixel glyph for "${char}" in "${text}"`);
    }
    glyph.forEach((row, y) => {
      [...row].forEach((cell, column) => {
        if (cell === "#") {
          squares.push(`M${x + column} ${y}h1v1h-1z`);
        }
      });
    });
    x += glyph[0].length + LETTER_GAP;
  }
  return { path: squares.join(""), width: x - LETTER_GAP };
}
