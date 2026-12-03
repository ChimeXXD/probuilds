import Link from "next/link";
import type { ReactNode } from "react";
import { POSITION } from "@/components/builds/BuildCard";
import { Emblem } from "@/components/builds/Emblem";
import type { BuildPreviewView } from "@/lib/build-preview";

// One build as a squad row, in My builds (Chime, 3 Dec: the club page and My builds were "AI slop"; Mobbin: FotMob's and theScore's
// squad lists, NYT's Saved list). The face with the archetype's emblem on its corner, the name (H4), position chips
// and the level line, a small line under it (when it was saved), the six key stats, and the row's own actions on the
// right. The whole row opens the build; the actions sit above that link. In a narrow list the stats go under the name;
// in a list 672 px or wider (a container query, so it follows the list, not the window) they sit in the row. A club
// page shows its builds as tall cards instead (BuildTile, D-151).
const GRID =
  "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3 [grid-template-areas:'info_actions'_'stats_stats'] @2xl:grid-cols-[minmax(0,1fr)_auto_auto] @2xl:items-center @2xl:gap-x-6 @2xl:[grid-template-areas:'info_stats_actions']";

export function BuildRow({
  card,
  archetype,
  testId,
  titleId,
  sub,
  actions,
}: {
  card: BuildPreviewView;
  archetype: { id: string; name: string };
  testId: string;
  /** Unique on the page: the row's link is named by its title. */
  titleId: string;
  sub?: string;
  actions?: ReactNode;
}) {
  const stats = card.keyStats.some((s) => s.value !== "—") ? card.keyStats : [];
  return (
    <li data-testid={testId} className={`relative px-4 py-3.5 transition-colors duration-(--dur-fast) has-[>a:hover]:bg-hover-fill tablet:px-5 ${GRID}`}>
      <Link href={card.href} prefetch={false} aria-labelledby={titleId} className="absolute inset-0 z-1" />
      <div className="flex min-w-0 items-center gap-3.5 [grid-area:info]">
        <div className="relative size-14 shrink-0">
          <div className="size-full overflow-hidden rounded-md">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export; the ProBuilds mannequin or a sized face */}
            <img src={card.picture?.src ?? "/art/probuilds-face.svg"} alt="" width={56} height={56} className="size-full object-cover" />
          </div>
          <span className="absolute -right-1.5 -bottom-1.5 flex size-7 items-center justify-center rounded-full bg-bg-page ring-1 ring-border-subtle">
            <Emblem id={archetype.id} className="size-5" />
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 id={titleId} className="type-h4 line-clamp-2 break-words text-text-primary uppercase">
            {card.title}
          </h3>
          <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
            {card.positions.map((p) => (
              <span key={p} className={`type-caption rounded-xs px-1.5 py-px ${POSITION}`}>
                {p}
              </span>
            ))}
            <span className="type-caption text-text-secondary">{archetype.name}</span>
          </div>
          <p className="type-caption text-text-muted">{[card.line, sub].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      {stats.length > 0 && (
        <dl data-testid="row-stats" className="grid grid-cols-6 gap-1 [grid-area:stats] @2xl:w-72">
          {stats.map((s) => (
            <div key={s.code} className="flex flex-col items-center @2xl:items-start">
              <dt className="type-caption text-text-muted">{s.code}</dt>
              <dd className="type-number-md text-text-primary">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {actions && <div className="relative z-2 flex items-center gap-1 self-start [grid-area:actions] @2xl:self-center">{actions}</div>}
    </li>
  );
}

/** A list of rows on one surface, a hairline between rows (FotMob's grouped squad cards). */
export function RowList({ children, label, testId }: { children: ReactNode; label?: string; testId?: string }) {
  return (
    <ul aria-label={label} data-testid={testId} className="@container rounded-lg border border-border-subtle bg-bg-surface [&>li:first-child]:rounded-t-lg [&>li:last-child]:rounded-b-lg [&>li+li]:border-t [&>li+li]:border-system-divider">
      {children}
    </ul>
  );
}
