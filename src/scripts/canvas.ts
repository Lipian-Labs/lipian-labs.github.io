// What the drawn backgrounds share: finding the stage, a canvas sized in device pixels, the theme's
// colours, and a redraw when the size, the theme or the reduced-motion setting changes.

const RESIZE_WAIT_MS = 160;

export const stillQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

export interface Watch {
  /** False while the element is scrolled out of view, so a loop can skip its drawing. */
  isVisible: () => boolean;
  stop: () => void;
}

export interface Layer extends Watch {
  canvas: HTMLCanvasElement;
  pen: CanvasRenderingContext2D;
}

/** The empty box in the hero that the 3D models and the image are drawn in. */
export function findStage(): HTMLElement {
  const stage = document.querySelector<HTMLElement>("[data-stage]");
  if (!stage) {
    throw new Error("This page has no stage to draw the background in");
  }
  return stage;
}

/** One of the theme's colours (--bg, --fg or --accent), as it is now. */
export function themeColour(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "transparent";
}

/** Sets the canvas to one pixel per device pixel of its box and returns the pixel density. */
export function fit(canvas: HTMLCanvasElement): number {
  const density = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * density);
  canvas.height = Math.round(canvas.clientHeight * density);
  return density;
}

/** Calls `redraw` whenever what the element shows may have gone stale, and tracks whether it is in view. */
export function watch(element: HTMLElement, redraw: () => void): Watch {
  let timer = 0;
  let isFirstSize = true;
  let isInView = true;
  const sizes = new ResizeObserver(() => {
    // The observer reports once when it starts: that size has just been drawn.
    if (isFirstSize) {
      isFirstSize = false;
      return;
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(redraw, RESIZE_WAIT_MS);
  });
  const views = new IntersectionObserver((entries) => {
    isInView = entries[entries.length - 1].isIntersecting;
  });
  sizes.observe(element);
  views.observe(element);
  document.addEventListener("lipian:change", redraw);
  stillQuery.addEventListener("change", redraw);

  return {
    isVisible: () => isInView,
    stop: () => {
      window.clearTimeout(timer);
      sizes.disconnect();
      views.disconnect();
      document.removeEventListener("lipian:change", redraw);
      stillQuery.removeEventListener("change", redraw);
    },
  };
}

/** Adds a 2D canvas: inside `host` when given, otherwise fixed behind the whole page. */
export function addLayer(redraw: () => void, host?: HTMLElement): Layer | null {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen) {
    return null;
  }
  canvas.setAttribute("aria-hidden", "true");
  if (host) {
    host.append(canvas);
  } else {
    canvas.className = "backdrop";
    document.body.prepend(canvas);
  }
  const watching = watch(canvas, redraw);
  return {
    canvas,
    pen,
    isVisible: watching.isVisible,
    stop: () => {
      watching.stop();
      canvas.remove();
    },
  };
}
