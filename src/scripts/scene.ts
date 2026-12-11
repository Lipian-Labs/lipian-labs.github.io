// The "Image" background: a still isometric drawing of a yard of blocks with the logo's "LL"
// standing in the middle, shown in the hero's stage. The drawing is public/scene.svg, made by scripts/make-scene.mjs. It is
// fetched only when chosen and put into the page as inline SVG, so the stylesheet can colour its
// faces from the theme.

import { findStage } from "./canvas";

const SCENE_URL = "/scene.svg";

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
  return () => scene.remove();
}
