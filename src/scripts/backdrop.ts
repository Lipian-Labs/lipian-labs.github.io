// Runs the settings whose choices need a script: Background (data-backdrop), Background motion
// (data-ambient) and Pointer (data-pointer), each an attribute on <html>. A choice that is CSS
// only has no entry here. Every other choice lives in its own module, which is downloaded only
// when chosen. A module exports start(choice), which begins the effect and returns a function
// that removes it.

type Stop = () => void;
type Effect = { start: (choice: string) => Stop | Promise<Stop> };
type Loaders = Record<string, () => Promise<Effect>>;

const OFF = "off";
const root = document.documentElement;

/** Keeps one setting's effect in step with its attribute. */
function follow(name: string, loaders: Loaders): void {
  const attribute = `data-${name}`;
  let shown = "";
  let stopShown: Stop | null = null;
  let request = 0;

  async function sync(): Promise<void> {
    const choice = root.getAttribute(attribute) ?? "";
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
      const effect = await load();
      const started = await effect.start(choice);
      // The setting may have changed again while this one was loading.
      if (mine === request) {
        stopShown = started;
      } else {
        started();
      }
    } catch (cause) {
      // The page is complete without the effect (WebGL may be missing, or a file did not arrive):
      // report the failure, turn the setting off for this visit, mark Off in the panel and tell
      // whoever follows the setting (the image moves with Background motion). The saved choice is
      // left as it is.
      console.warn(`The "${choice}" ${name} could not be shown.`, cause);
      if (mine === request) {
        shown = OFF;
        root.setAttribute(attribute, OFF);
        const off = document.querySelector<HTMLInputElement>(`input[name="${name}"][value="${OFF}"]`);
        if (off) {
          off.checked = true;
        }
        document.dispatchEvent(new CustomEvent("lipian:change", { detail: { kind: name } }));
      }
    }
  }

  document.addEventListener("lipian:change", () => void sync());
  void sync();
}

const ambient = () => import("./ambient");
const pointer = () => import("./pointer");

follow("backdrop", {
  shimmer: () => import("./shimmer"),
  model: () => import("./model"),
  wireframe: () => import("./wireframe"),
  image: () => import("./scene"),
});
// Drift and Sweep are CSS only (src/styles/ambient.css).
follow("ambient", { blocks: ambient, lines: ambient });
follow("pointer", { spotlight: pointer, tilt: pointer, parallax: pointer, all: pointer });

export {};
