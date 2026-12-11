// The "3D blocks" background: the pixel "LL" of the logo built from solid blocks with three.js
// (MIT). Each face is a flat shade between the theme's background and its ink, and every block
// has an outline in the ink. The model sways slowly and leans a little towards the pointer.
// Under reduced motion it is one still frame. This module, and three.js with it, is downloaded
// only when this background is chosen.
import {
  BoxGeometry,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";

import { LETTERS_HEIGHT, LETTERS_WIDTH, filledCells } from "./letters";

const BLOCK_DEPTH = 2;
const FIELD_OF_VIEW = 35;
const CAMERA_DISTANCE = 25;
const MAX_PIXEL_RATIO = 1.5;
const FRAME_MS = 33;
// When this many frames in a row each take longer than SLOW_FRAME_MS to draw (WebGL without a
// graphics card, for one), the model stops moving and stays as a still, so the page stays quick.
const SLOW_FRAME_MS = 24;
const SLOW_FRAMES_ALLOWED = 8;
// The model sways from side to side and never turns its back, so the letters stay readable.
const SWAY = 0.6;
const SWAY_PER_MS = 0.00045;
const STILL_TURN = -0.5;
const TILT = 0.3;
const POINTER_TURN = 0.45;
const POINTER_TILT = 0.2;
const EASE = 0.06;
const WIDE_PX = 800;
const RESIZE_WAIT_MS = 160;
// How much of the ink each kind of face takes: the rest is the background colour.
const SIDE_SHADE = 0.12;
const FRONT_SHADE = 0.26;
const TOP_SHADE = 0.44;
const EDGE_SHADE = 0.8;

function themeColour(name: string): Color {
  return new Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
}

export function start(): () => void {
  const canvas = document.createElement("canvas");
  canvas.className = "backdrop-box";
  canvas.setAttribute("aria-hidden", "true");
  // Throws when WebGL is not available: backdrop.ts then falls back to no background.
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
  document.body.prepend(canvas);

  const side = new MeshBasicMaterial();
  const front = new MeshBasicMaterial();
  const top = new MeshBasicMaterial();
  const edge = new LineBasicMaterial();
  // A box's faces come in the order +x, -x, +y, -y, +z, -z.
  const faces = [side, side, top, top, front, front];
  const box = new BoxGeometry(1, 1, BLOCK_DEPTH);
  const outline = new EdgesGeometry(box);

  const model = new Group();
  for (const [column, row] of filledCells()) {
    const block = new Mesh(box, faces);
    block.position.set(column + 0.5 - LETTERS_WIDTH / 2, LETTERS_HEIGHT / 2 - row - 0.5, 0);
    block.add(new LineSegments(outline, edge));
    model.add(block);
  }
  const scene = new Scene();
  scene.add(model);
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 100);

  const stillQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let lastFrame = 0;
  let slowFrames = 0;
  let isTooSlow = false;
  let resizeTimer = 0;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;

  function recolour(): void {
    const paper = themeColour("--bg");
    const ink = themeColour("--fg");
    side.color.copy(paper).lerp(ink, SIDE_SHADE);
    front.color.copy(paper).lerp(ink, FRONT_SHADE);
    top.color.copy(paper).lerp(ink, TOP_SHADE);
    edge.color.copy(paper).lerp(ink, EDGE_SHADE);
  }

  // The canvas is a square only as large as the model needs, which keeps the drawing cheap. On a
  // wide window it stands to the right of the hero's text; on a narrow one it is centred, low down.
  function resize(): void {
    const isWide = window.innerWidth >= WIDE_PX;
    const side = isWide
      ? Math.min(window.innerWidth * 0.5, window.innerHeight * 0.8)
      : Math.min(window.innerWidth * 0.95, window.innerHeight * 0.55);
    const left = isWide ? window.innerWidth * 0.95 - side : (window.innerWidth - side) / 2;
    const top = isWide ? (window.innerHeight - side) / 2 + window.innerHeight * 0.13 : window.innerHeight * 0.96 - side;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    canvas.style.width = `${side}px`;
    canvas.style.height = `${side}px`;
    renderer.setSize(side, side, false);
    camera.position.z = CAMERA_DISTANCE;
    camera.updateProjectionMatrix();
  }

  function render(turn: number, tilt: number): void {
    model.rotation.set(tilt, turn, 0);
    renderer.render(scene, camera);
  }

  // About thirty frames a second. requestAnimationFrame stops by itself while the tab is hidden.
  function loop(now: number): void {
    if (now - lastFrame >= FRAME_MS) {
      lastFrame = now;
      leanX += (pointerX - leanX) * EASE;
      leanY += (pointerY - leanY) * EASE;
      const before = performance.now();
      render(Math.sin(now * SWAY_PER_MS) * SWAY + leanX * POINTER_TURN, TILT + leanY * POINTER_TILT);
      slowFrames = performance.now() - before > SLOW_FRAME_MS ? slowFrames + 1 : 0;
      if (slowFrames >= SLOW_FRAMES_ALLOWED) {
        isTooSlow = true;
        render(STILL_TURN, TILT);
        frame = 0;
        return;
      }
    }
    frame = window.requestAnimationFrame(loop);
  }

  function redraw(): void {
    window.cancelAnimationFrame(frame);
    frame = 0;
    recolour();
    resize();
    if (stillQuery.matches || isTooSlow) {
      render(STILL_TURN, TILT);
    } else {
      frame = window.requestAnimationFrame(loop);
    }
  }

  function onResize(): void {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(redraw, RESIZE_WAIT_MS);
  }

  function onPointer(event: PointerEvent): void {
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = (event.clientY / window.innerHeight) * 2 - 1;
  }

  window.addEventListener("resize", onResize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("lipian:change", redraw);
  stillQuery.addEventListener("change", redraw);
  redraw();

  return () => {
    window.cancelAnimationFrame(frame);
    window.clearTimeout(resizeTimer);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("lipian:change", redraw);
    stillQuery.removeEventListener("change", redraw);
    for (const item of [box, outline, side, front, top, edge]) {
      item.dispose();
    }
    renderer.dispose();
    canvas.remove();
  };
}
