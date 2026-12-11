// All of the page's animation, built on Motion (motion.dev). The page works without this module:
// it only adds movement, and it does nothing while the visitor asks for reduced motion, also when
// they change that setting with the page open.
import { hover, inView, press, stagger } from "motion";
import { animate } from "motion/mini";

declare global {
  interface Window {
    lipianMotionReady?: boolean;
    lipianClosePanel?: (panel: HTMLElement, done: () => void) => void;
  }
}

type Bezier = [number, number, number, number];

const EASE_OUT: Bezier = [0.22, 1, 0.36, 1];
const RISE = ["translateY(1.25rem)", "translateY(0)"];
const SHIFT_CLASS = "shifting";
const SHIFT_MS = 400;
const TILT_CHOICES = ["tilt", "all"];

const root = document.documentElement;
const stillQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const MOTION_CLASS = "motion";

function show(element: HTMLElement): void {
  element.style.opacity = "1";
}

function playEntrance(): void {
  const wordmark = document.querySelector<HTMLElement>("[data-wordmark]");
  if (wordmark) {
    // The wordmark is drawn in from the left.
    animate(
      wordmark,
      { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
      { duration: 0.8, ease: EASE_OUT },
    );
  }
  const heroItems = [...document.querySelectorAll<HTMLElement>("[data-reveal='hero']")];
  heroItems.forEach(show);
  animate(
    heroItems,
    { opacity: [0, 1], transform: RISE },
    { duration: 0.6, delay: stagger(0.09, { startDelay: 0.3 }), ease: EASE_OUT },
  );
}

function revealOnScroll(): void {
  const items = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-reveal='hero'])");
  items.forEach((item, index) => {
    inView(
      item,
      () => {
        show(item);
        if (stillQuery.matches) {
          return;
        }
        animate(
          item,
          { opacity: [0, 1], transform: RISE },
          { duration: 0.55, delay: (index % 2) * 0.08, ease: EASE_OUT },
        );
      },
      { amount: 0.2 },
    );
  });
}

function addFeedback(): void {
  hover("[data-lift]", (card) => {
    // With the Pointer setting on Tilt or All the card leans instead (pointer.ts).
    if (stillQuery.matches || TILT_CHOICES.includes(root.dataset.pointer ?? "")) {
      return;
    }
    animate(card, { transform: "translateY(-0.4rem)" }, { duration: 0.2, ease: EASE_OUT });
    return () => {
      animate(card, { transform: "translateY(0)" }, { duration: 0.25, ease: EASE_OUT });
    };
  });
  press(".button, .choice", (control) => {
    if (stillQuery.matches) {
      return;
    }
    animate(control, { scale: 0.95 }, { duration: 0.1 });
    return () => {
      animate(control, { scale: 1 }, { duration: 0.2, ease: EASE_OUT });
    };
  });
}

function animatePanel(): void {
  document.addEventListener("lipian:panel", () => {
    const panel = document.querySelector<HTMLElement>("[data-settings-panel]");
    if (!panel || stillQuery.matches) {
      return;
    }
    animate(
      panel,
      { opacity: [0, 1], transform: ["translateY(-0.75rem)", "translateY(0)"] },
      { duration: 0.25, ease: EASE_OUT },
    );
    animate(
      panel.querySelectorAll("[data-panel-item]"),
      { opacity: [0, 1], transform: ["translateX(0.75rem)", "translateX(0)"] },
      { duration: 0.3, delay: stagger(0.025), ease: EASE_OUT },
    );
  });
  window.lipianClosePanel = (panel, done) => {
    if (stillQuery.matches) {
      done();
      return;
    }
    animate(
      panel,
      { opacity: [1, 0], transform: ["translateY(0)", "translateY(-0.75rem)"] },
      { duration: 0.18, ease: "easeIn" },
    ).then(done);
  };
}

function sweep(): void {
  const line = document.createElement("div");
  line.className = "sweep";
  line.setAttribute("aria-hidden", "true");
  document.body.append(line);
  animate(
    line,
    { transform: ["translateY(-100%)", "translateY(100vh)"] },
    { duration: 0.55, ease: "easeIn" },
  ).then(() => line.remove());
}

function animateChanges(): void {
  let timer = 0;
  document.addEventListener("lipian:change", (event) => {
    if (stillQuery.matches) {
      return;
    }
    const { kind } = (event as CustomEvent<{ kind: string }>).detail;
    if (kind === "theme") {
      root.classList.add(SHIFT_CLASS);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => root.classList.remove(SHIFT_CLASS), SHIFT_MS);
      sweep();
      return;
    }
    const main = document.querySelector("main");
    if (main) {
      animate(
        main,
        { opacity: [0, 1], filter: ["blur(6px)", "blur(0px)"] },
        { duration: 0.35, ease: EASE_OUT },
      );
    }
  });
}

let isStarted = false;

function start(withEntrance: boolean): void {
  isStarted = true;
  window.lipianMotionReady = true;
  if (withEntrance) {
    playEntrance();
  }
  revealOnScroll();
  addFeedback();
  animatePanel();
  animateChanges();
}

stillQuery.addEventListener("change", () => {
  if (stillQuery.matches) {
    // Whatever was waiting to animate in is shown at once. Animations already playing are under
    // a second long and run out; no new one starts.
    root.classList.remove(MOTION_CLASS);
  } else if (!isStarted) {
    start(false);
  }
});

if (!stillQuery.matches) {
  start(true);
}
