// Runs the Background setting (data-backdrop on <html>). Grid and Off are CSS only. Shimmer, the
// two 3D models and the image each live in their own module, which is downloaded only when chosen.
// A backdrop module exports start(), which draws the backdrop and returns a function that removes it.

type Stop = () => void;
type Backdrop = { start: () => Stop | Promise<Stop> };

const BACKDROP_ATTR = "data-backdrop";
const OFF = "off";

const loaders: Record<string, () => Promise<Backdrop>> = {
  shimmer: () => import("./shimmer"),
  model: () => import("./model"),
  wireframe: () => import("./wireframe"),
  image: () => import("./scene"),
};

const root = document.documentElement;
let shown = "";
let stopShown: Stop | null = null;
let request = 0;

async function sync(): Promise<void> {
  const choice = root.getAttribute(BACKDROP_ATTR) ?? "";
  if (choice === shown) {
    return;
  }
  shown = choice;
  request += 1;
  const mine = request;
  stopShown?.();
  stopShown = null;
  const load = loaders[choice];
  if (!load) {
    return;
  }
  try {
    const backdrop = await load();
    const started = await backdrop.start();
    // The setting may have changed again while this one was loading.
    if (mine === request) {
      stopShown = started;
    } else {
      started();
    }
  } catch (cause) {
    // The page is complete without its backdrop (WebGL may be missing, or a file did not arrive):
    // report the failure, show the plain page and mark Off in the panel. The saved choice is left as it is.
    console.warn(`The "${choice}" background could not be shown.`, cause);
    if (mine === request) {
      shown = OFF;
      root.setAttribute(BACKDROP_ATTR, OFF);
      const off = document.querySelector<HTMLInputElement>(`input[name="backdrop"][value="${OFF}"]`);
      if (off) {
        off.checked = true;
      }
    }
  }
}

document.addEventListener("lipian:change", () => void sync());
void sync();

export {};
