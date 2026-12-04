"use client";

import type { MouseEvent } from "react";
import { iconButtonClass } from "@/components/ui/interaction";
import { cue } from "@/lib/feedback";
import { reducedMotion } from "@/lib/motion";
import { THEME_KEY, type Theme, themeLabel } from "@/lib/theme";
import { Icon } from "./Icon";

// Figma "Theme switch" (497:976), Option=A · Top bar button (D-114 (1)): a 44 px ghost icon button, 8 px corners, a
// 20 px icon in text/primary: the sun while dark, the moon while light, the mode a tap switches to. One tap flips the
// site and remembers the choice in this browser (lib/theme.ts). Both icons are in the HTML and CSS picks one from
// <html>'s data-theme (the `light:` variant, as the logo does), so a light page shows the moon from the first paint,
// before any script runs. Hover: the page's faint fill; press 0.97 (D-121 (1)).
// Motion (Chime, 29 Nov: "make it more dynamic"; D-135): the new theme spreads over the screen as a circle from the
// switch (a View Transition of the whole page, clip-path on the compositor, --dur-reveal --ease-out; globals.css), and
// the sun turns away as the moon turns in (rotate, scale and opacity, --dur-page). From the keyboard both happen at
// once (D-120 (2)); with reduced motion the screen crossfades and the icons only fade. Browsers without View
// Transitions switch the screen at once and still turn the icon.
// The page takes the theme; the browser remembers it at the tap itself, not a frame later inside the transition, so
// leaving or reloading straight away keeps the choice.
function show(next: Theme) {
  const root = document.documentElement;
  if (next === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
}

function flip(e: MouseEvent<HTMLButtonElement>) {
  const root = document.documentElement;
  const next: Theme = root.dataset.theme === "light" ? "dark" : "light";
  cue("tap"); // D-156
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    // Not remembered; this page still switches.
  }
  const apply = () => show(next);
  const byKey = e.detail === 0;
  if (byKey) {
    // At once, icon included: the attribute holds the icons' transition off for this one change.
    root.dataset.themeMotion = "still";
    apply();
    requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.themeMotion));
    return;
  }
  if (!document.startViewTransition) return apply();
  const box = e.currentTarget.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  // Far enough to cover the farthest corner from the switch.
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.style.setProperty("--reveal-at", `${x}px ${y}px`);
  root.style.setProperty("--reveal-r", `${Math.ceil(r)}px`);
  // Set before the old view is captured, so the whole screen is one picture (no named group keeps its own timing).
  root.dataset.themeMotion = reducedMotion() ? "calm" : "reveal";
  const t = document.startViewTransition(apply);
  t.finished.finally(() => {
    delete root.dataset.themeMotion;
    root.style.removeProperty("--reveal-at");
    root.style.removeProperty("--reveal-r");
  });
}

const FACE =
  "absolute inset-0 flex transition-[opacity,rotate,scale] duration-(--dur-page) ease-(--ease-out) motion-reduce:transition-opacity [:root[data-theme-motion=still]_&]:transition-none";

export function ThemeSwitch() {
  return (
    <button
      type="button"
      onClick={flip}
      className={`flex size-11 shrink-0 items-center justify-center rounded-sm text-text-primary ${iconButtonClass("page")}`}
    >
      <span aria-hidden="true" className="relative size-5">
        <span className={`${FACE} light:-rotate-90 light:scale-[0.6] light:opacity-0`}>
          <Icon name="sun" size={20} />
        </span>
        <span className={`${FACE} rotate-90 scale-[0.6] opacity-0 light:rotate-0 light:scale-100 light:opacity-100`}>
          <Icon name="moon" size={20} />
        </span>
      </span>
      <span className="sr-only light:hidden">{themeLabel("dark")}</span>
      <span className="sr-only hidden light:inline">{themeLabel("light")}</span>
    </button>
  );
}
