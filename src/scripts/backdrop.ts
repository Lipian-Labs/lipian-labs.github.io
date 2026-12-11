// The website's effects for the settings whose choices need a script: Background (data-backdrop),
// Background motion (data-ambient) and Pointer (data-pointer). follow.ts keeps each in step with
// its attribute and downloads a choice's module only when it is chosen.
import { follow } from "./follow";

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
