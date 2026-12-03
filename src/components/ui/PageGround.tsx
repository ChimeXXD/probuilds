"use client";

import { usePathname } from "next/navigation";

// The landing's ground (globals.css .page-ground): the page's gradient, fixed behind everything so it doesn't scroll.
// Pages that take it: Builds, Faces (with Request a face), Changelog and Create. The build page keeps its plain page colour
// (Chime, 30 Nov: "leave it as is").
// It lives in the root layout, outside the page's View Transition group, and is a plain gradient (Chime, 1 Dec: the
// site lagged on phones). Inside each page it was part of the page's snapshot on every page change: a full-screen
// layer that covered the top bar while the page slid in. Its film of grain was a live SVG noise filter with a blend
// mode, which iPhones paint on the CPU at full screen size; measured on the gradient it changed pixels by under 1 of
// 255 on average, so it went.
const ON = ["/builds", "/faces", "/faces/request", "/changelog", "/create"];

export function PageGround() {
  const raw = usePathname() ?? "/";
  const path = raw.length > 1 ? raw.replace(/\/+$/, "") : raw;
  const on = ON.some((p) => path === p) || path.startsWith("/create/");
  if (!on) return null;
  return <div aria-hidden="true" data-testid="page-ground" className="page-ground pointer-events-none fixed inset-0 -z-1" />;
}
