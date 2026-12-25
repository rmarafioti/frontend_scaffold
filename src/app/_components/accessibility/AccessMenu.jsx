// The accessibility menu: Theme, Remove Font Style and Font Size (four steps), with Reset. Every
// control is a real button, so the menu works by keyboard; Escape or a click outside closes it.
// The panel slides in from the right edge when the icon is clicked, and back out on closing.
// The settings come from useAccessSettings, which applies them to <html> and remembers them.
"use client";

import { useEffect, useRef, useState } from "react";
import { FaCircle, FaMinus, FaPlus } from "react-icons/fa6";
import { IoAccessibility } from "react-icons/io5";

import Toggle from "./Toggle";
import { useAccessSettings } from "@/app/_hooks/useAccessSettings";
import { FONT_SIZES } from "@/app/_lib/accessSettings";

import styles from "@/app/_styling/access_menu.module.css";

export default function AccessMenu() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef(null);
  const openButtonRef = useRef(null);
  const {
    settings,
    isThemeDark,
    toggleTheme,
    togglePlainFont,
    changeFontSize,
    resetSettings,
  } = useAccessSettings();

  // While the menu is open, Escape closes it and returns focus to the open button, and a click
  // anywhere outside the menu closes it.
  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      openButtonRef.current?.focus();
    }

    function handlePointerDown(event) {
      if (containerRef.current?.contains(event.target)) return;
      setIsMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
    openButtonRef.current?.focus();
  }

  return (
    <div ref={containerRef}>
      <button
        ref={openButtonRef}
        type="button"
        className={styles.accessIcon}
        onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
        aria-label="Accessibility menu"
        aria-expanded={isMenuOpen}
        aria-controls="access-menu"
      >
        <IoAccessibility aria-hidden="true" />
      </button>

      {/* Always in the page, so it can slide in from the right edge; while closed it is hidden
          and its controls can't be reached (access_menu.module.css). A div with role="region",
          not a <section>: globals.css hides every <section> until FadeInSection shows it. */}
      <div
        role="region"
        id="access-menu"
        className={
          isMenuOpen ? `${styles.accessMenu} ${styles.open}` : styles.accessMenu
        }
        aria-label="Accessibility menu"
      >
        <div className={styles.headerSection}>
          <p className={styles.menuHeader}>Accessibility Menu</p>
          <button
            type="button"
            className={styles.closeButton}
            onClick={closeMenu}
            aria-label="Close accessibility menu"
          >
            Close
          </button>
        </div>
        <div className={styles.controlSection}>
          <p className={styles.controlItem}>Theme</p>
          <Toggle
            label="Dark theme"
            onToggle={toggleTheme}
            isToggled={isThemeDark}
          />
        </div>
        <div className={styles.controlSection}>
          <p className={styles.controlItem}>Remove Font Style</p>
          <Toggle
            label="Remove font style"
            onToggle={togglePlainFont}
            isToggled={settings.isPlainFont}
          />
        </div>
        <div className={styles.controlSection}>
          <p className={styles.controlItem}>Font Size</p>
          <div className={styles.resizingContainer}>
            <button
              type="button"
              className={styles.sizeItem}
              onClick={() => changeFontSize(-1)}
              disabled={settings.fontSize === FONT_SIZES[0]}
              aria-label="Decrease font size"
            >
              <FaMinus aria-hidden="true" />
            </button>
            <div className={styles.indicators} aria-hidden="true">
              {FONT_SIZES.map((size) => (
                <FaCircle
                  key={size}
                  className={
                    settings.fontSize === size
                      ? `${styles.indicator} ${styles.active}`
                      : styles.indicator
                  }
                />
              ))}
            </div>
            <button
              type="button"
              className={styles.sizeItem}
              onClick={() => changeFontSize(1)}
              disabled={settings.fontSize === FONT_SIZES.at(-1)}
              aria-label="Increase font size"
            >
              <FaPlus aria-hidden="true" />
            </button>
          </div>
        </div>
        <button
          type="button"
          className={styles.resetButton}
          onClick={resetSettings}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
