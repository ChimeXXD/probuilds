"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useState, ViewTransition } from "react";

// The page's View Transition boundary, awake only while a build card opens its build (Expand card, #22): then the
// card's picture and name travel to the build page's (BuildCard's shared ViewTransitions). Every other page change
// starts no View Transition at all, because Safari's engine froze the screen for 70–230 ms on each one while it
// photographed both pages (Chime, 1 Dec: the site lagged on phones); PageMotion slides those pages in instead.
// The boundary is woken on the click, before the navigation's transition commits, and put back to sleep once the new
// page is in (or a while later, if the click led nowhere).
export const EXPAND = '[data-testid^="build-card-"]';
const UNUSED_MS = 3000;

export function PageBoundary({ children }: { children: ReactNode }) {
  const [awake, setAwake] = useState(false);
  const pathname = usePathname();
  // The new page is in: back to sleep (its transition, if any, has already started). Adjusted during render, as React
  // recommends for state that follows a prop.
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    if (awake) setAwake(false);
  }

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a?.closest(EXPAND)) return;
      setAwake(true);
      clearTimeout(timer);
      timer = setTimeout(() => setAwake(false), UNUSED_MS);
    };
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(timer);
    };
  }, []);

  return (
    <ViewTransition name="page" default={awake ? "auto" : "none"}>
      {children}
    </ViewTransition>
  );
}
