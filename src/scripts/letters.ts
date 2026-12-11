// The logo's "LL" as grid cells, for the 3D backgrounds: two "L" glyphs on the 5 by 7 grid of
// src/components/glyphs.ts, one column apart.

const LETTER = ["#....", "#....", "#....", "#....", "#....", "#....", "#####"];
const LETTER_STEP = 6;
const LETTERS = 2;

export const LETTERS_WIDTH = LETTER_STEP * LETTERS - 1;
export const LETTERS_HEIGHT = LETTER.length;

export function cellIsFilled(column: number, row: number): boolean {
  if (row < 0 || row >= LETTERS_HEIGHT || column < 0 || column >= LETTERS_WIDTH) {
    return false;
  }
  return LETTER[row][column % LETTER_STEP] === "#";
}

/** Every filled cell, as [column, row] with row 0 at the top. */
export function filledCells(): [number, number][] {
  const cells: [number, number][] = [];
  for (let row = 0; row < LETTERS_HEIGHT; row += 1) {
    for (let column = 0; column < LETTERS_WIDTH; column += 1) {
      if (cellIsFilled(column, row)) {
        cells.push([column, row]);
      }
    }
  }
  return cells;
}
