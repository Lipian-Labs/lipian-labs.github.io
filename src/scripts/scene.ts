// The "Image" background: an isometric drawing of a yard of blocks with the logo's "LL" standing
// in the middle, shown in the hero's stage. The drawing is src/assets/scene.svg, made by
// scripts/make-scene.mjs; the build gives its address the site's base path. It is fetched only when chosen and put into the page as inline SVG, so
// the stylesheet can colour its faces from the theme. The drawing is still, unless the Background
// motion setting is on: then some of its blocks slowly rise and settle.
import SCENE_URL from "../assets/scene.svg?url";
import { findStage, stillQuery } from "./canvas";

const OFF = "off";
// How many of the yard's blocks move, how far (in the drawing's own units) and how slowly.
const MOVING_SHARE = 0.3;
const RISE = 9;
const RISE_MIN_MS = 4200;
const RISE_SPAN_MS = 3800;

// Sets some of the blocks rising and settling, each at its own pace. The letters stay put.
function bringToLife(scene: Element): () => void {
  const moving: Animation[] = [];
  for (const block of scene.querySelectorAll<SVGGElement>("g:not(.k)")) {
    if (Math.random() < MOVING_SHARE) {
      const lasts = RISE_MIN_MS + Math.random() * RISE_SPAN_MS;
      moving.push(
        block.animate(
          [{ transform: "translateY(0)" }, { transform: `translateY(-${RISE}px)` }, { transform: "translateY(0)" }],
          { duration: lasts, delay: -Math.random() * lasts, iterations: Infinity, easing: "ease-in-out" },
        ),
      );
    }
  }
  return () => moving.forEach((animation) => animation.cancel());
}

export async function start(): Promise<() => void> {
  const stage = findStage();
  const response = await fetch(SCENE_URL);
  if (!response.ok) {
    throw new Error(`Fetching ${SCENE_URL} failed with status ${response.status}`);
  }
  const parsed = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
  const drawing = parsed.documentElement;
  if (drawing.nodeName !== "svg") {
    throw new Error(`${SCENE_URL} is not an SVG drawing`);
  }
  // The file carries its own colours for when it is opened alone; here the theme sets them.
  drawing.querySelector("style")?.remove();
  drawing.setAttribute("class", "scene");
  drawing.setAttribute("aria-hidden", "true");
  drawing.setAttribute("focusable", "false");
  const scene = document.importNode(drawing, true);
  stage.append(scene);

  let settle: (() => void) | null = null;
  const sync = () => {
    const isMoving = (document.documentElement.dataset.ambient ?? OFF) !== OFF && !stillQuery.matches;
    if (isMoving && !settle) {
      settle = bringToLife(scene);
    } else if (!isMoving && settle) {
      settle();
      settle = null;
    }
  };
  document.addEventListener("lipian:change", sync);
  stillQuery.addEventListener("change", sync);
  sync();

  return () => {
    document.removeEventListener("lipian:change", sync);
    stillQuery.removeEventListener("change", sync);
    settle?.();
    scene.remove();
  };
}
