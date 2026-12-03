"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { chipClass, FilterChipGhost } from "@/components/ui/FilterChip";
import { PillRow } from "@/components/ui/PillRow";
import { isCurrent } from "@/lib/nav";
import { createTabs, NEW_BUILD } from "@/lib/create-tabs";

// Create's tabs at the top (D-146, after D-121 (5)'s Submit tabs): New build (/create), My builds (/create/builds) and,
// with the database, Club pages (/create/clubs). They are links, one page each, in the Chip look (Figma Chip 200:337, Size=medium) with the site's
// one sliding pill (PillRow, motion-bookmarks #6), which starts on the tap, as the bottom nav's does, rather than when
// the next page arrives. Between the two tabs the bar holds still while the page under it slides (its own
// View Transition group, page-tabs, in globals.css). Each flow's own content is unchanged below it. Under 390 px the
// chips are 8 px in at the sides, not 16, and 6 px apart, so the three fit on one row at 360 with room to spare (at
// 12 px they took 315 of 320 px on a Mac and wrapped with Linux's wider text).
// TODO(Chime): Figma draws no tab bar yet; its spacing (16 px above, 24 px from tablet) is ours, to mirror.
export function CreateTabs({ clubs }: { clubs: boolean }) {
  const tabs = createTabs(clubs);
  const pathname = usePathname();
  const [tapped, setTapped] = useState<{ href: string; from: string } | null>(null);
  if (tapped && tapped.from !== pathname) setTapped(null);
  const at = (href: string) => (tapped ? tapped.href === href : current(href, pathname));
  const selected = tabs.findIndex((t) => at(t.href));
  return (
    <nav
      aria-label="Create"
      data-testid="create-tabs"
      data-page-tabs=""
      className="px-5 pt-4 tablet:px-10 tablet:pt-6 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0"
    >
      <PillRow
        selected={selected === -1 ? null : selected}
        className="flex flex-wrap gap-2 max-[389px]:gap-1.5 max-[389px]:[&_.pill]:[--pill-x:8px]"
        chips={(pill) =>
          tabs.map((t) => {
            const here = current(t.href, pathname);
            return (
              <Link
                key={t.href}
                href={t.href}
                data-testid="create-tab"
                aria-current={here ? "page" : undefined}
                onClick={(e) => {
                  // A new tab or window (or a link Next won't follow) leaves this page, and its pill, where they are.
                  if (here || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  setTapped({ href: t.href, from: pathname });
                }}
                className={chipClass(at(t.href) && !pill)}
              >
                {t.label}
              </Link>
            );
          })
        }
        ghosts={tabs.map((t) => (
          <FilterChipGhost key={t.href} label={t.label} />
        ))}
      />
    </nav>
  );
}

/** "/create" is current only on itself; the other tabs on themselves and the pages under them. */
function current(href: string, pathname: string) {
  return href === NEW_BUILD.href ? pathname.replace(/\/+$/, "") === NEW_BUILD.href : isCurrent(href, pathname);
}
