// The accessibility menu's state: the saved settings (already applied to <html> before the first
// paint by public/applyAccessSettings.js), each change applied and saved at once, and Reset back to
// following the device. isThemeDark is the visitor's theme choice, or the device's when there is
// none. Both are read with useSyncExternalStore: the server and hydration use the defaults, so the
// menu's controls match the static HTML, and the saved values follow straight after.
"use client";

import { useSyncExternalStore } from "react";

import {
  DEFAULT_SETTINGS,
  FONT_SIZES,
  applySettings,
  clearSettings,
  parseSettings,
  readStoredValue,
  saveSettings,
} from "@/app/_lib/accessSettings";

const DARK_QUERY = "(prefers-color-scheme: dark)";

// Components to re-render when the settings change. Another tab's change shows on its next load.
const listeners = new Set();

// The last settings read, kept while the stored value is unchanged, so each read returns the same
// object, as useSyncExternalStore requires.
let cachedValue;
let cachedSettings = DEFAULT_SETTINGS;

function subscribeToSettings(onChange) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function getSavedSettings() {
  const value = readStoredValue();
  if (value !== cachedValue) {
    cachedValue = value;
    cachedSettings = parseSettings(value);
  }
  return cachedSettings;
}

function getDefaultSettings() {
  return DEFAULT_SETTINGS;
}

// After a change: keeps the new settings as the current ones (in memory too, so a browser that
// blocks storage still shows them for the visit), then re-renders the menu.
function settingsChanged(settings) {
  cachedValue = readStoredValue();
  cachedSettings = settings;
  listeners.forEach((onChange) => onChange());
}

function subscribeToDeviceTheme(onChange) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function isDeviceDark() {
  return window.matchMedia(DARK_QUERY).matches;
}

function isDeviceDarkOnServer() {
  return false;
}

export function useAccessSettings() {
  const settings = useSyncExternalStore(
    subscribeToSettings,
    getSavedSettings,
    getDefaultSettings,
  );
  const isDeviceThemeDark = useSyncExternalStore(
    subscribeToDeviceTheme,
    isDeviceDark,
    isDeviceDarkOnServer,
  );

  const isThemeDark = settings.theme
    ? settings.theme === "dark"
    : isDeviceThemeDark;

  function update(changes) {
    const next = { ...settings, ...changes };
    applySettings(next);
    saveSettings(next);
    settingsChanged(next);
  }

  function toggleTheme() {
    update({ theme: isThemeDark ? "light" : "dark" });
  }

  function togglePlainFont() {
    update({ isPlainFont: !settings.isPlainFont });
  }

  // step is +1 or -1, kept within the four sizes.
  function changeFontSize(step) {
    const fontSize = Math.min(
      Math.max(settings.fontSize + step, FONT_SIZES[0]),
      FONT_SIZES.at(-1),
    );
    update({ fontSize });
  }

  function resetSettings() {
    applySettings(DEFAULT_SETTINGS);
    clearSettings();
    settingsChanged(DEFAULT_SETTINGS);
  }

  return {
    settings,
    isThemeDark,
    toggleTheme,
    togglePlainFont,
    changeFontSize,
    resetSettings,
  };
}
