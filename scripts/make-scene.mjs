// Draws src/assets/scene.svg, the "Image" background: an isometric yard of blocks with the logo's
// pixel "LL" standing in the middle. Run it with `npm run scene`. The drawing is the same every
// time: block heights come from a fixed hash of each block's place, not from a random number.
import { writeFileSync } from "node:fs";

const WIDTH = 23; // blocks from the back corner towards the lower right
const DEPTH = 17; // blocks from the back corner towards the lower left
const HALF_TILE = 20; // half a block's width on the page
const LEVEL = 16; // one level of height on the page
const LETTER = ["#....", "#....", "#....", "#....", "#....", "#....", "#####"];
const LETTER_STEP = 6;
const LETTERS = 2;
const LETTER_HEIGHT = 4;
const LETTERS_AT = { x: 6, y: 5 };
const CLEARING = 1; // empty ground kept around the letters
const BLOCK_SHARE = 0.34; // how much of the yard has a block on it
const TALL_SHARE = 0.3; // how many of those are two levels high
const MARGIN = 4;

// A number from 0 to 1 that depends only on the place and the salt.
function hash(x, y, salt) {
  const noise = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
  return noise - Math.floor(noise);
}

function letterAt(x, y) {
  const column = x - LETTERS_AT.x;
  const row = y - LETTERS_AT.y;
  const isInside = column >= 0 && column < LETTER_STEP * LETTERS - 1 && row >= 0 && row < LETTER.length;
  return isInside && LETTER[row][column % LETTER_STEP] === "#";
}

function nearLetters(x, y) {
  const column = x - LETTERS_AT.x;
  const row = y - LETTERS_AT.y;
  return (
    column >= -CLEARING &&
    column < LETTER_STEP * LETTERS - 1 + CLEARING &&
    row >= -CLEARING &&
    row < LETTER.length + CLEARING
  );
}

// How many levels high the block at this place is: 0 is bare ground.
function heightAt(x, y) {
  if (letterAt(x, y)) {
    return LETTER_HEIGHT;
  }
  if (nearLetters(x, y) || hash(x, y, 1) > BLOCK_SHARE) {
    return 0;
  }
  return hash(x, y, 2) < TALL_SHARE ? 2 : 1;
}

// Where a point of the yard lands on the page.
function onPage(x, y, level) {
  return [(x - y) * HALF_TILE, ((x + y) * HALF_TILE) / 2 - level * LEVEL];
}

function face(className, points) {
  const [first, ...rest] = points;
  const lines = rest.map(([px, py]) => `L${px} ${py}`).join("");
  return `<path class="${className}" d="M${first[0]} ${first[1]}${lines}Z"/>`;
}

function block(x, y, height, isLetter) {
  const top = [onPage(x, y, height), onPage(x + 1, y, height), onPage(x + 1, y + 1, height), onPage(x, y + 1, height)];
  const left = [onPage(x, y + 1, height), onPage(x + 1, y + 1, height), onPage(x + 1, y + 1, 0), onPage(x, y + 1, 0)];
  const right = [onPage(x + 1, y, height), onPage(x + 1, y + 1, height), onPage(x + 1, y + 1, 0), onPage(x + 1, y, 0)];
  // One group per block, so the page can move a block as a whole.
  return `<g${isLetter ? ' class="k"' : ""}>${face("l", left)}${face("r", right)}${face(isLetter ? "b" : "t", top)}</g>`;
}

// Blocks further back are drawn first, so nearer ones cover them.
const places = [];
for (let y = 0; y < DEPTH; y += 1) {
  for (let x = 0; x < WIDTH; x += 1) {
    const height = heightAt(x, y);
    if (height > 0) {
      places.push({ x, y, height });
    }
  }
}
places.sort((a, b) => a.x + a.y - (b.x + b.y));
const blocks = places.map(({ x, y, height }) => block(x, y, height, letterAt(x, y))).join("\n");

const minX = -DEPTH * HALF_TILE - MARGIN;
const minY = -LETTER_HEIGHT * LEVEL - MARGIN;
const viewWidth = (WIDTH + DEPTH) * HALF_TILE + 2 * MARGIN;
const viewHeight = ((WIDTH + DEPTH) * HALF_TILE) / 2 + LETTER_HEIGHT * LEVEL + 2 * MARGIN;

// These colours show when the file is opened alone. On the site the stylesheet replaces them.
const style =
  "path{stroke:#6b8a26;stroke-width:1;stroke-linejoin:round;vector-effect:non-scaling-stroke}" +
  ".t{fill:#3b4a1c}.l{fill:#2a3318}.r{fill:#1f2416}.b{fill:#b8f135}";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${viewWidth} ${viewHeight}" preserveAspectRatio="xMidYMid meet">
<title>An isometric yard of blocks with the letters LL standing in the middle</title>
<style>${style}</style>
<rect x="${minX}" y="${minY}" width="${viewWidth}" height="${viewHeight}" fill="#141414" class="ground"/>
${blocks}
</svg>
`;

writeFileSync(new URL("../src/assets/scene.svg", import.meta.url), svg);
console.log(`scene.svg: ${places.length} blocks, ${svg.length} bytes`);
