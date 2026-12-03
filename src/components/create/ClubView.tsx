"use client";

import { type ReactNode, useState } from "react";
import { SmallChip } from "@/components/ui/SmallChip";
import type { ArchetypeFile, PositionGroup } from "@/lib/content/types";
import type { ClubPage } from "@/lib/create/clubs";
import { byLine, documentCard, LINES } from "@/lib/create/views";
import { BuildRow, RowList } from "./BuildRow";
import { ClubCrest } from "./ClubCrest";
import { ClubPitch, type PitchSpot } from "./ClubPitch";
import { LockGlyph } from "./glyphs";

// A club page as its members see it (D-147; redesigned 3 Dec from Chime's "way generic… AI slop" and Mobbin's team
// pages: FotMob's club header and squad list, MLS's roster pitch, Hypelist's private-list header).
// - The header is the club's: its crest large, over a wash made from the crest itself (blurred), so every club's page
//   takes its own colours with no colour stored; "Private club page" with a padlock, the name, the note, the count
//   and date, and a strip with how many builds each line has (Forwards 3, Midfielders 3…).
// - Then the team sheet: the builds on a pitch at their positions (ClubPitch), beside the squad list on a computer and
//   above it on a phone. The list is FotMob's: one card per line, a row per build (BuildRow), with line chips to show
//   one line. Each row's actions are the viewer's (Save for a member, More for the owner).
// The owner sees the same page with their tools around it (ClubOwner), so what they make is what members get.
// TODO(Chime): Figma has no club page frame; built from the site's tokens, type and the references above.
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
    <header data-testid="club-header" className="relative isolate overflow-hidden rounded-xl border border-border-subtle bg-bg-surface">
      {page.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- the crest's own data: URL, blurred into the header's wash
        <img aria-hidden="true" alt="" src={page.logo} className="absolute inset-0 -z-1 size-full scale-125 object-cover opacity-45 blur-3xl" />
      ) : (
        <div aria-hidden="true" className="absolute -top-1/2 left-0 -z-1 size-full rounded-full bg-accent-fill opacity-10 blur-3xl" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-1 bg-linear-to-b from-transparent via-transparent to-bg-surface" />
      <div className="flex flex-col gap-5 p-5 pt-7 tablet:flex-row tablet:items-end tablet:gap-8 tablet:p-8 tablet:pt-12">
        <ClubCrest name={page.name} logo={page.logo} size="hero" className="shadow-[0_12px_32px_-12px_var(--color-system-backdrop)]" />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <p data-testid="club-private" className="type-label flex items-center gap-1.5 text-text-secondary">
            <LockGlyph />
            Private club page
          </p>
          <h1 className="type-h1 max-w-full break-words text-text-primary uppercase">{page.name}</h1>
          {page.note && <p className="type-body-lg max-w-160 whitespace-pre-line text-text-secondary">{page.note}</p>}
          <p data-testid="club-meta" className="type-caption text-text-muted">
            {[`${n} ${n === 1 ? "build" : "builds"}`, updated && `Updated ${updated}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        {/* The owner's buttons: on a phone the first full width, the others two to a row; a column on a tablet; a row on a computer. */}
        {children && (
          <div className="grid grid-cols-2 gap-2 *:w-full *:first:col-span-2 tablet:flex tablet:shrink-0 tablet:flex-col tablet:*:w-auto desktop:flex-row">{children}</div>
        )}
      </div>
      {lines.length > 0 && (
        <dl data-testid="club-lines" className="grid grid-cols-4 border-t border-system-divider">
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
  /** The actions on build `index`'s row. */
  actions: (index: number) => ReactNode;
  /** Under the lines: the owner's Add a build. */
  extra?: ReactNode;
}) {
  const [show, setShow] = useState<PositionGroup | "all">("all");
  const lines = byLine(page.builds, (doc) => doc.archetype, file);
  const href = (index: number) => `/c/${page.slug}/${index + 1}`;
  const spots: PitchSpot[] = page.builds.flatMap((doc, index) => {
    const card = documentCard(doc, file, href(index));
    return card ? [{ index, position: card.positions[0] ?? "CM", archetype: String(doc.archetype), title: card.title, href: card.href }] : [];
  });
  const shown = show === "all" ? lines : lines.filter((l) => l.group === show);
  return (
    <div className="flex flex-col gap-6 tablet:grid tablet:grid-cols-[300px_minmax(0,1fr)] tablet:items-start tablet:gap-8 desktop:grid-cols-[380px_minmax(0,1fr)] desktop:gap-10">
      {spots.length > 0 && (
        <section aria-labelledby="club-sheet" className="flex flex-col gap-3 tablet:sticky tablet:top-24">
          <h2 id="club-sheet" className="type-h4 text-text-primary">
            Team sheet
          </h2>
          <ClubPitch spots={spots} />
        </section>
      )}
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
            <h2 id={`line-${line.group}`} className="type-h4 flex items-baseline gap-2 text-text-primary">
              {line.label}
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
    </div>
  );
}

export const CLUB_MAIN = "mx-auto flex w-full flex-col gap-8 px-5 pt-8 pb-16 tablet:px-10 tablet:pt-12 tablet:pb-30 desktop:max-w-(--layout-content-max) desktop:px-0";

export const PRIVATE_NOTE = "Private: only people with this link can see it. Builds made by players, not checked by ProBuilds.";

/** The Builds pages' gradient behind a club page. PageGround can't draw it: the page is built at /c, so the server and
 * the browser (at /c/<slug>) would disagree about the path. */
export const ClubGround = () => <div aria-hidden="true" data-testid="page-ground" className="page-ground pointer-events-none fixed inset-0 -z-1" />;
