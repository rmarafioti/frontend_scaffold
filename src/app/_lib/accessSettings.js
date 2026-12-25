// The accessibility menu's settings: read from and saved to the visitor's browser (localStorage),
// and applied as data- attributes on <html>, which globals.css turns into the theme, the plain
// font and the text size. Used by the menu (useAccessSettings). Before the first paint,
// public/applyAccessSettings.js does the same read and apply: keep the two in step.

// Also written out in public/applyAccessSettings.js.
export const STORAGE_KEY = "accessSettings";

// theme: null follows the device; "light" or "dark" is the visitor's choice.
export const DEFAULT_SETTINGS = {
  theme: null,
  isPlainFont: false,
  fontSize: 1,
};

export const FONT_SIZES = [1, 2, 3, 4];

// A browser that blocks site data throws on any use of localStorage, even reading the property, so
// each use is inside a try: blocked, nothing is saved or read, and the settings still apply for the
// visit. storage is only passed by tests.

// The saved text, or null when there is none or storage is blocked.
export function readStoredValue(storage) {
  try {
    return (storage ?? globalThis.localStorage).getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

// The settings in a saved text, or the defaults for anything missing or malformed.
export function parseSettings(value) {
  try {
    const saved = JSON.parse(value) ?? {};
    return {
      theme: ["light", "dark"].includes(saved.theme) ? saved.theme : null,
      isPlainFont: saved.isPlainFont === true,
      fontSize: FONT_SIZES.includes(saved.fontSize) ? saved.fontSize : 1,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function readSavedSettings(storage) {
  return parseSettings(readStoredValue(storage));
}

// Sets the attributes on <html>; a default setting removes its attribute.
export function applySettings(settings, root = document.documentElement) {
  if (settings.theme) root.dataset.theme = settings.theme;
  else delete root.dataset.theme;

  if (settings.isPlainFont) root.dataset.plainFont = "";
  else delete root.dataset.plainFont;

  if (settings.fontSize > 1) root.dataset.fontSize = String(settings.fontSize);
  else delete root.dataset.fontSize;
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage blocked or full: the setting applies for this visit only.
  }
}

export function clearSettings() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: there is nothing saved to clear.
  }
}
