// What the canvas backdrops share: one fixed canvas behind the page, sized in device pixels,
// and a redraw when the window's size, the theme or the reduced-motion setting changes.

const RESIZE_WAIT_MS = 160;

export const stillQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

export interface Layer {
  canvas: HTMLCanvasElement;
  pen: CanvasRenderingContext2D;
  /** Removes the canvas and its listeners. */
  remove: () => void;
}

/** The theme's ink colour, as the canvas should draw it now. */
export function inkColour(): string {
  return getComputedStyle(document.documentElement).getPropertyValue("--fg").trim() || "transparent";
}

/** Sets the canvas to one pixel per device pixel and returns the pixel density. */
export function fitToWindow(canvas: HTMLCanvasElement): number {
  const density = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * density);
  canvas.height = Math.round(window.innerHeight * density);
  return density;
}

/** Adds the canvas and calls `redraw` whenever what it shows may have gone stale. */
export function addLayer(redraw: () => void): Layer | null {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen) {
    return null;
  }
  canvas.className = "backdrop";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);

  let timer = 0;
  const onResize = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(redraw, RESIZE_WAIT_MS);
  };
  window.addEventListener("resize", onResize);
  document.addEventListener("lipian:change", redraw);
  stillQuery.addEventListener("change", redraw);

  return {
    canvas,
    pen,
    remove: () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("lipian:change", redraw);
      stillQuery.removeEventListener("change", redraw);
      canvas.remove();
    },
  };
}
