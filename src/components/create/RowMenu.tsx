"use client";

import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreGlyph } from "./glyphs";

// The More menu on a build row (club page, My builds). DESIGN.md: on a computer it opens 8 px under its trigger,
// right edges lined up, trigger still visible; on a phone it is a sheet from the bottom over a dimmed page. It is
// drawn at the end of the page (a portal), so a row's layer or the phone's bottom nav can't sit over it. Escape, a
// tap outside or picking an item closes it, and so does scrolling on a computer. `children` gets close() so an item
// can close it (or keep it open to show a second list).
export const MENU_ITEM =
  "type-label flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-text-primary transition-colors duration-(--dur-fast) hover:bg-hover-fill-raised disabled:opacity-50";

export function RowMenu({ label, testId, children }: { label: string; testId: string; children: (close: () => void) => ReactNode }) {
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);
  const open = at !== null;
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = () => setAt(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAt(null);
      trigger.current?.focus({ preventScroll: true });
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !trigger.current?.contains(t)) setAt(null);
    };
    // Under the trigger (tablet up) it would drift from it as the page moves, so it closes; the phone's sheet stays put
    // (Safari's bars resize the page as they hide).
    const onMove = () => window.matchMedia("(min-width: 744px)").matches && setAt(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, [open]);
  const toggle = () => {
    if (open) return setAt(null);
    const r = trigger.current?.getBoundingClientRect();
    if (r) setAt({ top: r.bottom + 8, right: window.innerWidth - r.right });
  };
  return (
    <>
      <button
        ref={trigger}
        type="button"
        data-testid={testId}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
        className={`tap-target flex size-10 items-center justify-center rounded-full text-text-secondary transition-colors duration-(--dur-fast) hover:bg-hover-fill hover:text-text-primary ${open ? "bg-action-selected text-text-primary" : ""}`}
      >
        <MoreGlyph />
      </button>
      {at &&
        createPortal(
          <>
            <div aria-hidden="true" className="fixed inset-0 z-65 bg-system-backdrop tablet:hidden" />
            <div
              ref={panel}
              id={id}
              role="menu"
              data-testid={`${testId}-list`}
              style={{ "--menu-top": `${at.top}px`, "--menu-right": `${at.right}px` } as CSSProperties}
              className="fixed inset-x-3 bottom-3 z-70 flex flex-col gap-0.5 rounded-xl border border-border-subtle bg-bg-raised p-2 pb-[max(8px,env(safe-area-inset-bottom))] tablet:inset-x-auto tablet:top-(--menu-top) tablet:right-(--menu-right) tablet:bottom-auto tablet:w-64 tablet:rounded-lg tablet:pb-2"
            >
              {children(close)}
            </div>
          </>,
          document.body,
        )}
    </>
  );
}

/** A menu item that asks once more before it acts (Delete, Remove): red "… Sure?" on the first tap. */
export function MenuConfirm({ label, ask, testId, disabled, onConfirm }: { label: string; ask: string; testId: string; disabled?: boolean; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <button
      type="button"
      role="menuitem"
      data-testid={testId}
      disabled={disabled}
      className={`${MENU_ITEM} ${asking ? "text-status-danger" : ""}`}
      onClick={() => (asking ? onConfirm() : setAsking(true))}
    >
      {asking ? ask : label}
    </button>
  );
}
