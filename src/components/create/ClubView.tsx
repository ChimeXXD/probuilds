"use client";

import { type ReactNode, useEffect, useState } from "react";
import { SmallChip } from "@/components/ui/SmallChip";
import type { ArchetypeFile, PositionGroup } from "@/lib/content/types";
import type { ClubPage } from "@/lib/create/clubs";
import { byLine, documentCard, LINES } from "@/lib/create/views";
import { BuildRow, RowList } from "./BuildRow";
import { ClubCrest } from "./ClubCrest";
import { LockGlyph } from "./glyphs";

// A club page as its members see it (D-147; builds by line D-150; header redesigned 3 Dec at Chime's request to remove
// the blurred crest background wash and tighten the club dashboard structure).
// - The header is a framed club dossier on ProBuilds' own clean surfaces (no blurred logo gradient): a top status rail
//   with "Private club page" on the left and the build count / date on the right; a split main body with the crest,
//   club name and bio beside a recessed 2×2 squad breakdown on desktop (4-up strip on tablet, compact 2×2 on phone);
//   and a dedicated owner action bar at the foot when managing the page.
// - Then the builds by line: one card per line (Forwards, Midfielders, Defenders, Goalkeepers), a row per build
//   (BuildRow) with its positions, archetype and key stats, and line chips to show one line.
// The owner sees the same page with their tools around it (ClubOwner), so what they make is what members get.
// TODO(Chime): Figma has no club page frame; built from the site's tokens and typography.
const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
};

type HeaderPage = Pick<ClubPage, "name" | "note" | "logo" | "builds" | "updatedAt">;

// Hairline dividers for the 4 squad-line cells across phone (2×2), tablet (4×1) and desktop (2×2).
const LINE_CELL_BORDER = [
  "",
  "border-l border-system-divider",
  "border-t border-system-divider tablet:border-t-0 tablet:border-l desktop:border-t desktop:border-l-0",
  "border-t border-l border-system-divider tablet:border-t-0 desktop:border-t",
] as const;

export function ClubHeader({ page, file, children }: { page: HeaderPage; file?: ArchetypeFile; children?: ReactNode }) {
  // The tab and history name the club, not "Club page" (combined audit, 4 Dec); the static page can't know it.
  useEffect(() => {
    const before = document.title;
    document.title = `${page.name} · ProBuilds`;
    return () => {
      document.title = before;
    };
  }, [page.name]);
  const n = page.builds.length;
  const updated = day(page.updatedAt);
  const lines = file ? byLine(page.builds, (doc) => doc.archetype, file) : [];
  return (
    <header data-testid="club-header" className="overflow-hidden rounded-xl border border-border-strong/55 bg-bg-surface shadow-elevation-1">
      {/* Top status rail: privacy indicator on the left, squad total and freshness on the right. */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-system-divider bg-bg-page/55 px-5 py-3 tablet:px-7 desktop:px-8">
        <p data-testid="club-private" className="type-overline flex items-center gap-1.5 text-text-secondary">
          <LockGlyph size={14} />
          Private club page
        </p>
        <p data-testid="club-meta" className="type-caption text-text-muted tabular-nums">
          {[`${n} ${n === 1 ? "build" : "builds"}`, updated && `Updated ${updated}`].filter(Boolean).join(" · ")}
        </p>
      </div>

      {/* Main dossier split: club identity on the left, recessed squad breakdown on the right on desktop. */}
      <div className="flex flex-col desktop:flex-row">
        <div
          className={`grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] content-center gap-x-4 gap-y-4 p-5 tablet:gap-x-6 tablet:gap-y-2 tablet:p-7 desktop:gap-x-7 desktop:p-8 ${
            page.note ? "items-center tablet:items-start" : "items-center"
          }`}
        >
          <ClubCrest name={page.name} logo={page.logo} size="hero" className="shadow-elevation-2 ring-1 ring-border-strong/50 tablet:row-span-2" />
          <h1 className="type-h1 min-w-0 break-words text-text-primary uppercase">{page.name}</h1>
          {page.note && <p className="type-body col-span-2 max-w-145 whitespace-pre-line text-text-secondary tablet:col-span-1 tablet:col-start-2">{page.note}</p>}
        </div>

        {lines.length > 0 && (
          // A list, not a <dl>: each count sits in its own row with a bar, which a <dl> may not hold (combined audit,
          // 4 Dec: axe's definition-list rule). role="list": Safari drops a list's role once its markers are styled away.
          <ul
            role="list"
            aria-label="Builds by line"
            data-testid="club-lines"
            className="grid shrink-0 grid-cols-2 border-t border-system-divider bg-bg-page/55 tablet:grid-cols-4 desktop:w-90 desktop:grid-cols-2 desktop:grid-rows-2 desktop:border-t-0 desktop:border-l"
          >
            {LINES.map((line, i) => {
              const count = lines.find((l) => l.group === line.group)?.items.length ?? 0;
              const share = n > 0 ? Math.round((count / n) * 100) : 0;
              return (
                <li key={line.group} className={`flex flex-col justify-center gap-2 px-4 py-3 tablet:px-5 tablet:py-4 ${LINE_CELL_BORDER[i]}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="type-caption text-text-secondary">{line.label}</span>
                    <span className={`type-number-md tablet:type-number-lg leading-none ${count > 0 ? "text-text-primary" : "text-text-muted"}`}>{count}</span>
                  </div>
                  <span aria-hidden="true" className="block h-1 w-full overflow-hidden rounded-full bg-border-subtle">
                    <span className="block h-full rounded-full bg-status-success" style={{ width: `${share}%` }} />
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Owner action bar: kept in its own footer rail so controls never crowd the club identity. */}
      {children && (
        <div className="border-t border-system-divider bg-bg-surface px-5 py-3.5 tablet:px-7 desktop:px-8">
          <div className="grid grid-cols-2 gap-2 *:w-full *:first:col-span-2 tablet:flex tablet:flex-wrap tablet:items-center tablet:gap-2.5 tablet:*:w-auto">{children}</div>
        </div>
      )}
    </header>
  );
}

export function ClubBuilds({
  page,
  file,
  actions,
  extra,
}: {
  page: ClubPage;
  file: ArchetypeFile;
  /** The actions on build `index`'s row. */
  actions: (index: number) => ReactNode;
  /** Under the lines: the owner's Add a build. */
  extra?: ReactNode;
}) {
  const [show, setShow] = useState<PositionGroup | "all">("all");
  const lines = byLine(page.builds, (doc) => doc.archetype, file);
  const href = (index: number) => `/c/${page.slug}/${index + 1}`;
  const shown = show === "all" ? lines : lines.filter((l) => l.group === show);
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {lines.length > 1 && (
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
          <SmallChip testId="club-line-chip" label={`All ${page.builds.length}`} pressed={show === "all"} onPress={() => setShow("all")} />
          {lines.map((l) => (
            <SmallChip key={l.group} testId="club-line-chip" label={`${l.label} ${l.items.length}`} pressed={show === l.group} onPress={() => setShow(l.group)} />
          ))}
        </div>
      )}
      {shown.map((line) => (
        <section key={line.group} aria-labelledby={`line-${line.group}`} data-testid="club-line" className="flex flex-col gap-2.5">
          {/* A section heading over its 22 px build titles, one step up (combined audit, 4 Dec: both were 22 px). */}
          <h2 id={`line-${line.group}`} className="type-h3 flex items-baseline gap-2 text-text-primary">
            {line.label}
            <span className="sr-only">, </span>
            <span className="type-caption text-text-muted tabular-nums">{line.items.length}</span>
          </h2>
          <RowList>
            {line.items.map(({ item: doc, index }) => {
              const card = documentCard(doc, file, href(index));
              const archetype = file.archetypes.find((a) => a.id === doc.archetype);
              return card && archetype ? (
                <BuildRow key={index} card={card} archetype={archetype} testId={`club-build-${index + 1}`} titleId={`club-build-${index + 1}-title`} actions={actions(index)} />
              ) : (
                <li key={index} data-testid={`club-build-${index + 1}`} className="type-body flex items-center justify-between gap-3 p-4 text-text-secondary">
                  This build no longer loads.
                  {actions(index)}
                </li>
              );
            })}
          </RowList>
        </section>
      ))}
      {extra}
    </div>
  );
}

export const CLUB_MAIN = "mx-auto flex w-full flex-col gap-8 px-5 pt-8 pb-16 tablet:px-10 tablet:pt-12 tablet:pb-30 desktop:max-w-(--layout-content-max) desktop:px-0";

export const PRIVATE_NOTE = "Private: only people with this link can see it. Builds made by players, not checked by ProBuilds.";

/** The Builds pages' gradient behind a club page. PageGround can't draw it: the page is built at /c, so the server and
 * the browser (at /c/<slug>) would disagree about the path. */
export const ClubGround = () => <div aria-hidden="true" data-testid="page-ground" className="page-ground pointer-events-none fixed inset-0 -z-1" />;
