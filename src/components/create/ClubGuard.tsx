"use client";

import { type ReactNode, useEffect, useState } from "react";
import { LockGlyph } from "./glyphs";

// What a private club page does against screenshots (Chime, 3 Dec: "you should not be able to screenshot anything
// from that page"). A website can't switch a phone's or computer's screenshot off: only an installed app can, and on
// an iPhone not even an app can. So this makes a leaked picture less useful and easy to trace, and keeps the page off
// screens it wasn't opened on:
// - the club's name and "Private" across the whole page, faint, so any screenshot carries where it came from;
// - the page blurs and says why whenever it isn't the window in front (another app, the app switcher, Control
//   Centre, a screen-capture tool that takes focus), and shows again when you come back;
// - no selecting or copying text, no long-press menu (Save image, Share), no right-click menu, no dragging pictures;
// - printing and Save as PDF print a notice instead of the page;
// - Print Screen on Windows blurs the page and leaves the notice on the clipboard instead of the picture, where the
//   browser lets a page write it.
const NOTICE = "Private club page: screenshots and printing are off.";

export function ClubGuard({ club, children }: { club: string; children: ReactNode }) {
  const [away, setAway] = useState(false);

  useEffect(() => {
    const check = () => setAway(document.visibilityState !== "visible" || !document.hasFocus());
    const hide = () => setAway(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "PrintScreen") return;
      hide();
      navigator.clipboard?.writeText(NOTICE).catch(() => undefined);
      setTimeout(check, 1500);
    };
    const block = (e: Event) => e.preventDefault();
    document.addEventListener("visibilitychange", check);
    window.addEventListener("blur", hide);
    window.addEventListener("focus", check);
    window.addEventListener("pagehide", hide);
    window.addEventListener("keyup", onKey);
    window.addEventListener("keydown", onKey);
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("contextmenu", block);
    document.addEventListener("dragstart", block);
    return () => {
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("blur", hide);
      window.removeEventListener("focus", check);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("keyup", onKey);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("dragstart", block);
    };
  }, []);

  const mark = `${club} · Private`;
  return (
    <div data-testid="club-guard" data-away={away || undefined} className="club-guard relative select-none [-webkit-touch-callout:none]">
      <style>{`@media print { .club-guard { display: none !important; } body::before { content: "${NOTICE}"; display: block; padding: 48px; font: 600 20px/1.4 system-ui; } }`}</style>
      <div className={`transition-[filter] duration-(--dur-fast) ${away ? "[filter:blur(28px)]" : ""}`}>{children}</div>
      <div aria-hidden="true" data-testid="club-watermark" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        <div className="absolute -inset-1/2 flex rotate-[-24deg] flex-wrap content-start gap-x-16 gap-y-20 opacity-[0.05]">
          {Array.from({ length: 260 }, (_, i) => (
            <span key={i} className="type-label whitespace-nowrap text-text-primary uppercase">
              {mark}
            </span>
          ))}
        </div>
      </div>
      {away && (
        <div data-testid="club-away" role="status" className="fixed inset-0 z-60 flex flex-col items-center justify-center gap-3 bg-system-backdrop p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-bg-raised text-text-primary">
            <LockGlyph size={20} />
          </span>
          <p className="type-h4 text-text-primary uppercase">{club}</p>
          <p className="type-body max-w-80 text-text-secondary">Private page. It shows again when you come back to it.</p>
        </div>
      )}
    </div>
  );
}
