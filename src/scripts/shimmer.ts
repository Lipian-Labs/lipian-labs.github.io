// The "Shimmer" background: a field of small squares in faint shades of the theme's ink, a few of
// which glow and fade at random. The field is drawn once, after which only the squares that are
// changing are redrawn, a few times a second. Under reduced motion the field stays and is still.
import { addLayer, fitToWindow, inkColour, stillQuery } from "./canvas";

const SQUARE_PX = 9;
const GAP_PX = 3;
const REST_MIN = 0.03;
const REST_SPAN = 0.08;
const GLOW_PEAK = 0.3;
const GLOW_MS = 1800;
const STEP_MS = 90;
const NEW_GLOWS_PER_SQUARE = 0.0012;

interface Field {
  columns: number;
  rows: number;
  square: number;
  pitch: number;
}

// A square's resting strength depends only on where it is, so a redraw never reshuffles the field.
function restAt(field: Field, index: number): number {
  const column = index % field.columns;
  const row = Math.floor(index / field.columns);
  const noise = Math.sin(column * 12.9898 + row * 78.233) * 43758.5453;
  return REST_MIN + REST_SPAN * (noise - Math.floor(noise));
}

// Rises and falls smoothly: 0 at both ends, 1 in the middle.
function swell(progress: number): number {
  const half = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
  return half * half * (3 - 2 * half);
}

export function start(): () => void {
  let field: Field | null = null;
  let glows = new Map<number, number>();
  let backlog = 0;
  let frame = 0;
  let lastStep = 0;

  const layer = addLayer(redraw);
  if (!layer) {
    return () => undefined;
  }
  const { canvas, pen } = layer;

  function paint(index: number, strength: number): void {
    if (!field) {
      return;
    }
    const x = (index % field.columns) * field.pitch;
    const y = Math.floor(index / field.columns) * field.pitch;
    pen.clearRect(x, y, field.square, field.square);
    pen.globalAlpha = strength;
    pen.fillRect(x, y, field.square, field.square);
  }

  function step(now: number): void {
    if (!field) {
      return;
    }
    const count = field.columns * field.rows;
    for (const [index, startedAt] of glows) {
      const progress = (now - startedAt) / GLOW_MS;
      const rest = restAt(field, index);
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

  function redraw(): void {
    window.cancelAnimationFrame(frame);
    frame = 0;
    const density = fitToWindow(canvas);
    const pitch = Math.max(2, Math.round((SQUARE_PX + GAP_PX) * density));
    field = {
      columns: Math.ceil(canvas.width / pitch),
      rows: Math.ceil(canvas.height / pitch),
      square: pitch - Math.max(1, Math.round(GAP_PX * density)),
      pitch,
    };
    glows = new Map();
    backlog = 0;
    pen.fillStyle = inkColour();
    for (let index = 0; index < field.columns * field.rows; index += 1) {
      paint(index, restAt(field, index));
    }
    if (!stillQuery.matches) {
      frame = window.requestAnimationFrame(loop);
    }
  }

  redraw();
  return () => {
    window.cancelAnimationFrame(frame);
    layer.remove();
  };
}
