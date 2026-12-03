import type { ReactNode } from "react";
import { BuildPreviewCard } from "@/components/ui/BuildPreviewCard";
import type { ArchetypeFile } from "@/lib/content/types";
import type { ClubPage } from "@/lib/create/clubs";
import { byLine, documentCard } from "@/lib/create/views";
import { ClubCrest } from "./ClubCrest";

// A club page as its members see it (D-147, Chime 3 Dec: "make it custom", "not just a form"): a header with the
// club's crest (its logo, or its initials), name, note and count, then its builds as a team sheet, front to back
// (Forwards, Midfielders, Defenders, Goalkeepers), each a build card with what the viewer can do under it. The owner
// sees the same page with their tools around it (ClubOwner), so what they make is what members get.
// TODO(Chime): Figma has no club page frame; it uses the build cards, surfaces and type of the Builds pages.
const day = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
};

export function ClubHeader({ page, children }: { page: Pick<ClubPage, "name" | "note" | "logo" | "builds" | "updatedAt">; children?: ReactNode }) {
  const n = page.builds.length;
  const updated = day(page.updatedAt);
  return (
    <header data-testid="club-header" className="flex flex-col gap-5 rounded-xl border border-border-subtle bg-bg-surface p-5 tablet:flex-row tablet:items-center tablet:gap-8 tablet:p-8">
      <ClubCrest name={page.name} logo={page.logo} size="large" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <span className="type-label pill bg-bg-raised py-[3px] [--pill-h:26px] [--pill-x:10px] text-text-primary">Private club page</span>
        <h1 className="type-h1 max-w-full break-words text-text-primary uppercase">{page.name}</h1>
        {page.note && <p className="type-body-lg max-w-160 whitespace-pre-line text-text-secondary">{page.note}</p>}
        <p data-testid="club-meta" className="type-caption text-text-muted">
          {[`${n} ${n === 1 ? "build" : "builds"}`, updated && `Updated ${updated}`].filter(Boolean).join(" · ")}
        </p>
      </div>
      {children}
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
  /** What goes under build `index`'s card. */
  actions: (index: number) => ReactNode;
  /** Under the lines: the owner's Add a build. */
  extra?: ReactNode;
}) {
  const lines = byLine(page.builds, (doc) => doc.archetype, file);
  return (
    <div className="flex flex-col gap-8">
      {lines.map((line) => (
        <section key={line.group} aria-labelledby={`line-${line.group}`} data-testid="club-line" className="flex flex-col gap-3">
          <h2 id={`line-${line.group}`} className="type-h4 flex items-baseline gap-2 text-text-primary">
            {line.label}
            <span className="type-caption text-text-muted tabular-nums">{line.items.length}</span>
          </h2>
          <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
            {line.items.map(({ item: doc, index }) => {
              const card = documentCard(doc, file, `/c/${page.slug}/${index + 1}`);
              return (
                <li key={index} data-testid="club-build" className="flex flex-col gap-2">
                  {card ? (
                    <BuildPreviewCard build={card} testId={`club-build-${index + 1}`} />
                  ) : (
                    <p className="type-body rounded-lg border border-border-subtle bg-bg-surface p-4 text-text-secondary">This build no longer loads.</p>
                  )}
                  {actions(index)}
                </li>
              );
            })}
          </ul>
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
