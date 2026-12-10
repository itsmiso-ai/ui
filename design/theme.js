/*
 * Misospace UI — theme
 *
 * Dependency-free light/dark/system theme handling for the shared design
 * system. Mirrors the conventions Dispatch uses (class on <html>, persisted
 * user choice, prefers-color-scheme fallback) under namespaced identifiers:
 *
 *   - dark palette class: `ms-dark` (from design/tokens.css)
 *   - storage key:        `misospace-ui-theme` ("light" | "dark")
 *
 * Load this script synchronously in <head>, before first paint, so the dark
 * class is applied before the page renders and there is no flash of the wrong
 * theme. It runs immediately when loaded from <head> (document.documentElement
 * already exists); if loaded deferred it initializes on DOMContentLoaded.
 *
 * Behavior:
 *   1. A stored preference ("light" or "dark") wins.
 *   2. With no stored preference, the OS setting applies
 *      (prefers-color-scheme: dark).
 *   3. There is no live re-evaluation of the OS setting once loaded; Dispatch
 *      behaves the same way. Re-run msTheme.init() if you need it.
 *
 * localStorage access is wrapped: private-browsing modes that throw are
 * treated as "no stored preference".
 *
 * API (window.msTheme):
 *   init()               apply the resolved theme to <html>
 *   resolve()            "light" | "dark" for the current preference
 *   set(theme)           persist and apply "light" or "dark"
 *   toggle()             flip the resolved theme, persist, apply; returns it
 *   STORAGE_KEY, DARK_CLASS
 *
 * Part of misospace/ui — AGPL-3.0-only. See LICENSE and docs/integration.md.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "misospace-ui-theme";
  var DARK_CLASS = "ms-dark";

  function readStored() {
    try {
      var value = window.localStorage.getItem(STORAGE_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (err) {
      return null;
    }
  }

  function systemPrefersDark() {
    return Boolean(
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  }

  function apply(theme) {
    document.documentElement.classList.toggle(DARK_CLASS, theme === "dark");
  }

  function resolve() {
    var stored = readStored();
    if (stored) {
      return stored;
    }
    return systemPrefersDark() ? "dark" : "light";
  }

  function init() {
    apply(resolve());
  }

  function set(theme) {
    if (theme !== "light" && theme !== "dark") {
      throw new Error("msTheme.set: theme must be 'light' or 'dark'");
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (err) {
      /* storage unavailable: apply for this page view only */
    }
    apply(theme);
  }

  function toggle() {
    var next = resolve() === "dark" ? "light" : "dark";
    set(next);
    return next;
  }

  window.msTheme = {
    init: init,
    resolve: resolve,
    set: set,
    toggle: toggle,
    STORAGE_KEY: STORAGE_KEY,
    DARK_CLASS: DARK_CLASS,
  };

  if (document.documentElement) {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();