// The site navigation: the logo and links on desktop, a Home link and a menu button on mobile.
// The current page's link is highlighted and marked aria-current. The mobile menu slides down from
// under the phone bar, and closes on a link click, on Escape (focus returns to the menu button), on
// a tap outside the bar, and on every navigation. A Client Component for the mobile menu's open
// state and the current path.
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import ResponsiveThemeImage from "@/app/_components/ResponsiveThemeImage";
import { logo } from "@/app/_data/photos";

/* naming conventions to define responsive design */
import pc from "@/app/_styling/navbar.module.css";
import mobile from "@/app/_styling/mobile_nav.module.css";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/featureOne", label: "One" },
  { href: "/featureTwo", label: "Two" },
  { href: "/featureThree", label: "Three" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // The page the menu was last opened or closed on. When the path changes the menu closes,
  // during the render rather than in an effect, so it never shows open on the new page.
  const [menuPathname, setMenuPathname] = useState(pathname);
  const mobileBarRef = useRef(null);
  const menuButtonRef = useRef(null);

  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
  }

  // While the menu is open, Escape closes it and returns focus to the menu button, and a tap or
  // click anywhere outside the phone bar closes it.
  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyDown(event) {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    }

    function handlePointerDown(event) {
      if (mobileBarRef.current?.contains(event.target)) return;
      setIsMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMenuOpen]);

  function isActive(href) {
    return pathname === href;
  }

  function toggleMenu() {
    setIsMenuOpen((prev) => !prev);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <nav>
      <ResponsiveThemeImage photoData={logo} className={pc.nav_icon} />
      <div className={pc.link_container}>
        {NAV_LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`${pc.nav_link} ${isActive(href) ? pc.active_link : ""}`}
            aria-current={isActive(href) ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* mobile navigation bar, with its menu below */}
      <div ref={mobileBarRef} className={pc.mobile_nav}>
        <Link
          href="/"
          className={pc.nav_link}
          aria-current={isActive("/") ? "page" : undefined}
          onClick={closeMenu}
        >
          Home
        </Link>
        {/* hamburger menu */}
        <button
          ref={menuButtonRef}
          type="button"
          id={mobile.hamMenuContainer}
          onClick={toggleMenu}
          aria-label="Menu"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          <span
            className={`${mobile.menuButtonBurger} ${
              isMenuOpen ? mobile.open : ""
            }`}
          ></span>
        </button>

        {/* The menu's panel, sliding down from under the bar when opened (navbar.module.css). */}
        <div
          className={`${pc.menuPanel} ${isMenuOpen ? pc.menuPanelOpen : ""}`}
        >
          <ul id="mobile-menu" className={pc.menu}>
            {NAV_LINKS.filter(({ href }) => href !== "/").map(
              ({ href, label }) => (
                <li key={href} className={pc.menuItem}>
                  <Link
                    href={href}
                    className={mobile.nav_link}
                    aria-current={isActive(href) ? "page" : undefined}
                    onClick={closeMenu}
                  >
                    {label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
