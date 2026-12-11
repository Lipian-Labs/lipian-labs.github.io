// The "3D wireframe" background: the pixel "LL" of the logo, pushed out into a solid and drawn as
// a wireframe in the theme's ink, centred in the hero's stage. It sways slowly and leans a little towards the pointer. The
// projection is done by hand on a canvas: no 3D library. Under reduced motion it is a still.
import { addLayer, findStage, fit, stillQuery, themeColour } from "./canvas";
import { LETTERS_HEIGHT, LETTERS_WIDTH, cellIsFilled } from "./letters";

type Point = [number, number, number];

const HALF_DEPTH = 1;
const CAMERA = 26;
// The model sways from side to side and never turns its back, so the letters stay readable.
const SWAY = 0.5;
const SWAY_PER_MS = 0.00045;
const STILL_TURN = -0.45;
const TILT = -0.32;
const POINTER_TURN = 0.3;
const POINTER_TILT = 0.15;
const EASE = 0.06;
const FRAME_MS = 33;
const NEAR_STRENGTH = 0.62;
const FAR_STRENGTH = 0.16;
// The room the shape needs at its widest sway, in grid cells: the drawing is scaled to fit it.
const ROOM_WIDTH = 15;
const ROOM_HEIGHT = 10.5;

// The wireframe: the outline of the letters on the front and on the back, joined at every corner.
function buildEdges(): [Point, Point][] {
  const width = LETTERS_WIDTH;
  const height = LETTERS_HEIGHT;
  const outline: [number, number, number, number][] = [];
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      if (!cellIsFilled(column, row)) {
        continue;
      }
      if (!cellIsFilled(column, row - 1)) outline.push([column, row, column + 1, row]);
      if (!cellIsFilled(column, row + 1)) outline.push([column, row + 1, column + 1, row + 1]);
      if (!cellIsFilled(column - 1, row)) outline.push([column, row, column, row + 1]);
      if (!cellIsFilled(column + 1, row)) outline.push([column + 1, row, column + 1, row + 1]);
    }
  }
  // A grid point is a corner when both a level and an upright piece of outline touch it.
  const touches = new Map<string, { level: boolean; upright: boolean }>();
  for (const [x1, y1, x2, y2] of outline) {
    for (const key of [`${x1},${y1}`, `${x2},${y2}`]) {
      const seen = touches.get(key) ?? { level: false, upright: false };
      if (y1 === y2) seen.level = true;
      else seen.upright = true;
      touches.set(key, seen);
    }
  }
  // Centre the shape on the origin, with y pointing up.
  const place = (x: number, y: number, z: number): Point => [x - width / 2, height / 2 - y, z];
  const edges: [Point, Point][] = [];
  for (const [x1, y1, x2, y2] of outline) {
    edges.push([place(x1, y1, HALF_DEPTH), place(x2, y2, HALF_DEPTH)]);
    edges.push([place(x1, y1, -HALF_DEPTH), place(x2, y2, -HALF_DEPTH)]);
  }
  for (const [key, seen] of touches) {
    if (seen.level && seen.upright) {
      const [x, y] = key.split(",").map(Number);
      edges.push([place(x, y, HALF_DEPTH), place(x, y, -HALF_DEPTH)]);
    }
  }
  return edges;
}

export function start(): () => void {
  const edges = buildEdges();
  let frame = 0;
  let lastFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;
  let density = 1;

  const layer = addLayer(redraw, findStage());
  if (!layer) {
    throw new Error("This browser cannot draw on a canvas");
  }
  const { canvas, pen } = layer;

  function draw(turn: number, tilt: number): void {
    const { width, height } = canvas;
    const centreX = width / 2;
    const centreY = height / 2;
    const scale = Math.min(width / ROOM_WIDTH, height / ROOM_HEIGHT);
    const sinTurn = Math.sin(turn);
    const cosTurn = Math.cos(turn);
    const sinTilt = Math.sin(tilt);
    const cosTilt = Math.cos(tilt);

    // Turn about the upright axis, then tilt, then shrink with distance from the camera.
    const project = ([x, y, z]: Point): Point => {
      const turnedX = x * cosTurn + z * sinTurn;
      const turnedZ = z * cosTurn - x * sinTurn;
      const tiltedY = y * cosTilt - turnedZ * sinTilt;
      const depth = turnedZ * cosTilt + y * sinTilt;
      const size = (scale * CAMERA) / (CAMERA - depth);
      return [centreX + turnedX * size, centreY - tiltedY * size, depth];
    };

    pen.clearRect(0, 0, width, height);
    pen.lineWidth = 1.5 * density;
    pen.lineCap = "round";
    for (const [from, to] of edges) {
      const [x1, y1, depth1] = project(from);
      const [x2, y2, depth2] = project(to);
      // Nearer edges are stronger. The shape's depth runs from about -6 to 6.
      const nearness = Math.min(1, Math.max(0, ((depth1 + depth2) / 2 + 6) / 12));
      pen.globalAlpha = FAR_STRENGTH + (NEAR_STRENGTH - FAR_STRENGTH) * nearness;
      pen.beginPath();
      pen.moveTo(x1, y1);
      pen.lineTo(x2, y2);
      pen.stroke();
    }
  }

  // About thirty frames a second, and none while the stage is scrolled out of view.
  function loop(now: number): void {
    if (layer && layer.isVisible() && now - lastFrame >= FRAME_MS) {
      lastFrame = now;
      leanX += (pointerX - leanX) * EASE;
      leanY += (pointerY - leanY) * EASE;
      draw(Math.sin(now * SWAY_PER_MS) * SWAY + leanX * POINTER_TURN, TILT + leanY * POINTER_TILT);
    }
    frame = window.requestAnimationFrame(loop);
  }

  function onPointer(event: PointerEvent): void {
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = (event.clientY / window.innerHeight) * 2 - 1;
  }

  function redraw(): void {
    window.cancelAnimationFrame(frame);
    frame = 0;
    density = fit(canvas);
    pen.strokeStyle = themeColour("--fg");
    if (stillQuery.matches) {
      draw(STILL_TURN, TILT);
    } else {
      frame = window.requestAnimationFrame(loop);
    }
  }

  window.addEventListener("pointermove", onPointer, { passive: true });
  redraw();
  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onPointer);
    layer.stop();
  };
}
