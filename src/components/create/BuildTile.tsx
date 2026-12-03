import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { POSITION } from "@/components/builds/BuildCard";
import { Emblem } from "@/components/builds/Emblem";
import type { BuildPreviewView } from "@/lib/build-preview";
import { initials } from "./ClubCrest";

// One build on a club page as a tall card (D-151, Chime 3 Dec: "select the one you think is best and build something
// off it"; Mobbin: MLS's club roster, a sideways row of tall player cards per line with the club's crest behind each
// face). The card takes the club's colours from its crest, blurred into the card's ground (no colour is stored), with
// the crest itself faint behind the face. The face is the build's own photo (D-150), filling the picture, or the
// ProBuilds mannequin cut out so the club shows around it. The name, positions and archetype sit at the foot of the
// picture, where it fades into the card; the six key stats under it. The whole card opens the build; the actions
// (Save for a member, More for the owner) sit above that link, top right, on a small ground so they read over a photo.

/** The mannequin with no ground of its own (public/art/probuilds-face.svg without its square). */
export const MANNEQUIN_CUTOUT = "/art/probuilds-face-cutout.svg";

/** A card in a line: a fixed width in the phone's sideways row, the grid's column from a tablet up. */
export const TILE_WIDTH = "w-40 shrink-0 snap-start tablet:w-auto";

type Club = { name: string; logo: string };

/** The club's ground and its crest behind the face. */
function ClubBehind({ club }: { club: Club }) {
  const crest: CSSProperties | undefined = club.logo ? { backgroundImage: `url("${club.logo}")` } : undefined;
  return club.logo ? (
    <>
      <div aria-hidden="true" className="absolute -inset-1/4 -z-2 bg-cover bg-center opacity-80 blur-2xl brightness-125 saturate-200 light:opacity-50" style={crest} />
      <div aria-hidden="true" className="absolute inset-x-[10%] top-[7%] -z-1 aspect-square rounded-full bg-cover bg-center opacity-25" style={crest} />
    </>
  ) : (
    <>
      <div aria-hidden="true" className="absolute inset-0 -z-2 bg-accent-fill opacity-15" />
      <span aria-hidden="true" className="absolute inset-x-0 top-[12%] -z-1 text-center font-display text-[96px] leading-none font-extrabold text-text-primary opacity-10">
        {initials(club.name)}
      </span>
    </>
  );
}

export function BuildTile({
  card,
  archetype,
  club,
  testId,
  titleId,
  actions,
}: {
  card: BuildPreviewView;
  archetype: { id: string; name: string };
  club: Club;
  testId: string;
  /** Unique on the page: the card's link is named by its title. */
  titleId: string;
  actions?: ReactNode;
}) {
  const stats = card.keyStats.some((s) => s.value !== "—") ? card.keyStats : [];
  return (
    <li
      data-testid={testId}
      className={`relative flex flex-col overflow-hidden rounded-lg border border-border-subtle bg-bg-surface transition-[border-color,scale] duration-(--dur-fast) ease-(--ease-out) has-[>a:hover]:border-border-strong has-[>a:active]:scale-[0.98] motion-reduce:has-[>a:active]:scale-100 ${TILE_WIDTH}`}
    >
      <Link href={card.href} prefetch={false} aria-labelledby={titleId} className="absolute inset-0 z-1 rounded-lg" />
      <div className="relative isolate aspect-4/5 overflow-hidden bg-bg-raised">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export; the build's photo (a data: URL) or the mannequin */}
        <img
          src={card.picture?.src ?? MANNEQUIN_CUTOUT}
          alt=""
          width={160}
          height={card.picture ? 200 : 160}
          className={card.picture ? "absolute inset-0 size-full object-cover object-[50%_20%]" : "absolute inset-x-0 bottom-0 h-auto w-full"}
        />
        <ClubBehind club={club} />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-bg-surface via-bg-surface/75 to-transparent" />
        <span className="absolute top-2 left-2 flex size-8 items-center justify-center rounded-full bg-bg-page/80 ring-1 ring-border-subtle">
          <Emblem id={archetype.id} className="size-5" />
        </span>
      </div>
      <div className="relative -mt-16 flex flex-col gap-1.5 px-3 pb-3">
        <h3 id={titleId} className="line-clamp-2 font-display text-h4 font-extrabold break-words text-text-primary uppercase">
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
      </div>
      {stats.length > 0 && (
        <dl data-testid="tile-stats" className="mx-3 mt-auto grid grid-cols-3 gap-x-2 gap-y-2 border-t border-system-divider pt-2.5 pb-3">
          {stats.map((s) => (
            <div key={s.code} className="flex flex-col">
              <dt className="type-caption text-text-muted">{s.code}</dt>
              <dd className="type-number-md text-text-primary">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {actions && <div className="absolute top-2 right-2 z-2 flex items-center rounded-full bg-bg-page/80">{actions}</div>}
    </li>
  );
}

/** A line's cards: a sideways row on a phone, edge to edge so the next card peeks in; a grid from a tablet up. */
export function TileList({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul
      aria-label={label}
      className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] tablet:mx-0 tablet:grid tablet:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] tablet:gap-4 tablet:overflow-visible tablet:px-0 tablet:pb-0 desktop:grid-cols-[repeat(auto-fill,minmax(13.5rem,1fr))] desktop:gap-5"
    >
      {children}
    </ul>
  );
}
