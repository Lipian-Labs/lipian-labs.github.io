// The "Shimmer" background: a field of small squares in faint shades of the theme's ink, a few of
// which glow and fade at random. One canvas behind the page, drawn once, after which only the
// squares that are changing are redrawn, a few times a second. It follows the Background setting
// (data-backdrop on <html>), the theme, the window's size and reduced motion (the field stays, still).

const BACKDROP_ATTR = "data-backdrop";
const SHIMMER = "shimmer";
const SQUARE_PX = 9;
const GAP_PX = 3;
const REST_MIN = 0.03;
const REST_SPAN = 0.08;
const GLOW_PEAK = 0.3;
const GLOW_MS = 1800;
const STEP_MS = 90;
const NEW_GLOWS_PER_SQUARE = 0.0012;
const RESIZE_WAIT_MS = 160;

interface Field {
  columns: number;
  rows: number;
  square: number;
  pitch: number;
}

const root = document.documentElement;
const stillQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

let canvas: HTMLCanvasElement | null = null;
let pen: CanvasRenderingContext2D | null = null;
let field: Field | null = null;
let glows = new Map<number, number>();
let backlog = 0;
let frame = 0;
let lastStep = 0;
let resizeTimer = 0;

function isOn(): boolean {
  return root.getAttribute(BACKDROP_ATTR) === SHIMMER;
}

// A square's resting strength depends only on where it is, so a redraw never reshuffles the field.
function restAt(column: number, row: number): number {
  const noise = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453;
  return REST_MIN + REST_SPAN * (noise - Math.floor(noise));
}

function paint(index: number, strength: number): void {
  if (!pen || !field) {
    return;
  }
  const x = (index % field.columns) * field.pitch;
  const y = Math.floor(index / field.columns) * field.pitch;
  pen.clearRect(x, y, field.square, field.square);
  pen.globalAlpha = strength;
  pen.fillRect(x, y, field.square, field.square);
}

function drawField(): void {
  if (!canvas || !pen) {
    return;
  }
  const density = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * density);
  canvas.height = Math.round(window.innerHeight * density);
  const pitch = Math.max(2, Math.round((SQUARE_PX + GAP_PX) * density));
  const square = pitch - Math.max(1, Math.round(GAP_PX * density));
  field = {
    columns: Math.ceil(canvas.width / pitch),
    rows: Math.ceil(canvas.height / pitch),
    square,
    pitch,
  };
  glows = new Map();
  backlog = 0;
  pen.fillStyle = getComputedStyle(root).getPropertyValue("--fg").trim() || "transparent";
  for (let index = 0; index < field.columns * field.rows; index += 1) {
    paint(index, restAt(index % field.columns, Math.floor(index / field.columns)));
  }
}

// Rises and falls smoothly: 0 at both ends, 1 in the middle.
function swell(progress: number): number {
  const half = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
  return half * half * (3 - 2 * half);
}

function step(now: number): void {
  if (!field) {
    return;
  }
  const count = field.columns * field.rows;
  for (const [index, startedAt] of glows) {
    const progress = (now - startedAt) / GLOW_MS;
    const rest = restAt(index % field.columns, Math.floor(index / field.columns));
    if (progress >= 1) {
      paint(index, rest);
      glows.delete(index);
    } else {
      paint(index, rest + (GLOW_PEAK - rest) * swell(progress));
    }
  }
  backlog += count * NEW_GLOWS_PER_SQUARE;
  while (backlog >= 1) {
    backlog -= 1;
    const index = Math.floor(Math.random() * count);
    if (!glows.has(index)) {
      glows.set(index, now);
    }
  }
}

// requestAnimationFrame stops by itself while the tab is hidden; the time check keeps the work
// to about eleven small redraws a second.
function loop(now: number): void {
  if (now - lastStep >= STEP_MS) {
    lastStep = now;
    step(now);
  }
  frame = window.requestAnimationFrame(loop);
}

function setRunning(shouldRun: boolean): void {
  if (shouldRun && frame === 0) {
    frame = window.requestAnimationFrame(loop);
  } else if (!shouldRun && frame !== 0) {
    window.cancelAnimationFrame(frame);
    frame = 0;
  }
}

function sync(): void {
  if (!isOn()) {
    setRunning(false);
    canvas?.remove();
    canvas = null;
    pen = null;
    field = null;
    return;
  }
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "shimmer";
    canvas.setAttribute("aria-hidden", "true");
    pen = canvas.getContext("2d");
    document.body.prepend(canvas);
  }
  drawField();
  setRunning(!stillQuery.matches);
}

document.addEventListener("lipian:change", sync);
stillQuery.addEventListener("change", sync);
window.addEventListener("resize", () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(sync, RESIZE_WAIT_MS);
});
sync();
