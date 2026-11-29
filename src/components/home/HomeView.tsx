import Link from "next/link";
import type { ReactNode } from "react";
import { FaceCard } from "@/components/faces/FaceCard";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { BuildPreviewCard } from "@/components/ui/BuildPreviewCard";
import { DraftTag } from "@/components/ui/DraftTag";
import { PRESS, STATE_TRANSITION, TEXT_LINK } from "@/components/ui/interaction";
import { NEXT_SEASON } from "@/lib/changelog";
import type { HomeView as View } from "@/lib/home";

// Figma Home (phone 364:2118, tablet 367:1629, desktop 367:1836; D-75 to D-78, "Quick picks, builds first"). Phone, one
// column 28 px apart: Faces (four round avatars), Face of the week, Meta builds (a rail to swipe), What changed, the
// season card. Tablet and desktop, 40 px apart: Faces as poster cards across the width (D-78), the week (half the width
// plus 14 px) beside What changed, the builds in two columns with a "View all builds" tile (tablet) or three (desktop),
// the season card. The DOM keeps the phone's order; the wider grid places the week and the changes side by side.
// The dashed "View all builds" tile is gone (Chime, 29 Nov: no dashed tiles anywhere, D-135); the section's own
// "View all builds" link stays.
// Hover (D-121 (1)): links underline; a round face's ring and name brighten; the "View all builds" tile takes the page's
// faint fill and a brighter dashed border. Presses scale (interaction.ts).
// The intro (audit #3, D-134; not drawn in Figma yet, mirrored after): the line as the visible H1 and what the site is,
// so a first visit knows before the faces; from tablet the two libraries as buttons (a phone has them in the bottom
// nav, and the intro stays under 120 px there). Wording: the draft line (O-08), Chime's pick on 29 Nov.
// Prefetch (audit #18): the cards and section links fetch their page on tap, not all 39 at once on a slow phone.
const LINK = `type-label tap-target text-text-primary ${TEXT_LINK}`;

export function HomeView({ view }: { view: View }) {
  return (
    <main className="grid grid-cols-[minmax(0,1fr)] gap-7 px-5 pt-4 pb-8 tablet:grid-cols-[calc((100%-24px)/2+14px)_minmax(0,1fr)] tablet:gap-x-6 tablet:gap-y-10 tablet:px-10 tablet:pt-8 tablet:pb-16 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0">
      <section data-testid="home-intro" aria-labelledby="home-title" className="flex flex-col gap-2 tablet:col-span-2 tablet:gap-3">
        <h1 id="home-title" className="type-h2 text-text-primary uppercase tablet:type-h1">
          Look like a legend. Play like one.
        </h1>
        <p className="type-body text-text-secondary">Lookalike faces and meta builds for EA SPORTS FC 27 Pro Clubs. Always free.</p>
        <div className="mt-2 hidden gap-3 tablet:flex">
          <Link href="/faces" className={buttonClass("primary", "", "medium")}>
            Browse faces
          </Link>
          <Link href="/builds" className={buttonClass("secondary", "", "medium")}>
            Browse builds
          </Link>
        </div>
      </section>
      <Section id="home-faces" title="Faces" link={{ href: "/faces", label: "See all" }} className="tablet:col-span-2">
        <ul className="grid grid-cols-4 gap-2 tablet:hidden">
          {view.faces.map((face, i) => (
            <li key={face.id}>
              <Link href={face.href} prefetch={false} data-testid={`home-face-${i + 1}`} className={`group flex flex-col items-center gap-2 text-center ${STATE_TRANSITION} ${PRESS}`}>
                <span className={`size-18 overflow-hidden rounded-full border-2 border-border-strong bg-bg-surface group-hover:border-input-border-hovered ${STATE_TRANSITION}`}>
                  {face.picture && (
                    // eslint-disable-next-line @next/next/no-img-element -- static export; our own sized capture
                    <img src={face.picture.src} alt="" width={72} height={72} className="size-full object-cover" />
                  )}
                </span>
                <span className={`type-caption text-text-secondary group-hover:text-text-primary ${STATE_TRANSITION}`}>{face.title}</span>
              </Link>
            </li>
          ))}
        </ul>
        <ul className="hidden grid-cols-4 gap-6 tablet:grid">
          {view.faces.map((face, i) => (
            <FaceCard key={face.id} card={face} place={i + 1} heading="h3" />
          ))}
        </ul>
      </Section>
      <section
        data-testid="face-of-the-week"
        aria-labelledby="week-title"
        className="flex items-center gap-3.5 rounded-[20px] bg-bg-surface p-3.5 tablet:col-start-1 tablet:row-start-2 tablet:h-[242px]"
      >
        <div className="h-35 w-28 shrink-0 overflow-hidden rounded-md bg-bg-raised tablet:h-[214px] tablet:w-[171px]">
          {view.week.picture && (
            // The page's largest picture (its LCP, audit #17): fetched first.
            // eslint-disable-next-line @next/next/no-img-element -- static export; our own sized capture
            <img src={view.week.picture.src} alt={view.week.picture.alt} width={171} height={214} fetchPriority="high" className="size-full object-cover" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <p className="type-caption text-text-secondary">Face of the week</p>
          <h2 id="week-title" className="type-h3 break-words text-text-primary">
            {view.week.title}
          </h2>
          <p className="type-caption text-text-muted">{view.week.line}</p>
          {/* The name starts with what it shows, then says what it opens (audit #24, #26). */}
          <Link href={view.week.href} aria-label={`Start the ${view.week.title} recipe`} className={buttonClass("primary", "", "small")}>
            <ButtonLabel icon="arrow-right" iconSize={16}>
              Start
            </ButtonLabel>
          </Link>
        </div>
      </section>
      <Section id="home-builds" title="Meta builds" link={{ href: "/builds", label: "View all builds" }} className="tablet:col-span-2 tablet:row-start-3">
        <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 rail tablet:mx-0 tablet:grid tablet:grid-cols-2 tablet:gap-6 tablet:overflow-visible tablet:px-0 desktop:grid-cols-3">
          {view.builds.map((build, i) => (
            <li key={build.href} className="flex w-80 shrink-0 snap-start tablet:w-auto">
              {/* Cards in a row share one height: an unrecorded line has no stat row (D-115). */}
              <BuildPreviewCard build={build} testId={`build-preview-${i + 1}`} className="w-full" />
            </li>
          ))}
        </ul>
        {view.sampleNote && <p className="type-caption text-text-muted">{view.sampleNote}</p>}
      </Section>
      <Section id="home-changes" title="What changed" link={{ href: "/changelog", label: "Changelog" }} className="tablet:col-start-2 tablet:row-start-2">
        <ul className="flex flex-col rounded-lg bg-bg-surface">
          {view.changes.map((c) => (
            <li key={c.id} className="flex flex-col gap-0.5 border-b border-system-divider px-4 py-3 last:border-b-0">
              <span className="flex items-center gap-2">
                <span className="type-caption text-text-muted">{c.line}</span>
                {c.draft && <DraftTag />}
              </span>
              <span className="type-label text-text-primary">{c.title}</span>
            </li>
          ))}
        </ul>
      </Section>
      <section data-testid="home-season" className="flex flex-col gap-1 rounded-lg border border-bg-raised p-4 tablet:col-span-2 tablet:row-start-4">
        <p className="type-label text-text-primary">{NEXT_SEASON}</p>
        <p className="type-body text-text-secondary">Every face and build gets re-checked in game, and older ones say so.</p>
      </section>
    </main>
  );
}

/** A section with Figma's head (364:2122): the title (H3) and a lime link, baseline to baseline, 12 px above the rest. */
function Section({ id, title, link, className, children }: { id: string; title: string; link: { href: string; label: string }; className: string; children: ReactNode }) {
  return (
    <section data-testid={id} aria-labelledby={`${id}-title`} className={`flex min-w-0 flex-col gap-3 ${className}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={`${id}-title`} className="type-h3 text-text-primary">
          {title}
        </h2>
        <Link href={link.href} prefetch={false} className={LINK}>
          {link.label}
        </Link>
      </div>
      {children}
    </section>
  );
}
