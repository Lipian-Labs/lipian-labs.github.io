// Applies the saved settings before the page paints, and runs the settings panel.
// It has no dependencies: the animations live in a separate module, and everything here works without it.
(function () {
  "use strict";

  var AUTO = "auto";
  var MOTION_FAILSAFE_MS = 2500;

  // One entry per group of radio buttons in the panel: the radio name, where the choice is stored,
  // the attribute it sets on <html>, the allowed values and the default.
  var SETTINGS = [
    {
      name: "theme",
      key: "lipian-labs-theme",
      attribute: "data-theme",
      values: ["dark", "light", "paper", "crimson", "phosphor", "ember", "pulse", AUTO],
      fallback: "dark",
    },
    {
      name: "fonts",
      key: "lipian-labs-fonts",
      attribute: "data-fonts",
      values: ["pixel", "techno", "wide", "terminal", "orbital"],
      fallback: "pixel",
    },
    {
      name: "backdrop",
      key: "lipian-labs-backdrop",
      attribute: "data-backdrop",
      values: ["grid", "shimmer", "model", "wireframe", "image", "off"],
      fallback: "grid",
    },
    {
      name: "corners",
      key: "lipian-labs-corners",
      attribute: "data-corners",
      values: ["cut", "square"],
      fallback: "cut",
    },
  ];

  var root = document.documentElement;
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function read(setting) {
    try {
      var value = window.localStorage.getItem(setting.key);
      return setting.values.indexOf(value) !== -1 ? value : setting.fallback;
    } catch (err) {
      // Storage is blocked (private mode or a browser setting): use the default.
      return setting.fallback;
    }
  }

  function save(setting, value) {
    try {
      window.localStorage.setItem(setting.key, value);
    } catch (err) {
      // Storage is blocked: the choice still applies, but only until the page is closed.
    }
  }

  function apply(setting, choice) {
    var value = choice;
    if (choice === AUTO) {
      value = systemDark.matches ? "dark" : "light";
    }
    root.setAttribute(setting.attribute, value);
  }

  function find(name) {
    for (var i = 0; i < SETTINGS.length; i += 1) {
      if (SETTINGS[i].name === name) {
        return SETTINGS[i];
      }
    }
    return null;
  }

  function checkSaved(panel) {
    var inputs = panel.querySelectorAll("input[type='radio']");
    for (var i = 0; i < inputs.length; i += 1) {
      var setting = find(inputs[i].name);
      inputs[i].checked = Boolean(setting) && inputs[i].value === read(setting);
    }
  }

  function onChoice(event) {
    var setting = find(event.target.name);
    if (!setting || setting.values.indexOf(event.target.value) === -1) {
      return;
    }
    apply(setting, event.target.value);
    save(setting, event.target.value);
    document.dispatchEvent(new CustomEvent("lipian:change", { detail: { kind: setting.name } }));
  }

  function wirePanel() {
    var toggle = document.querySelector("[data-settings-toggle]");
    var panel = document.querySelector("[data-settings-panel]");
    if (!toggle || !panel) {
      return;
    }

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    function open() {
      panel.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      var first = panel.querySelector("input:checked") || panel.querySelector("input");
      if (first) {
        first.focus();
      }
      document.dispatchEvent(new CustomEvent("lipian:panel"));
    }

    function hideIfClosed() {
      if (!isOpen()) {
        panel.hidden = true;
      }
    }

    function close(returnFocus) {
      toggle.setAttribute("aria-expanded", "false");
      if (returnFocus) {
        toggle.focus();
      }
      // The animation module may install a hook that plays the closing animation first.
      if (typeof window.lipianClosePanel === "function") {
        window.lipianClosePanel(panel, hideIfClosed);
      } else {
        hideIfClosed();
      }
    }

    checkSaved(panel);
    panel.addEventListener("change", onChoice);
    toggle.addEventListener("click", function () {
      if (isOpen()) {
        close(false);
      } else {
        open();
      }
    });
    panel.querySelector("[data-settings-close]").addEventListener("click", function () {
      close(true);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        close(true);
      }
    });
    toggle.hidden = false;
  }

  for (var i = 0; i < SETTINGS.length; i += 1) {
    apply(SETTINGS[i], read(SETTINGS[i]));
  }

  systemDark.addEventListener("change", function () {
    var theme = find("theme");
    if (read(theme) === AUTO) {
      apply(theme, AUTO);
      document.dispatchEvent(new CustomEvent("lipian:change", { detail: { kind: "theme" } }));
    }
  });

  // "motion" hides the elements that animate in. If the animation module never arrives, show them anyway.
  if (!reducedMotion.matches) {
    root.classList.add("motion");
    window.setTimeout(function () {
      if (!window.lipianMotionReady) {
        root.classList.remove("motion");
      }
    }, MOTION_FAILSAFE_MS);
  }

  document.addEventListener("DOMContentLoaded", wirePanel);
})();
