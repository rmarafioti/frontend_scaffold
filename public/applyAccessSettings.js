// Applies the accessibility menu's saved settings to <html> before the page paints, so a saved
// theme, font or text size never flashes the default first. Loaded by a blocking <script> in the
// root layout's <head>. Plain browser script (no imports): it repeats readSavedSettings and
// applySettings in src/app/_lib/accessSettings.js, so keep the two in step.
// Wrapped in a function so its variables don't become globals on every page.
(function () {
  try {
    var saved = JSON.parse(localStorage.getItem("accessSettings")) || {};
    var root = document.documentElement;
    if (saved.theme === "light" || saved.theme === "dark") {
      root.dataset.theme = saved.theme;
    }
    if (saved.isPlainFont === true) root.dataset.plainFont = "";
    if ([2, 3, 4].indexOf(saved.fontSize) !== -1) {
      root.dataset.fontSize = String(saved.fontSize);
    }
  } catch (error) {
    // Storage blocked or unreadable: the page follows the device, as with nothing saved.
  }
})();
