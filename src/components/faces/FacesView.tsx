"use client";

import Link from "next/link";
import { useState } from "react";
import { useFlip } from "@/components/ui/useFlip";
import { useSmoothTab } from "@/components/ui/useSmoothTab";
import { Icon } from "@/components/shell/Icon";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { FilterChip, FilterChipGhost } from "@/components/ui/FilterChip";
import { PillRow } from "@/components/ui/PillRow";
import {
  FACE_FILTERS,
  type FaceCardView,
  type FaceFilter,
  filterCounts,
  REQUEST_FACE_HREF,
  visibleFaces,
} from "@/lib/faces";
import { DraftTag } from "@/components/ui/DraftTag";
import { STATE_TRANSITION } from "@/components/ui/interaction";
import { FaceSearch } from "./FaceSearch";

// The Faces library after Magnific's character picker (Mobbin, Chime's pick, 30 Nov: "C15"). The search runs the
// width of the library at the top; under it the title, then the kind tabs on the left and "Request a face" on the
// right; then square portraits with the name under each, and beside them (desktop) a tall panel that asks for the next
// face, as Magnific's upload panel sits beside its grid. Tablet and phone put the panel under the grid. No 360° mark on
// the cards: it shows only on a face's page, where the picture turns (Chime, 30 Nov). The landing's ground sits behind
// the page (PageGround in page.preview.tsx). Content: 16 / 20 / 32 px on phone (top / gaps / bottom), 24 / 24 / 64 on
// tablet and desktop. Nothing matching shows the no-results card instead of the grid and panel.
const DEMO_NOTE =
  "Demo: stand-in faces from CodeName Max's and JaxStash's YouTube tutorials. Each real card shows our own in-game recreation.";

export function FacesView({ cards }: { cards: FaceCardView[] }) {
  const [filter, setFilter] = useState<FaceFilter>("all");
  const [query, setQuery] = useState("");
  const counts = filterCounts(cards, query);
  const shown = visibleFaces(cards, filter, query);
  // 1-based place in the full list, so a test ID names the same face under every filter.
  const place = new Map(cards.map((c, i) => [c.id, i + 1]));
  const { grid, leave, before: leaving } = useSmoothTab<HTMLUListElement>(filter);
  // Typing a search moves the results instead of snapping them (D-121 (2)): cards that stay glide to their new places,
  // the ones that drop out fade where they were, new ones fade in (useFlip). Short and quiet: --dur-base at most.
  const { list: flipList, layer: flipLayer, before: flipBefore } = useFlip<HTMLDivElement>();
  const search = (q: string) => {
    flipBefore();
    setQuery(q);
  };
  const pick = (value: FaceFilter, byKey: boolean) => {
    if (value === filter) return;
    const at = (v: FaceFilter) => FACE_FILTERS.findIndex((f) => f.value === v);
    // From the keyboard (a click with detail 0) the grid changes at once (D-120 (2)).
    if (!byKey) leaving(at(value) > at(filter) ? 1 : -1);
    setFilter(value);
  };
  // TODO(Chime): nothing tells a screen reader that the results changed after a search or a chip. A polite live
  // region needs wording (for example how many faces show) that no design or decision gives yet.

  return (
    <main className="relative flex flex-col gap-5 px-5 pt-4 pb-8 tablet:gap-6 tablet:px-10 tablet:pt-6 tablet:pb-16 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0">
      <FaceSearch value={query} onChange={search} width="w-full" />
      <header className="flex flex-col gap-2">
        <h1 className="type-h1 text-text-primary">Faces</h1>
        <p className="type-body text-text-secondary tablet:max-w-[600px]">
          Lookalike and era faces, each a step-by-step recipe with a build to match.
        </p>
        {cards.some((c) => c.sample) && <p className="type-caption text-text-muted tablet:max-w-[600px]">{DEMO_NOTE}</p>}
      </header>
      <div className="flex items-center gap-4">
        {/* A sideways-scrolling row also clips up and down: 4 px of padding (cancelled by -4 px margin) keeps each
            chip's 44 px tap area and its focus ring; 6 px of scroll padding keeps the ring in view when focus scrolls a
            chip to the row's edge. On phone it runs to the screen's left edge. */}
        <div className="rail -my-1 -ml-5 flex min-w-0 flex-1 scroll-px-1.5 overflow-x-auto py-1 pl-5 tablet:-ml-1 tablet:pl-1">
          <PillRow
            selected={FACE_FILTERS.findIndex((f) => f.value === filter)}
            className="flex w-max shrink-0 gap-2 pr-1"
            chips={(pill) =>
              FACE_FILTERS.map((f, i) => (
                <FilterChip
                  key={f.value}
                  testId={`filter-chip-${i + 1}`}
                  label={f.label}
                  count={counts[f.value]}
                  pressed={filter === f.value}
                  pill={pill}
                  onPress={(e) => pick(f.value, e.detail === 0)}
                />
              ))
            }
            ghosts={FACE_FILTERS.map((f) => (
              <FilterChipGhost key={f.value} label={f.label} count={counts[f.value]} />
            ))}
          />
        </div>
        {/* Magnific's "New character": the one filled button in the row. Its icon alone on a phone, where the chips
            need the room; the request panel under the grid carries the words there. */}
        <Link href={REQUEST_FACE_HREF} data-testid="request-face-top" aria-label="Request a face" className={buttonClass("primary", "shrink-0 max-tablet:w-11 max-tablet:px-0", "small")}>
          <ButtonLabel icon="plus" iconSide="left" iconSize={16}>
            <span className="max-tablet:sr-only">Request a face</span>
          </ButtonLabel>
        </Link>
      </div>
      {shown.length > 0 ? (
        <div ref={flipList} className="flex flex-col gap-6 desktop:grid desktop:grid-cols-[minmax(0,1fr)_288px] desktop:items-stretch">
          {/* The old grid fades out in the layer over the new one (Smooth tab, useSmoothTab). */}
          <div className="relative">
            <div ref={leave} aria-hidden="true" inert className="pointer-events-none absolute inset-x-0 top-0 z-1" />
            <ul
              ref={grid}
              data-testid="face-grid"
              className="grid grid-cols-2 gap-x-3 gap-y-5 tablet:grid-cols-3 tablet:gap-x-4 tablet:gap-y-6 desktop:grid-cols-4"
            >
              {shown.map((card, i) => (
                <FaceTile key={card.id} card={card} place={place.get(card.id) ?? 0} eager={i === 0 ? "first" : i < 4} />
              ))}
            </ul>
          </div>
          <RequestPanel />
        </div>
      ) : (
        <NoFaces enter={query !== ""} />
      )}
      {/* Cards a search drops fade out in this layer (useFlip); outside the grid, so they still fade when a search
          leaves nothing and the grid gives way to the no-results card. */}
      <div ref={flipLayer} aria-hidden="true" inert className="pointer-events-none absolute inset-0 z-1" />
    </main>
  );
}

/**
 * Magnific's tile: a square portrait with soft corners, the name under it and the kind beside it in the muted colour.
 * The face is framed a little above centre (the pictures are tight head crops, eyes in the upper half). Hover (pointer
 * only, D-121 (1)): the picture eases 3 % larger in its frame and its hairline brightens; the name turns primary.
 * Press 0.98. A draft that isn't a sample shows its Draft tag in the corner (D-113).
 */
function FaceTile({ card, place, eager }: { card: FaceCardView; place: number; eager: boolean | "first" }) {
  return (
    <li data-flip={card.id}>
      <Link href={card.href} prefetch={false} data-testid={`face-card-${place}`} className="group flex flex-col gap-2.5 active:scale-[0.98] motion-reduce:active:scale-100">
        <div
          data-testid="face-picture"
          className={`relative aspect-square overflow-hidden rounded-md border border-border-subtle bg-bg-surface group-hover:border-border-strong ${STATE_TRANSITION}`}
        >
          {card.picture ? (
            // eslint-disable-next-line @next/next/no-img-element -- static export; our own sized capture
            <img
              src={card.picture.src}
              alt=""
              width={360}
              height={450}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager === "first" ? "high" : "auto"}
              decoding="async"
              className="absolute inset-0 size-full object-cover object-[50%_35%] transition-[scale] duration-(--dur-base) ease-(--ease-out) group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
            />
          ) : (
            <span aria-hidden="true" className="type-caption absolute inset-0 flex items-center justify-center text-text-muted">
              In-game screenshot
            </span>
          )}
          {card.draft && !card.sample && (
            <span className="absolute top-2 left-2">
              <DraftTag />
            </span>
          )}
        </div>
        <div className="flex min-w-0 items-baseline justify-between gap-2">
          <h2 className={`type-label min-w-0 truncate text-text-secondary group-hover:text-text-primary ${STATE_TRANSITION}`}>{card.title}</h2>
          <span className="type-caption shrink-0 text-text-muted">{card.kindLabel}</span>
        </div>
      </Link>
    </li>
  );
}

/**
 * Magnific's side panel, asking for the next face: a tall hairline panel beside the grid on desktop (the grid's full
 * height), a short one under it on tablet and phone; centred icon, heading, line and one button.
 */
function RequestPanel() {
  return (
    <section
      data-flip="request-face"
      id="request-face"
      aria-labelledby="request-face-title"
      className="flex flex-col items-center justify-center gap-4 rounded-lg border border-border-subtle bg-bg-surface/60 px-6 py-10 text-center desktop:min-h-[360px]"
    >
      <span className="flex text-text-muted">
        <Icon name="faces" size={32} />
      </span>
      <div className="flex flex-col gap-1.5">
        <h2 id="request-face-title" className="type-h4 text-text-primary">
          Who should we make next?
        </h2>
        <p className="type-body text-balance text-text-secondary">Ask for a face, or vote for one someone already asked for</p>
      </div>
      <Link href={REQUEST_FACE_HREF} data-testid="request-face-link" className={buttonClass("secondary", "w-full tablet:w-60 desktop:w-full", "medium", "surface")}>
        <ButtonLabel icon="arrow-right">Request a face</ButtonLabel>
      </Link>
    </section>
  );
}

/** Figma "Empty" (372:1935): the face icon, "No faces here yet" and Request a face (Medium), centred. */
function NoFaces({ enter }: { enter: boolean }) {
  // A search that leaves nothing fades the card in (--dur-base) instead of swapping it in at once.
  const fade = enter ? "animate-[fade-in_var(--dur-base)_var(--ease-out)_both]" : "";
  return (
    <div data-testid="faces-empty" className={`flex flex-col items-center gap-2.5 rounded-lg bg-bg-surface px-6 py-10 text-center ${fade}`}>
      <span className="flex text-text-muted">
        <Icon name="faces" size={40} />
      </span>
      <h2 className="type-h3 text-text-primary">No faces here yet</h2>
      {/* Figma sets this line on one line at 393, running 3 px into the card's 24 px padding: -4 px each side allows
          that, and it still wraps, balanced, on narrower phones. */}
      <p className="type-body -mx-1 text-balance text-text-secondary">Ask for it, and vote for what we make next</p>
      <Link href={REQUEST_FACE_HREF} className={buttonClass("secondary", "", "medium", "surface")}>
        <ButtonLabel icon="arrow-right">Request a face</ButtonLabel>
      </Link>
    </div>
  );
}
