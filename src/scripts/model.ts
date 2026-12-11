// The "3D blocks" background: the pixel "LL" of the logo built from solid blocks with three.js
// (MIT), centred in the hero's stage. Each face is a flat shade between the theme's background
// and its ink, the tops take the theme's accent, and every block has an outline in the ink. The
// model sways slowly and leans a little towards the pointer. Under reduced motion it is one
// still frame. This module, and three.js with it, is downloaded only when this background is chosen.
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

import { findStage, stillQuery, themeColour, watch } from "./canvas";
import { LETTERS_HEIGHT, LETTERS_WIDTH, filledCells } from "./letters";

const BLOCK_DEPTH = 2;
const FIELD_OF_VIEW = 35;
// The room the model needs at its widest sway, in blocks: the camera backs off until it fits.
const ROOM_WIDTH = 13.5;
const ROOM_HEIGHT = 10;
const MAX_PIXEL_RATIO = 1.5;
const FRAME_MS = 33;
// When this many frames in a row each take longer than SLOW_FRAME_MS to draw (WebGL without a
// graphics card, for one), the model stops moving and stays as a still, so the page stays quick.
const SLOW_FRAME_MS = 24;
const SLOW_FRAMES_ALLOWED = 8;
// The model sways from side to side and never turns its back, so the letters stay readable.
const SWAY = 0.5;
const SWAY_PER_MS = 0.00045;
const STILL_TURN = -0.45;
const TILT = 0.28;
const POINTER_TURN = 0.3;
const POINTER_TILT = 0.15;
const EASE = 0.06;
// How much of the ink (or, for the tops, the accent) each kind of face takes: the rest is the
// background colour.
const SIDE_SHADE = 0.14;
const FRONT_SHADE = 0.3;
const TOP_SHADE = 0.85;
const EDGE_SHADE = 0.8;

export function start(): () => void {
  const stage = findStage();
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  // Throws when WebGL is not available: backdrop.ts then falls back to no background.
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
  stage.append(canvas);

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
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 200);

  let frame = 0;
  let lastFrame = 0;
  let slowFrames = 0;
  let isTooSlow = false;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;

  function recolour(): void {
    const paper = new Color(themeColour("--bg"));
    const ink = new Color(themeColour("--fg"));
    const accent = new Color(themeColour("--accent"));
    side.color.copy(paper).lerp(ink, SIDE_SHADE);
    front.color.copy(paper).lerp(ink, FRONT_SHADE);
    top.color.copy(paper).lerp(accent, TOP_SHADE);
    edge.color.copy(paper).lerp(ink, EDGE_SHADE);
  }

  // The canvas fills the stage, and the camera stands just far enough back for the whole model
  // to fit in it, whatever the stage's shape.
  function resize(): void {
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    const halfView = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = Math.max(ROOM_HEIGHT / 2 / halfView, ROOM_WIDTH / 2 / (halfView * camera.aspect));
    camera.updateProjectionMatrix();
  }

  function render(turn: number, tilt: number): void {
    model.rotation.set(tilt, turn, 0);
    renderer.render(scene, camera);
  }

  // About thirty frames a second, and none while the stage is scrolled out of view.
  // requestAnimationFrame stops by itself while the tab is hidden.
  function loop(now: number): void {
    if (watching.isVisible() && now - lastFrame >= FRAME_MS) {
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

  function onPointer(event: PointerEvent): void {
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = (event.clientY / window.innerHeight) * 2 - 1;
  }

  const watching = watch(stage, redraw);
  window.addEventListener("pointermove", onPointer, { passive: true });
  redraw();

  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onPointer);
    watching.stop();
    for (const item of [box, outline, side, front, top, edge]) {
      item.dispose();
    }
    renderer.dispose();
    canvas.remove();
  };
}
