import Link from "next/link";
import { Emblem } from "@/components/builds/Emblem";
import { Icon } from "@/components/shell/Icon";
import { DraftTag } from "@/components/ui/DraftTag";
import { STATE_TRANSITION } from "@/components/ui/interaction";
import type { FaceCardView } from "@/lib/faces";

// Three directions for the Faces library (Chime, 29 Nov: "this section just looks dry… spice it up", four across on
// desktop; D-135). Preview only, picked with ?look=a|b|c until Chime chooses one, then the other two go. References:
// A, Magnific's genre wall and Disney+'s poster rows (the name on the picture); B, ElevenLabs' Explore and Reddit's
// collectibles (one face in the spotlight above the grid); C, Leonardo's and fal's model cards (a framed card with chips
// on the picture and a line of facts under it). No gradients or textures (Chime's no-slop notes): text sits on solid
// bands. Hover (pointer only, D-121 (1)): the picture eases 3 % larger in its frame; press 0.98.
export type FaceLook = "a" | "b" | "c" | "d";
export const FACE_LOOKS: readonly { look: FaceLook; label: string }[] = [
  { look: "d", label: "D · Grid" },
  { look: "a", label: "A · Posters" },
  { look: "b", label: "B · Spotlight" },
  { look: "c", label: "C · Cards" },
];

const ZOOM =
  "absolute inset-0 size-full object-cover transition-[scale] duration-(--dur-base) ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:group-hover:scale-100";
const PRESS = "group-active:scale-[0.98] motion-reduce:group-active:scale-100";

// `eager`: the first row, loaded at once; only the library's first card is fetched first (its LCP, audit #17).
function Picture({ card, eager, className }: { card: FaceCardView; eager: boolean | "first"; className: string }) {
  return card.picture ? (
    // eslint-disable-next-line @next/next/no-img-element -- static export; our own sized capture
    <img
      src={card.picture.src}
      alt=""
      width={360}
      height={450}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager === "first" ? "high" : "auto"}
      decoding="async"
      className={`${ZOOM} ${className}`}
    />
  ) : (
    <span aria-hidden="true" className="type-caption absolute inset-0 flex items-center justify-center text-text-muted">
      In-game screenshot
    </span>
  );
}

/** The "360°" chip: on a face you can turn on its page. `compact`: the icon alone on a phone, where it shares the row. */
function Turns({ compact = false }: { compact?: boolean }) {
  return (
    <span className="type-caption flex items-center gap-1 rounded-full bg-bg-page/85 px-2 py-0.5 text-text-primary">
      <Icon name="rotate-360" size={14} />
      <span className={compact ? "sr-only tablet:not-sr-only" : ""}>360°</span>
    </span>
  );
}

const facts = (card: FaceCardView) => `${card.steps} steps`;

/** A: the poster. The picture fills the card; the kind and name sit on a solid band across its foot. */
export function PosterCard({ card, place, eager }: { card: FaceCardView; place: number; eager: boolean | "first" }) {
  return (
    <li data-flip={card.id}>
      <Link href={card.href} prefetch={false} data-testid={`face-card-${place}`} className={`group block ${STATE_TRANSITION} ${PRESS}`}>
        <div data-testid="face-picture" className="relative aspect-[4/5] overflow-hidden rounded-lg border border-border-subtle bg-bg-surface group-hover:border-border-strong">
          <Picture card={card} eager={eager} className="" />
          <span className="absolute top-3 right-3 flex gap-1.5">
            {card.draft && !card.sample && <DraftTag />}
            {card.turns && <Turns />}
          </span>
          {/* On a phone's two narrow columns the band keeps to the label size, so it covers the chin, not the face. */}
          <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-bg-page/90 px-2.5 py-2 tablet:px-3.5 tablet:py-3">
            <span className="type-caption flex gap-1 text-text-muted">
              <span>{card.kindLabel}</span>
              <span className="hidden tablet:inline">{`· ${facts(card)}`}</span>
            </span>
            <h2 className="type-label break-words text-text-primary uppercase tablet:type-h4">{card.title}</h2>
          </span>
        </div>
      </Link>
    </li>
  );
}

/**
 * B: the spotlight. The first face spans two columns and two rows (from tablet) with its name large and a Start
 * button; the rest are the library's cards with their facts under the name.
 */
export function SpotlightCard({ card, place, eager, featured }: { card: FaceCardView; place: number; eager: boolean | "first"; featured: boolean }) {
  if (featured)
    return (
      <li data-flip={card.id} className="col-span-2 tablet:row-span-2">
        <Link href={card.href} prefetch={false} data-testid={`face-card-${place}`} className={`group flex h-full flex-col overflow-hidden rounded-lg bg-bg-surface ${STATE_TRANSITION} ${PRESS}`}>
          <div data-testid="face-picture" className="relative aspect-[4/3] overflow-hidden tablet:aspect-auto tablet:flex-1">
            <Picture card={card} eager={eager} className="object-top" />
            <span className="absolute top-3 right-3 flex gap-1.5">
              {card.draft && !card.sample && <DraftTag />}
              {card.turns && <Turns />}
            </span>
          </div>
          <div className="flex items-end justify-between gap-4 p-4 tablet:p-5">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="type-caption text-text-secondary">{`In the spotlight · ${card.kindLabel}`}</span>
              <h2 className="type-h2 break-words text-text-primary uppercase">{card.title}</h2>
              <span className="type-caption text-text-muted">{`${facts(card)} · pairs with ${card.archetype.name}`}</span>
            </div>
            <span className="type-button-sm flex h-9 shrink-0 items-center gap-1.5 rounded-sm bg-accent-fill px-4 text-accent-on-fill">
              Start
              <Icon name="arrow-right" size={16} />
            </span>
          </div>
        </Link>
      </li>
    );
  return (
    <li data-flip={card.id}>
      <Link href={card.href} prefetch={false} data-testid={`face-card-${place}`} className="group flex flex-col gap-2.5">
        <div data-testid="face-picture" className={`relative aspect-[4/5] overflow-hidden rounded-md border border-border-subtle bg-bg-surface group-hover:border-border-strong ${STATE_TRANSITION} ${PRESS}`}>
          <Picture card={card} eager={eager} className="" />
          <span className="absolute top-2.5 right-2.5 flex gap-1.5">
            {card.draft && !card.sample && <DraftTag />}
            {card.turns && <Turns />}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="type-caption text-text-muted">{card.kindLabel}</span>
          <h2 className="type-label break-words text-text-primary">{card.title}</h2>
          <span className="type-caption text-text-muted">{facts(card)}</span>
        </div>
      </Link>
    </li>
  );
}

/** C: the card. A framed surface; the kind and 360° as chips on the picture; under it the name and its build's archetype. */
export function CollectibleCard({ card, place, eager }: { card: FaceCardView; place: number; eager: boolean | "first" }) {
  return (
    <li data-flip={card.id}>
      <Link
        href={card.href}
        prefetch={false}
        data-testid={`face-card-${place}`}
        className={`group flex h-full flex-col gap-3 rounded-lg border border-border-subtle bg-bg-surface p-2 pb-3.5 hover:border-border-strong hover:bg-hover-fill ${STATE_TRANSITION} ${PRESS}`}
      >
        <div data-testid="face-picture" className="relative aspect-[4/5] overflow-hidden rounded-md bg-bg-raised">
          <Picture card={card} eager={eager} className="" />
          <span className="absolute top-2 left-2 flex gap-1.5">
            <span className="type-caption rounded-full bg-bg-page/85 px-2 py-0.5 text-text-primary">{card.kindLabel}</span>
            {card.draft && !card.sample && <DraftTag />}
          </span>
          {card.turns && (
            <span className="absolute top-2 right-2 flex">
              <Turns compact />
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1.5 px-1.5">
          <h2 className="type-label break-words text-text-primary uppercase tablet:type-h4">{card.title}</h2>
          <span className="type-caption flex items-center gap-1.5 text-text-secondary">
            <Emblem id={card.archetype.id} className="size-4 shrink-0" />
            {card.archetype.name}
            <span className="-ml-0.5 hidden tablet:inline">{`build · ${facts(card)}`}</span>
          </span>
        </div>
      </Link>
    </li>
  );
}

/**
 * D: the grid (Chime, 30 Nov, from the landing drafts: "not mad at it, but it can be refined"). Each face in a cell of a
 * hairline grid, the landing's frame; the picture fills the card's top, and the kind and name sit on a solid plate
 * that rises just into its foot, over the shoulders, so it never covers the face (no fade or blur behind the words). No 360° chip here: a card can't
 * turn, so the chip is kept for the face's page, where the picture does (Chime, 30 Nov).
 */
export function GridCard({ card, place, eager }: { card: FaceCardView; place: number; eager: boolean | "first" }) {
  return (
    <li data-flip={card.id} className="flex border-r border-b border-border-subtle p-2 tablet:p-3 desktop:p-4">
      <Link href={card.href} prefetch={false} data-testid={`face-card-${place}`} className={`group flex w-full ${STATE_TRANSITION} ${PRESS}`}>
        <div className="relative flex w-full flex-col overflow-hidden rounded-md bg-bg-surface">
          <div data-testid="face-picture" className="relative aspect-[4/5] overflow-hidden">
            <Picture card={card} eager={eager} className="" />
            {card.draft && !card.sample && (
              <span className="absolute top-3 right-3 flex">
                <DraftTag />
              </span>
            )}
          </div>
          {/* The plate rises 20 px into the picture, over the shoulders, never the face; a row's plates share one height. */}
          <span className="relative mx-2 -mt-5 mb-2 flex flex-1 flex-col gap-1 rounded-sm border border-border-subtle bg-bg-page px-2.5 py-2 tablet:mx-2.5 tablet:mb-2.5 tablet:px-3.5 tablet:py-3">
            <span className="type-overline flex gap-1 text-[11px] leading-[14px] text-text-muted tablet:text-[13px] tablet:leading-[16px]">
              <span>{card.kindLabel}</span>
              <span className="hidden tablet:inline">{`· ${facts(card)}`}</span>
            </span>
            <h2 className="font-display text-[18px] leading-[18px] font-extrabold break-words text-text-primary uppercase tablet:text-[22px] tablet:leading-[22px] desktop:text-[24px] desktop:leading-[24px]">
              {card.title}
            </h2>
          </span>
        </div>
      </Link>
    </li>
  );
}
