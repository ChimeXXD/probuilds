"use client";

import { useSyncExternalStore } from "react";

// "Tap" on a touch screen, "Click" with a mouse or trackpad (audit #23: "Tap to flip" and "Tap to play" showed on a
// computer). The same test as every hover (DESIGN.md): a pointer that can hover and is fine. The static page says "Tap"
// (the site is phone first, CLAUDE.md) until the browser says otherwise.
const query = "(hover: hover) and (pointer: fine)";
const subscribe = (on: () => void) => {
  const m = matchMedia(query);
  m.addEventListener("change", on);
  return () => m.removeEventListener("change", on);
};

export function usePressVerb(): "Tap" | "Click" {
  return useSyncExternalStore(subscribe, () => (matchMedia(query).matches ? "Click" : "Tap"), () => "Tap");
}
