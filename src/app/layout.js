// The root layout around every page: the navbar, the accessibility menu (its saved settings
// applied before the first paint), the footer, the site's font, and the site-wide metadata
// (including the link to the RSS feed). The favicon is src/app/favicon.ico.
import { Outfit } from "next/font/google";

import AccessMenu from "@/app/_components/accessibility/AccessMenu";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/app/_data/site";
import Navbar from "@/app/_layout/Navbar";
import Footer from "@/app/_layout/Footer";

import "./globals.css";

// The site's font, as the --font-outfit variable on <html>, which globals.css's --displayFont and
// --bodyFont use.
const outfit = Outfit({
  variable: "--font-outfit",
  weight: ["300", "600"],
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  // <link rel="alternate" type="application/rss+xml">, so readers and newsletter vendors find
  // the feed.
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/feed.xml", title: SITE_NAME }],
    },
  },
};

export default function RootLayout({ children }) {
  return (
    // applyAccessSettings.js sets the saved settings' data- attributes on <html> before React
    // hydrates, so <html>'s attributes are expected to differ from the server's.
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <head>
        {/* Blocking on purpose: it must run before the first paint, or a saved theme or text
            size would flash the default first. A few hundred bytes, cached by the browser. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/applyAccessSettings.js" />
      </head>
      <body>
        <Navbar />
        {/* Right after the navbar, where its icon shows, so keyboard and screen reader users reach
            it near the start of the page, not after the footer. */}
        <AccessMenu />
        {children}
        <Footer />
      </body>
    </html>
  );
}
