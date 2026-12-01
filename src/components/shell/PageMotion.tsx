"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { ms, reducedMotion, token } from "@/lib/motion";
import { pageMotion } from "@/lib/page-motion";
import { EXPAND } from "./PageBoundary";

// Page changes ease instead of cutting (D-121 (2); DESIGN.md Motion): the new page slides 40 px in from the side it
// came from while it fades in, over --dur-page with the house ease-out; the old page steps aside at once, so two pages
// never show through each other. A build card opening its build page ("expand") keeps its own travelling pair (a View
// Transition, BuildCard) and the page only fades in. A link opened from the keyboard (a click with detail 0), Back, or
// a change with no click behind it stays still; reduced motion fades only, briefly.
//
// How (Chime, 1 Dec: the site lagged on phones): the slide is a plain animation of the page's own box (transform and
// opacity, on the compositor), started the moment the new page is in. It used to be a View Transition around every
// page, and Safari's engine froze the screen for 70–230 ms on each tap while it photographed both pages; with this,
// a page change runs without a dropped frame there. The top bar, footer and bottom nav sit outside the page's box, so
// they stay put; Submit's tab bar, when the page before had it too, holds still while the page under it moves.
const IGNORE = (a: HTMLAnchorElement) => a.target === "_blank" || a.hasAttribute("download") || a.origin !== window.location.origin;
const clear = () => delete document.documentElement.dataset.pageMotion;
// A click that leads nowhere new lets go of its motion.
const UNUSED_MS = 3000;
const HOLD = "[data-page-tabs]";

export function PageMotion() {
  const pathname = usePathname();
  const first = useRef(true);
  const held = useRef(false);
  const fallback = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const root = document.documentElement;
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || IGNORE(a)) return;
      // A build card carries its picture and name to its build page (BuildCard's shared ViewTransitions).
      const expand = !!a.closest(EXPAND);
      root.dataset.pageMotion = pageMotion(window.location.pathname + window.location.search, a.pathname + a.search, { byKey: e.detail === 0, expand });
      held.current = !!document.querySelector(HOLD);
      clearTimeout(fallback.current);
      fallback.current = setTimeout(clear, UNUSED_MS);
    };
    // Back and Forward are no click: whatever a click chose before doesn't carry over to them.
    const onPop = () => clear();
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // The new page is in the document and not yet painted: start its entrance on this very frame.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const way = document.documentElement.dataset.pageMotion;
    clear();
    clearTimeout(fallback.current);
    const page = document.getElementById("content");
    if (!page || !way || way === "still") return;
    const reduce = reducedMotion();
    const slide = !reduce && (way === "forward" || way === "back");
    const from = slide ? { opacity: 0, translate: `${way === "forward" ? 40 : -40}px 0` } : { opacity: 0 };
    const to = slide ? { opacity: 1, translate: "0 0" } : { opacity: 1 };
    const timing: KeyframeAnimationOptions = {
      duration: reduce ? ms("--dur-fast", 150) : ms("--dur-page", 300),
      easing: token("--ease-out", "cubic-bezier(0.23, 1, 0.32, 1)"),
      fill: "backwards",
    };
    // The page's parts move, not its box, which clips them sideways (overflow-x: clip): a part 40 px off to the side
    // would otherwise widen the page for a moment, and a phone zooms out to fit it.
    const tabs = held.current ? page.querySelector(HOLD) : null;
    for (const el of page.children) if (!(tabs && (el === tabs || el.contains(tabs)))) el.animate([from, to], timing);
  }, [pathname]);

  return null;
}
