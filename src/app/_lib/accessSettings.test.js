// Tests the accessibility menu's storage: whatever is in the visitor's storage, the menu gets valid
// settings, and a browser that blocks storage altogether never breaks the page.
import { afterEach, describe, it, expect } from "vitest";

import {
  DEFAULT_SETTINGS,
  STORAGE_KEY,
  clearSettings,
  readSavedSettings,
  saveSettings,
} from "./accessSettings";

function storageWith(value) {
  return { getItem: (key) => (key === STORAGE_KEY ? value : null) };
}

// A browser that blocks site data: even reading window.localStorage throws a SecurityError.
const originalLocalStorage = Object.getOwnPropertyDescriptor(
  globalThis,
  "localStorage",
);

function blockStorage() {
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new DOMException("The operation is insecure.", "SecurityError");
    },
  });
}

afterEach(() => {
  if (originalLocalStorage) {
    Object.defineProperty(globalThis, "localStorage", originalLocalStorage);
  } else {
    delete globalThis.localStorage;
  }
});

describe("readSavedSettings", () => {
  it("returns the defaults when nothing is saved", () => {
    const settings = readSavedSettings(storageWith(null));

    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it("returns the defaults when the saved value is not JSON", () => {
    const settings = readSavedSettings(storageWith("{not json"));

    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it("returns the saved settings when they are valid", () => {
    const saved = { theme: "dark", isPlainFont: true, fontSize: 3 };

    const settings = readSavedSettings(storageWith(JSON.stringify(saved)));

    expect(settings).toEqual(saved);
  });

  it("replaces each invalid or missing setting with its default", () => {
    const saved = { theme: "purple", fontSize: 9 };

    const settings = readSavedSettings(storageWith(JSON.stringify(saved)));

    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it("returns the defaults when storage can't be read", () => {
    const storage = {
      getItem: () => {
        throw new Error("blocked");
      },
    };

    const settings = readSavedSettings(storage);

    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it("returns the defaults when the browser blocks storage", () => {
    blockStorage();

    const settings = readSavedSettings();

    expect(settings).toEqual(DEFAULT_SETTINGS);
  });
});

describe("saveSettings and clearSettings", () => {
  it("do nothing when the browser blocks storage", () => {
    blockStorage();

    expect(() => saveSettings(DEFAULT_SETTINGS)).not.toThrow();
    expect(() => clearSettings()).not.toThrow();
  });
});
