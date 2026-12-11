// The "Pointer" setting: things on the page that answer the pointer.
// - Spotlight: a soft glow behind the content that follows the pointer.
// - Tilt: project cards lean towards the pointer and their outline lights up near it, and
//   buttons are pulled a little towards it.
// - Parallax: the hero's stage (the image or a 3D model) shifts slightly against the pointer.
// - All: the three together.
// Nothing here runs on a touch device or under reduced motion, and nothing takes clicks, focus
// or text selection away: the glow ignores the pointer, and the rest only moves what is there.
import { stillQuery } from "./canvas";

type Stop = () => void;

const MAX_TILT_DEG = 4;
const TILT_DEPTH_PX = 900;
const BUTTON_PULL = 0.2;
const STAGE_SHIFT_X_PX = 14;
const STAGE_SHIFT_Y_PX = 10;

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

// Calls `apply` with the latest pointer position, at most once a frame, and only while it moves.
function trackPointer(apply: (x: number, y: number) => void): Stop {
  let frame = 0;
  let x = 0;
  let y = 0;
  function onMove(event: PointerEvent): void {
    x = event.clientX;
    y = event.clientY;
    if (!frame) {
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        apply(x, y);
      });
    }
  }
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onMove);
  };
}

function spotlight(): Stop {
  const glow = document.createElement("div");
  glow.className = "glow";
  glow.setAttribute("aria-hidden", "true");
  document.body.prepend(glow);
  const stopTracking = trackPointer((x, y) => {
    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    glow.classList.add("glow--on");
  });
  return () => {
    stopTracking();
    glow.remove();
  };
}

// Adds pointer listeners to every element that matches, and returns a function that removes
// them and whatever `reset` clears.
function onEach(selector: string, move: (element: HTMLElement, event: PointerEvent) => void, reset: (element: HTMLElement) => void): Stop {
  const stops: Stop[] = [];
  for (const element of document.querySelectorAll<HTMLElement>(selector)) {
    const onMove = (event: PointerEvent) => move(element, event);
    const onLeave = () => reset(element);
    element.addEventListener("pointermove", onMove, { passive: true });
    element.addEventListener("pointerleave", onLeave);
    stops.push(() => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      reset(element);
    });
  }
  return () => stops.forEach((stop) => stop());
}

function tilt(): Stop {
  const stopCards = onEach(
    "[data-lift]",
    (card, event) => {
      const box = card.getBoundingClientRect();
      const across = (event.clientX - box.left) / box.width;
      const down = (event.clientY - box.top) / box.height;
      const turn = (across - 0.5) * 2 * MAX_TILT_DEG;
      const lean = (0.5 - down) * 2 * MAX_TILT_DEG;
      card.style.transform = `perspective(${TILT_DEPTH_PX}px) rotateX(${lean.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg)`;
      // Where the outline lights up (ambient.css).
      card.style.setProperty("--px", `${(across * 100).toFixed(1)}%`);
      card.style.setProperty("--py", `${(down * 100).toFixed(1)}%`);
    },
    (card) => {
      card.style.transform = "";
    },
  );
  const stopButtons = onEach(
    ".button",
    (button, event) => {
      const box = button.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) * BUTTON_PULL;
      const y = (event.clientY - box.top - box.height / 2) * BUTTON_PULL;
      button.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    },
    (button) => {
      button.style.translate = "";
    },
  );
  return () => {
    stopCards();
    stopButtons();
  };
}

function parallax(): Stop {
  const stage = document.querySelector<HTMLElement>("[data-stage]");
  if (!stage) {
    return () => undefined;
  }
  const stopTracking = trackPointer((x, y) => {
    const across = (x / window.innerWidth) * 2 - 1;
    const down = (y / window.innerHeight) * 2 - 1;
    stage.style.translate = `${(-across * STAGE_SHIFT_X_PX).toFixed(1)}px ${(-down * STAGE_SHIFT_Y_PX).toFixed(1)}px`;
  });
  return () => {
    stopTracking();
    stage.style.translate = "";
  };
}

const parts: Record<string, (() => Stop)[]> = {
  spotlight: [spotlight],
  tilt: [tilt],
  parallax: [parallax],
  all: [spotlight, tilt, parallax],
};

export function start(choice: string): Stop {
  let stops: Stop[] = [];
  const stopAll = () => {
    stops.forEach((stop) => stop());
    stops = [];
  };
  // Starts or stops with the visitor's motion setting and with the kind of pointer in use (a
  // tablet may gain or lose a mouse), also when either changes while the page is open.
  const sync = () => {
    stopAll();
    if (finePointer.matches && !stillQuery.matches) {
      stops = (parts[choice] ?? []).map((begin) => begin());
    }
  };
  stillQuery.addEventListener("change", sync);
  finePointer.addEventListener("change", sync);
  sync();
  return () => {
    stillQuery.removeEventListener("change", sync);
    finePointer.removeEventListener("change", sync);
    stopAll();
  };
}
