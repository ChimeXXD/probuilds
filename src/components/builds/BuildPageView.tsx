import Link from "next/link";
import { type ReactNode, ViewTransition } from "react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Callout } from "@/components/ui/Callout";
import { DraftTag } from "@/components/ui/DraftTag";
import { type BuildPageView as View, PICTURE_CAPTION, RAW_VALUES_NOTE } from "@/lib/build-page";
import { BuildAttributes } from "./BuildAttributes";
import { LIME, POSITION, RECOMMENDED } from "./BuildCard";
import { BuildDetails } from "./BuildDetails";
import { ChosenLevel } from "./ChosenLevel";
import { Emblem } from "./Emblem";
import { LevelKeyStats } from "./LevelKeyStats";
import { LevelSwitch } from "./LevelSwitch";
import { ShareBuild } from "./ShareBuild";
import { StickyColumn } from "@/components/ui/StickyColumn";
import { buttonClass } from "@/components/ui/Button";
import { Icon } from "@/components/shell/Icon";

// Figma "Build · Meta Finisher" (phone 298:3630, tablet 306:794, desktop 306:1286; D-63) and its states: level 32
// (371:1697), not yet checked (371:2208), older season (371:2719). Phone is one column: the tag, name, version tag,
// credit and Share build; the level switch; the raw-values note; the face block, key stats and caption; "All of it
// at level N", the specialization, body and skills, PlayStyles+, PlayStyles, attributes and the sample's footnote.
// Tablet splits into a 300 px summary column (title to stats) and the details, 40 px apart, 24 px between blocks;
// desktop's summary is 400 px, 64 px from the details.
// Share build comes after the face block and key stats, not under the title (audit #12, D-134; Figma draws it under the
// credit): it was the loudest thing on the page before the build was seen. A shared build keeps Figma's order
// (439:8862), where sharing on and making your own are the point.
// `share` replaces a shared build's Share build (null: none, as on a private club page); `extra` goes under its second
// button; `back` is the breadcrumb's parent instead of Builds (My builds' own build view).
export interface BuildPageSlots {
  share?: ReactNode;
  extra?: ReactNode;
  back?: { href: string; label: string };
}

export function BuildPageView({ view, slots = {} }: { view: View; slots?: BuildPageSlots }) {
  const raw = <p className="type-caption pt-2 text-text-secondary">{RAW_VALUES_NOTE}</p>;
  return (
    // The level switch tells Share build which level the story cards show (D-114 (3)).
    <ChosenLevel>
      <main className="flex flex-col px-5 pt-6 pb-8 tablet:gap-6 tablet:px-10 tablet:pb-16 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0">
        {view.shared ? (
          // Figma 439:8850: "Builds / Shared build", both in text/secondary.
          <Breadcrumb links={[slots.back ?? { href: "/builds", label: "Builds" }]} current={view.shared.tag} muted />
        ) : (
          <Breadcrumb
            links={[
              { href: `/builds#${view.archetype.id}`, label: "Builds" },
              { href: `/builds/${view.archetype.id}`, label: view.archetype.name },
            ]}
            current={view.title}
          />
        )}
        <div className="flex flex-col tablet:flex-row tablet:items-start tablet:gap-10 desktop:gap-16">
          <StickyColumn from="tablet" tall="hold" testId="build-summary" className="flex flex-col tablet:w-75 tablet:shrink-0 tablet:gap-6 desktop:w-100">
            {/* Figma 371:2719 / 427:5557: the warning tops the summary column, above the badge. */}
            {view.olderSeason && (
              <div data-testid="older-season">
                <Callout>{view.olderSeason}</Callout>
              </div>
            )}
            <BuildHeader view={view} slots={slots} />
            {view.levels && <LevelSwitch levels={view.levels} />}
            <div className="tablet:hidden">{raw}</div>
            <BuildHero view={view} />
            {!view.shared && (
              // 20 px above it on phone, the gap it had under the credit, so everything below stays where Figma puts it.
              <div className="pt-5 tablet:pt-0">
                <ShareBuild title={view.title} share={view.share} levels={view.levels} />
              </div>
            )}
          </StickyColumn>
          <div className="flex min-w-0 flex-1 flex-col tablet:gap-6">
            <div className="hidden tablet:block">{raw}</div>
            <BuildDetails view={view} />
            <BuildAttributes groups={view.attributeGroups} mastery={view.mastery} levels={view.levels} />
            {view.footnote && <p className="type-caption py-1 text-text-secondary">{view.footnote}</p>}
          </div>
        </div>
      </main>
    </ChosenLevel>
  );
}

/** The tag, name, version tag (rule 4) and credit (rule 5) (Figma 298:3653); a shared build's Share and Make your own. */
function BuildHeader({ view, slots }: { view: View; slots: BuildPageSlots }) {
  // Amber only for an older season: an unchecked build carries no warning (D-145).
  const tagTone = view.olderSeason ? "text-status-warning" : "text-text-secondary";
  // The sample's own line stands in for the Draft tag (D-107): Figma draws it under the badge.
  const draft = view.draft && !view.sampleLabel;
  return (
    <section aria-label="Build" className="flex flex-col gap-5 pt-4">
      <div className="flex flex-col">
        {view.shared && (
          // Figma 439:8864: the neutral "Shared build" tag over the player line.
          <div className="flex min-h-6 flex-col items-start gap-1.5">
            <span className="type-label pill bg-bg-raised py-[3px] [--pill-h:26px] [--pill-x:10px] text-text-primary">{view.shared.tag}</span>
            <p className="type-label text-text-muted">{view.shared.line}</p>
          </div>
        )}
        {(view.badge || draft || view.sampleLabel) && (
          <div className="flex min-h-6 flex-col items-start gap-1.5">
            {(view.badge || draft) && (
              <div className="flex flex-wrap gap-1.5">
                {view.badge === "Meta pick" && <span className={`type-label pill py-0.75 [--pill-h:26px] [--pill-x:10px] ${LIME}`}>Meta pick</span>}
                {view.badge === "Recommended" && (
                  <span className={`type-label pill py-0.5 [--pill-h:26px] [--pill-x:10px] ${RECOMMENDED}`}>Recommended</span>
                )}
                {draft && <DraftTag />}
              </div>
            )}
            {view.sampleLabel && <p className="type-label text-text-muted">{view.sampleLabel}</p>}
          </div>
        )}
        {/* Shared with the build card that opened this page (Expand card, #22; BuildCard). */}
        <h1 className="type-h1 pt-2 break-words text-text-primary uppercase">
          <ViewTransition name={`build-${view.id}-title`} share="build-expand" default="none">
            <span className="inline-block max-w-full">{view.title}</span>
          </ViewTransition>
        </h1>
        {/* TODO(Chime): the design colours the tag amber when unchecked or from an older season; a checked
            current-season tag isn't drawn, so it is text/secondary here. */}
        <p data-testid="version-tag" className={`type-label pt-3 ${tagTone}`}>
          {view.versionTag}
        </p>
        {view.credit && <p className="type-caption pt-1 text-text-secondary">{view.credit}</p>}
        {view.reference && (
          // Figma 371:2208 draws the sample's reference as "a creator"; a real one names the streamer (rule 5, D-66).
          // The video is the build's source, so its link is a button you can see without hovering (Chime, 29 Nov: "users
          // can easily miss it, we need to credit the creator well"; D-135): the play icon, the creator's name and the
          // external-link icon, outlined, under the line.
          <div className="flex flex-col items-start gap-2.5 pt-1">
            <p className="type-caption text-text-secondary">{`Read from ${view.reference.name}'s video`}</p>
            {view.reference.url && (
              <a
                href={view.reference.url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="watch-video"
                className={buttonClass("secondary", "", "small")}
              >
                <Icon name="play" size={16} />
                {`Watch ${view.reference.name}'s video`}
                <Icon name="external" size={16} />
                <span className="sr-only">(opens YouTube)</span>
              </a>
            )}
          </div>
        )}
      </div>
      {view.shared ? (
        // Figma 439:8862: on a shared build the note comes first, then Share build and Make your own build (1 px border).
        <>
          {view.uncheckedNote && <Callout testId="shared-note">{view.uncheckedNote}</Callout>}
          {slots.share === undefined ? <ShareBuild title={view.title} share={view.share} levels={view.levels} /> : slots.share}
          <Link
            href={view.shared.makeYourOwn.href}
            className="type-button-lg inline-flex h-13 w-full items-center justify-center rounded-sm border border-border-strong px-8 text-text-primary transition-[background-color,border-color,scale] duration-(--dur-fast) ease-(--ease-out) hover:border-input-border-hovered hover:bg-hover-fill-page active:scale-[0.97] motion-reduce:active:scale-100"
          >
            {view.shared.makeYourOwn.label}
          </Link>
          {slots.extra}
        </>
      ) : (
        view.uncheckedNote && <Callout testId="unchecked-note">{view.uncheckedNote}</Callout>
      )}
    </section>
  );
}

/** The face, archetype, positions, level line, key stats and picture caption (Figma "Build hero" 304:787). */
function BuildHero({ view }: { view: View }) {
  return (
    <div className="flex flex-col gap-4 pt-8 tablet:pt-0">
      <div className="flex items-center gap-4">
        <ViewTransition name={`build-${view.id}-picture`} share="build-expand" default="none">
          <div className="size-28 shrink-0 overflow-hidden rounded-md">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export; an SVG or a sized WebP */}
            <img
              src={view.picture?.src ?? "/art/probuilds-face.svg"}
              alt={view.picture?.alt ?? ""}
              width={112}
              height={112}
              className="size-full object-cover"
            />
          </div>
        </ViewTransition>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <div className="flex items-center gap-2">
            <Emblem id={view.archetype.id} className="size-8" />
            <div className="flex flex-col">
              <p className="type-h4 text-text-primary uppercase">{view.archetype.name}</p>
              <p className="type-caption text-text-secondary">{view.archetype.groupLabel}</p>
            </div>
          </div>
          <ul aria-label="Positions" className="flex flex-wrap gap-1.5">
            {view.positions.map((p) => (
              <li key={p} className={`type-caption rounded-xs px-1.5 py-px ${POSITION}`}>
                {p}
              </li>
            ))}
          </ul>
          <p className="type-caption text-text-secondary">{view.body}</p>
        </div>
      </div>
      <LevelKeyStats stats={view.keyStats} levels={view.levels} />
      {!view.picture && <p className="type-caption text-text-muted">{PICTURE_CAPTION}</p>}
    </div>
  );
}
