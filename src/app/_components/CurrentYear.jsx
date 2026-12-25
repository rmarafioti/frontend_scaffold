// The current year, for the footer's copyright. The static page carries the year it was built in
// (buildYear, from the Footer, a Server Component); once in the browser this swaps in the visitor's
// year, so the copyright rolls over every New Year without a redeploy. React renders buildYear
// while hydrating (the server snapshot), so it matches the static HTML, then the browser's year.
"use client";

import { useSyncExternalStore } from "react";

// The year has nothing to subscribe to: it is read once per render.
function subscribe() {
  return () => {};
}

function getYear() {
  return new Date().getFullYear();
}

export default function CurrentYear({ buildYear }) {
  return useSyncExternalStore(subscribe, getYear, () => buildYear);
}
