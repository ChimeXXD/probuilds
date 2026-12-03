"use client";

import { type ReactNode, useEffect, useState } from "react";
import { LockGlyph } from "./glyphs";

// What a private club page does against screenshots (Chime, 3 Dec: "you should not be able to screenshot anything
// from that page"). A website can't switch a phone's or computer's screenshot off: only an installed app can, and on
// an iPhone not even an app can. So this makes a leaked picture less useful and easy to trace, and keeps the page off
// screens it wasn't opened on. It covers every view of a club page, the owner's included (Chime, 3 Dec: the page
// with the lines wasn't guarded, only the build was: that was the owner's view):
// - the page blurs and says why whenever it isn't the window in front (another app, the app switcher, Control
//   Centre, a screen-capture tool that takes focus), and shows again when you come back;
// - no selecting or copying text, no long-press menu (Save image, Share), no right-click menu, no dragging pictures;
// - printing and Save as PDF print a notice instead of the page;
// - Print Screen on Windows blurs the page and leaves the notice on the clipboard instead of the picture, where the
//   browser lets a page write it.
// The club's name faintly across the page went (Chime, 3 Dec: "it's messing up with the design").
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
    // The owner still types and copies in the page's fields (name, note, the build's name).
    const block = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest("input, textarea"))) e.preventDefault();
    };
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

  return (
    <div data-testid="club-guard" data-away={away || undefined} className="club-guard relative select-none [-webkit-touch-callout:none] [&_input]:select-text [&_textarea]:select-text">
      <style>{`@media print { .club-guard { display: none !important; } body::before { content: "${NOTICE}"; display: block; padding: 48px; font: 600 20px/1.4 system-ui; } }`}</style>
      <div className={`transition-[filter] duration-(--dur-fast) ${away ? "[filter:blur(28px)]" : ""}`}>{children}</div>
      {away && (
        <div data-testid="club-away" role="status" className="fixed inset-0 z-80 flex flex-col items-center justify-center gap-3 bg-system-backdrop p-8 text-center">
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
