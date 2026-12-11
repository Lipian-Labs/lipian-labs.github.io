// Applies the saved colour theme and font set before the page paints, and runs the settings panel.
// It has no dependencies: the animations live in a separate module, and everything here works without it.
(function () {
  "use strict";

  var THEME_KEY = "lipian-labs-theme";
  var FONTS_KEY = "lipian-labs-fonts";
  var AUTO = "auto";
  var DEFAULT_THEME = "dark";
  var DEFAULT_FONT_SET = "pixel";
  var THEMES = ["dark", "light", "paper", "crimson", "phosphor", "ember", "pulse", AUTO];
  var FONT_SETS = ["pixel", "techno", "wide", "terminal", "orbital"];
  var MOTION_FAILSAFE_MS = 2500;

  var root = document.documentElement;
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function read(key, allowed, fallback) {
    try {
      var value = window.localStorage.getItem(key);
      return allowed.indexOf(value) !== -1 ? value : fallback;
    } catch (err) {
      // Storage is blocked (private mode or a browser setting): use the default.
      return fallback;
    }
  }

  function save(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      // Storage is blocked: the choice still applies, but only until the page is closed.
    }
  }

  function applyTheme(choice) {
    var theme = choice;
    if (choice === AUTO) {
      theme = systemDark.matches ? "dark" : "light";
    }
    root.setAttribute("data-theme", theme);
  }

  function applyFonts(choice) {
    root.setAttribute("data-fonts", choice);
  }

  function announce(kind) {
    document.dispatchEvent(new CustomEvent("lipian:change", { detail: { kind: kind } }));
  }

  function checkSaved(panel) {
    var saved = {
      theme: read(THEME_KEY, THEMES, DEFAULT_THEME),
      fonts: read(FONTS_KEY, FONT_SETS, DEFAULT_FONT_SET),
    };
    var inputs = panel.querySelectorAll("input[type='radio']");
    for (var i = 0; i < inputs.length; i += 1) {
      inputs[i].checked = inputs[i].value === saved[inputs[i].name];
    }
  }

  function onChoice(event) {
    var input = event.target;
    if (input.name === "theme") {
      applyTheme(input.value);
      save(THEME_KEY, input.value);
      announce("theme");
    } else if (input.name === "fonts") {
      applyFonts(input.value);
      save(FONTS_KEY, input.value);
      announce("fonts");
    }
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

  applyTheme(read(THEME_KEY, THEMES, DEFAULT_THEME));
  applyFonts(read(FONTS_KEY, FONT_SETS, DEFAULT_FONT_SET));

  systemDark.addEventListener("change", function () {
    if (read(THEME_KEY, THEMES, DEFAULT_THEME) === AUTO) {
      applyTheme(AUTO);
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
