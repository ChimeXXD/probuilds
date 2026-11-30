"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// A page's summary column that stays in view while the long column beside it scrolls (Build and face pages, D-115).
// `from`: the width it starts at (desktop by default; the Build page from tablet, where it is also two columns).
// `tall`: what a column taller than the window does. "scroll" (the default) leaves it in the flow, so its bottom is
// never hidden. "hold" (the Build page, Chime, 30 Nov: "the elements on the left should be sticked while you scroll
// down to attribute") scrolls it with the page until its bottom is 24 px above the window's, then holds it there, so
// the picture, key stats and Share stay beside the attributes; scrolling back up brings its top back.
const GAP = 24; // px kept above and below the column

export function StickyColumn({
  className,
  testId,
  from = "desktop",
  tall = "scroll",
  children,
}: {
  className: string;
  testId?: string;
  from?: "tablet" | "desktop";
  tall?: "scroll" | "hold";
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // The column's sticky top in px, or null when it stays in the flow.
  const [top, setTop] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      const height = el.offsetHeight;
      if (height + GAP * 2 <= window.innerHeight) setTop(GAP);
      else setTop(tall === "hold" ? window.innerHeight - height - GAP : null);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    window.addEventListener("resize", check);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [tall]);
  // Written out in full so Tailwind finds each class. Below the width the column is static, so its top does nothing.
  const sticky = top === null ? "" : from === "tablet" ? "tablet:sticky" : "desktop:sticky";
  return (
    <div ref={ref} data-testid={testId} className={`${className} ${sticky}`} style={top === null ? undefined : { top }}>
      {children}
    </div>
  );
}
