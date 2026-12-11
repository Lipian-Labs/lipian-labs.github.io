// Applies the saved theme before the page paints and wires up the theme switcher.
// With no saved choice the page follows the system light or dark setting through CSS alone.
(function () {
  "use strict";

  var STORAGE_KEY = "lipian-labs-theme";
  var SYSTEM = "system";
  var THEMES = ["dark", "light", "paper", "crimson"];
  var root = document.documentElement;

  function isTheme(value) {
    return THEMES.indexOf(value) !== -1;
  }

  function readSaved() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return isTheme(value) ? value : SYSTEM;
    } catch (err) {
      // Storage is blocked (private mode or a browser setting): follow the system.
      return SYSTEM;
    }
  }

  function save(choice) {
    try {
      if (choice === SYSTEM) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, choice);
      }
    } catch (err) {
      // Storage is blocked: the choice still applies, but only until the page is closed.
    }
  }

  function apply(choice) {
    if (isTheme(choice)) {
      root.setAttribute("data-theme", choice);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  function wireSwitcher() {
    var switcher = document.querySelector("[data-theme-switcher]");
    if (!switcher) {
      return;
    }
    var current = readSaved();
    var inputs = switcher.querySelectorAll("input[name='theme']");
    for (var i = 0; i < inputs.length; i += 1) {
      inputs[i].checked = inputs[i].value === current;
    }
    switcher.addEventListener("change", function (event) {
      var choice = event.target.value;
      apply(choice);
      save(choice);
    });
    switcher.hidden = false;
  }

  apply(readSaved());
  document.addEventListener("DOMContentLoaded", wireSwitcher);
})();
