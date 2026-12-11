// The drawn "Background motion" choices, each on one canvas fixed behind the whole page and kept
// faint, so the page still reads as clean:
// - Blocks: squares on a coarse grid that fade in and out, a few at a time.
// - Lines: thin right-angled lines that draw themselves along the grid, rest and fade.
// Under reduced motion each is a still. Drift and Sweep need no script (src/styles/ambient.css).
import { addLayer, fit, stillQuery, themeColour } from "./canvas";

import type { Layer } from "./canvas";

const CELL_PX = 56;
const STEP_MS = 80;
const FRAME_MS = 33;

// Blocks
const BLOCK_INSET_PX = 6;
const BLOCK_SHARE = 0.035;
const BLOCK_PEAK = 0.2;
const BLOCK_FILL = 0.3;
const BLOCK_MIN_MS = 3000;
const BLOCK_SPAN_MS = 3500;
const STILL_STRENGTH = 0.5;

// Lines
const LINE_PEAK = 0.26;
const PX_PER_LINE = 380_000;
const MIN_LINES = 3;
const MAX_LINES = 8;
const DRAW_MS = 2600;
const REST_MS = 2200;
const FADE_MS = 1600;
const NODE_PX = 5;

type Draw = (now: number) => void;

// Rises and falls smoothly: 0 at both ends, 1 in the middle.
function swell(progress: number): number {
  const half = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
  return half * half * (3 - 2 * half);
}

// Sizes the canvas, then runs `draw` at most every `everyMs`, or once when motion is reduced.
function run(setUp: (layer: Layer, density: number) => Draw, everyMs: number): () => void {
  let frame = 0;
  let last = 0;
  let draw: Draw = () => undefined;

  const layer = addLayer(redraw);
  if (!layer) {
    throw new Error("This browser cannot draw on a canvas");
  }
  const canvas = layer;

  // requestAnimationFrame stops by itself while the tab is hidden.
  function loop(now: number): void {
    if (now - last >= everyMs) {
      last = now;
      draw(now);
    }
    frame = window.requestAnimationFrame(loop);
  }

  function redraw(): void {
    window.cancelAnimationFrame(frame);
    frame = 0;
    const density = fit(canvas.canvas);
    canvas.pen.strokeStyle = themeColour("--fg");
    canvas.pen.fillStyle = themeColour("--fg");
    draw = setUp(canvas, density);
    if (stillQuery.matches) {
      draw(-1);
    } else {
      frame = window.requestAnimationFrame(loop);
    }
  }

  redraw();
  return () => {
    window.cancelAnimationFrame(frame);
    canvas.stop();
  };
}

function blocks({ canvas, pen }: Layer, density: number): Draw {
  const cell = Math.round(CELL_PX * density);
  const inset = Math.round(BLOCK_INSET_PX * density);
  const columns = Math.ceil(canvas.width / cell);
  const rows = Math.ceil(canvas.height / cell);
  const wanted = Math.max(4, Math.round(columns * rows * BLOCK_SHARE));
  const lit = new Map<number, { from: number; lasts: number }>();
  pen.lineWidth = density;

  function paint(index: number, strength: number): void {
    const x = (index % columns) * cell;
    const y = Math.floor(index / columns) * cell;
    pen.clearRect(x, y, cell, cell);
    if (strength <= 0) {
      return;
    }
    const side = cell - 2 * inset;
    pen.globalAlpha = strength * BLOCK_FILL;
    pen.fillRect(x + inset, y + inset, side, side);
    pen.globalAlpha = strength;
    pen.strokeRect(x + inset + 0.5, y + inset + 0.5, side - 1, side - 1);
  }

  return (now) => {
    // A still: the same scatter of blocks every time, at half strength.
    if (now < 0) {
      for (let index = 0; index < columns * rows; index += 1) {
        const noise = Math.sin(index * 12.9898) * 43758.5453;
        if (noise - Math.floor(noise) < BLOCK_SHARE) {
          paint(index, BLOCK_PEAK * STILL_STRENGTH);
        }
      }
      return;
    }
    for (const [index, { from, lasts }] of lit) {
      const progress = (now - from) / lasts;
      paint(index, progress >= 1 ? 0 : BLOCK_PEAK * swell(progress));
      if (progress >= 1) {
        lit.delete(index);
      }
    }
    if (lit.size < wanted) {
      const index = Math.floor(Math.random() * columns * rows);
      if (!lit.has(index)) {
        lit.set(index, { from: now, lasts: BLOCK_MIN_MS + Math.random() * BLOCK_SPAN_MS });
      }
    }
  };
}

interface Trace {
  points: [number, number][];
  length: number;
  from: number;
}

function lines({ canvas, pen }: Layer, density: number): Draw {
  const cell = Math.round(CELL_PX * density);
  const columns = Math.ceil(canvas.width / cell);
  const rows = Math.ceil(canvas.height / cell);
  const wanted = Math.min(MAX_LINES, Math.max(MIN_LINES, Math.round((canvas.width * canvas.height) / (PX_PER_LINE * density * density))));
  const node = NODE_PX * density;
  let traces: Trace[] = [];
  pen.lineWidth = density;
  pen.lineJoin = "miter";

  // A path along the grid: four to seven legs, turning a right angle between each.
  function makeTrace(from: number): Trace {
    let column = Math.floor(Math.random() * columns);
    let row = Math.floor(Math.random() * rows);
    let isLevel = Math.random() < 0.5;
    const points: [number, number][] = [[column * cell, row * cell]];
    let length = 0;
    const legs = 4 + Math.floor(Math.random() * 4);
    for (let leg = 0; leg < legs; leg += 1) {
      const reach = (2 + Math.floor(Math.random() * 5)) * (Math.random() < 0.5 ? -1 : 1);
      if (isLevel) column += reach;
      else row += reach;
      points.push([column * cell, row * cell]);
      length += Math.abs(reach) * cell;
      isLevel = !isLevel;
    }
    return { points, length, from };
  }

  // Draws the first `share` of the path and a small square at its head.
  function paint({ points, length }: Trace, share: number, strength: number): void {
    let left = length * share;
    let [headX, headY] = points[0];
    pen.globalAlpha = strength;
    pen.beginPath();
    pen.moveTo(headX + 0.5, headY + 0.5);
    for (let index = 1; index < points.length && left > 0; index += 1) {
      const [x, y] = points[index];
      const leg = Math.abs(x - headX) + Math.abs(y - headY);
      const part = Math.min(1, left / leg);
      headX += (x - headX) * part;
      headY += (y - headY) * part;
      pen.lineTo(headX + 0.5, headY + 0.5);
      left -= leg;
    }
    pen.stroke();
    pen.fillRect(headX - node / 2, headY - node / 2, node, node);
    pen.fillRect(points[0][0] - node / 2, points[0][1] - node / 2, node, node);
  }

  return (now) => {
    pen.clearRect(0, 0, canvas.width, canvas.height);
    // A still: a few finished paths at half strength.
    if (now < 0) {
      for (let count = 0; count < wanted; count += 1) {
        paint(makeTrace(0), 1, LINE_PEAK * STILL_STRENGTH);
      }
      return;
    }
    traces = traces.filter((trace) => now - trace.from < DRAW_MS + REST_MS + FADE_MS);
    if (traces.length < wanted && Math.random() < 0.04) {
      traces.push(makeTrace(now));
    }
    for (const trace of traces) {
      const age = now - trace.from;
      const fade = Math.max(0, (age - DRAW_MS - REST_MS) / FADE_MS);
      paint(trace, Math.min(1, age / DRAW_MS), LINE_PEAK * (1 - fade));
    }
  };
}

export function start(choice: string): () => void {
  return choice === "lines" ? run(lines, FRAME_MS) : run(blocks, STEP_MS);
}
