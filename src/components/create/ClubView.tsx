"use client";

import { type ReactNode, useState } from "react";
import { SmallChip } from "@/components/ui/SmallChip";
import type { ArchetypeFile, PositionGroup } from "@/lib/content/types";
import type { ClubPage } from "@/lib/create/clubs";
import { byLine, documentCard, LINES } from "@/lib/create/views";
import { BuildTile, TILE_WIDTH, TileList } from "./BuildTile";
import { ClubCrest } from "./ClubCrest";
import { LockGlyph } from "./glyphs";

// A club page as its members see it (D-147; rebuilt 3 Dec on one reference Merlin picked, D-151: MLS's club page and
// roster on Mobbin, after Chime found the board's pictures "horrible" and asked for the best one).
// - The header is the club's, centred: "Private club page" with a padlock, the crest large over a glow made from the
//   crest itself (blurred), so every club's page takes its own colours with no colour stored; the name, the note, the
//   count and date, the owner's buttons, and a strip with how many builds each line has (Forwards 3, Midfielders 3…).
// - Then the builds by line (Forwards, Midfielders, Defenders, Goalkeepers), MLS's roster: a tall card per build
//   (BuildTile) with the face, the club's crest behind it, the name, positions, archetype and key stats; a sideways row
//   on a phone, a grid from a tablet up; line chips show one line. Each card's actions are the viewer's (Save for a
//   member, More for the owner). No pitch team sheet (D-150).
// The owner sees the same page with their tools around it (ClubOwner), so what they make is what members get.
// TODO(Chime): Figma has no club page frame; built from the site's tokens, type and the reference above.
const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
};

type HeaderPage = Pick<ClubPage, "name" | "note" | "logo" | "builds" | "updatedAt">;

export function ClubHeader({ page, file, children }: { page: HeaderPage; file?: ArchetypeFile; children?: ReactNode }) {
  const n = page.builds.length;
  const updated = day(page.updatedAt);
  const lines = file ? byLine(page.builds, (doc) => doc.archetype, file) : [];
  return (
    <header data-testid="club-header" className="relative isolate flex flex-col items-center overflow-hidden rounded-xl border border-border-subtle bg-bg-surface text-center">
      {page.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- the crest's own data: URL, blurred into the glow behind it
        <img aria-hidden="true" alt="" src={page.logo} className="absolute top-0 left-1/2 -z-1 aspect-square w-[160%] max-w-none -translate-x-1/2 -translate-y-1/4 rounded-full object-cover opacity-75 blur-3xl brightness-125 saturate-200 light:opacity-40 tablet:w-[110%] desktop:w-[80%]" />
      ) : (
        <div aria-hidden="true" className="absolute top-0 left-1/2 -z-1 aspect-square w-[120%] -translate-x-1/2 -translate-y-1/3 rounded-full bg-accent-fill opacity-15 blur-3xl tablet:w-[80%]" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-1 bg-linear-to-b from-transparent via-transparent to-bg-surface" />
      <div className="flex w-full flex-col items-center gap-5 px-5 pt-6 pb-7 tablet:px-10 tablet:pt-10 tablet:pb-9">
        <p data-testid="club-private" className="type-label flex items-center gap-1.5 rounded-full bg-bg-page/80 px-3 py-1.5 text-text-secondary ring-1 ring-border-subtle">
          <LockGlyph />
          Private club page
        </p>
        <ClubCrest name={page.name} logo={page.logo} size="showcase" className="shadow-[0_20px_48px_-16px_var(--color-system-backdrop)]" />
        <div className="flex max-w-full flex-col items-center gap-2">
          <h1 className="type-h1 max-w-full break-words text-text-primary uppercase desktop:type-display">{page.name}</h1>
          {page.note && <p className="type-body-lg max-w-140 whitespace-pre-line text-text-secondary">{page.note}</p>}
          <p data-testid="club-meta" className="type-caption text-text-muted">
            {[`${n} ${n === 1 ? "build" : "builds"}`, updated && `Updated ${updated}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        {/* The owner's buttons: on a phone the first full width, the others two to a row; one centred row from a tablet up. */}
        {children && <div className="grid w-full grid-cols-2 gap-2 *:w-full *:first:col-span-2 tablet:flex tablet:w-auto tablet:justify-center tablet:*:w-auto">{children}</div>}
      </div>
      {lines.length > 0 && (
        <dl data-testid="club-lines" className="grid w-full grid-cols-4 border-t border-system-divider">
          {LINES.map((line) => (
            <div key={line.group} className="flex flex-col-reverse items-center gap-0.5 px-1 py-3 [&+&]:border-l [&+&]:border-system-divider">
              <dt className="type-caption text-text-secondary">{line.label}</dt>
              <dd className="type-number-lg text-text-primary">{lines.find((l) => l.group === line.group)?.items.length ?? 0}</dd>
            </div>
          ))}
        </dl>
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
  /** The actions on build `index`'s card. */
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
        <section key={line.group} aria-labelledby={`line-${line.group}`} data-testid="club-line" className="flex flex-col gap-3">
          <h2 id={`line-${line.group}`} className="type-h3 flex items-baseline gap-2 text-text-primary uppercase">
            {line.label}
            <span className="type-caption text-text-muted tabular-nums">{line.items.length}</span>
          </h2>
          <TileList label={line.label}>
            {line.items.map(({ item: doc, index }) => {
              const card = documentCard(doc, file, href(index));
              const archetype = file.archetypes.find((a) => a.id === doc.archetype);
              return card && archetype ? (
                <BuildTile key={index} card={card} archetype={archetype} club={page} testId={`club-build-${index + 1}`} titleId={`club-build-${index + 1}-title`} actions={actions(index)} />
              ) : (
                <li
                  key={index}
                  data-testid={`club-build-${index + 1}`}
                  className={`type-body flex min-h-60 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-strong p-4 text-center text-text-secondary ${TILE_WIDTH}`}
                >
                  This build no longer loads.
                  {actions(index)}
                </li>
              );
            })}
          </TileList>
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
