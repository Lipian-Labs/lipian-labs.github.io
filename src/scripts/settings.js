// Applies the saved settings before the page paints, and runs the settings panel.
// It has no dependencies: the animations live in a separate module, and everything here works without it.
(function () {
  "use strict";

  var AUTO = "auto";
  var MOTION_FAILSAFE_MS = 2500;
  var LINE_PX = 40;
  var SCREENFUL_SHARE = 0.9;
  // How far the page must move in one direction before the top bar hides or comes back.
  var BAR_TRAVEL_PX = 12;

  // One entry per group of radio buttons in the panel: the radio name, where the choice is stored,
  // the attribute it sets on <html>, the allowed values and the default. The table is
  // src/data/settings.ts; Base.astro writes it into a meta tag above this script, so a site using
  // the shell with its own choices needs no copy of this file.
  var SETTINGS = readTable();

  function readTable() {
    var meta = document.querySelector("meta[name='lipian-settings']");
    try {
      var table = JSON.parse(meta ? meta.getAttribute("content") : "[]");
      return Array.isArray(table) ? table : [];
    } catch (err) {
      // A broken table: apply nothing, so the page keeps the defaults on <html>.
      return [];
    }
  }

  var root = document.documentElement;
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // The choice in force for each setting, by name. Storage may be blocked, so it is not read back.
  var active = {};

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
      inputs[i].checked = Boolean(setting) && inputs[i].value === active[setting.name];
    }
  }

  function onChoice(event) {
    var setting = find(event.target.name);
    if (!setting || setting.values.indexOf(event.target.value) === -1) {
      return;
    }
    apply(setting, event.target.value);
    active[setting.name] = event.target.value;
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

  // True when a key pressed on `target` should scroll the page from here. Inside the page the
  // browser scrolls it itself, and the settings panel keeps its keys (the arrows move between
  // choices). On a control in the top bar, Space still presses that control.
  function shouldScrollPage(event, page) {
    var target = event.target;
    if (target === document.body) {
      return true;
    }
    if (!(target instanceof Element) || page.contains(target) || target.closest("[data-settings-panel]")) {
      return false;
    }
    return event.key !== " ";
  }

  // With the shell on, only the page under the top bar scrolls. Keys that scroll a document do
  // nothing when the focus is outside that page (on nothing, or in the top bar), so they are
  // passed on to it here.
  function wireScrollKeys() {
    var page = document.querySelector("[data-page]");
    if (!page) {
      return;
    }
    // The page's scroll bar makes it narrower than the top bar: tell the stylesheet by how much.
    function measureScrollBar() {
      root.style.setProperty("--scroll-bar", page.offsetWidth - page.clientWidth + "px");
    }
    measureScrollBar();
    window.addEventListener("resize", measureScrollBar);
    document.addEventListener("keydown", function (event) {
      var isPlain = !event.ctrlKey && !event.metaKey && !event.altKey;
      if (event.defaultPrevented || !isPlain || !shouldScrollPage(event, page)) {
        return;
      }
      var screenful = page.clientHeight * SCREENFUL_SHARE;
      var steps = {
        ArrowDown: LINE_PX,
        ArrowUp: -LINE_PX,
        PageDown: screenful,
        PageUp: -screenful,
        " ": event.shiftKey ? -screenful : screenful,
        Home: -page.scrollHeight,
        End: page.scrollHeight,
      };
      if (Object.prototype.hasOwnProperty.call(steps, event.key)) {
        page.scrollBy({ top: steps[event.key] });
        event.preventDefault();
      }
    });
  }

  // The top bar lies over the top of the page: it slides away when the page is scrolled down and
  // comes back when it is scrolled up, or when the settings panel opens.
  function wireBar() {
    var page = document.querySelector("[data-page]");
    var bar = document.querySelector(".bar");
    if (!page || !bar) {
      return;
    }
    var toggle = bar.querySelector("[data-settings-toggle]");
    // Where the page was when the bar last changed, or last moved the way that keeps it as it is.
    var anchor = page.scrollTop;

    function measureBar() {
      root.style.setProperty("--bar-height", bar.offsetHeight + "px");
    }

    function isPanelOpen() {
      return Boolean(toggle) && toggle.getAttribute("aria-expanded") === "true";
    }

    function onScroll() {
      var top = page.scrollTop;
      var isAway = root.classList.contains("bar-away");
      if (isPanelOpen() || top <= bar.offsetHeight) {
        root.classList.remove("bar-away");
        anchor = top;
      } else if (isAway ? top < anchor - BAR_TRAVEL_PX : top > anchor + BAR_TRAVEL_PX) {
        root.classList.toggle("bar-away", !isAway);
        anchor = top;
      } else if (isAway ? top > anchor : top < anchor) {
        anchor = top;
      }
    }

    measureBar();
    window.addEventListener("resize", measureBar);
    page.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("lipian:panel", function () {
      root.classList.remove("bar-away");
    });
    // A font set or a width can change how tall the bar is.
    document.addEventListener("lipian:change", measureBar);
  }

  for (var i = 0; i < SETTINGS.length; i += 1) {
    active[SETTINGS[i].name] = read(SETTINGS[i]);
    apply(SETTINGS[i], active[SETTINGS[i].name]);
  }
  root.classList.add("shell");

  systemDark.addEventListener("change", function () {
    var theme = find("theme");
    if (theme && active.theme === AUTO) {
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
  document.addEventListener("DOMContentLoaded", wireScrollKeys);
  document.addEventListener("DOMContentLoaded", wireBar);
})();
