import Link from "next/link";
import { Icon } from "@/components/shell/Icon";
import { iconButtonClass } from "@/components/ui/interaction";
import { PromptPanel } from "@/components/ui/PromptPanel";
import { type BuildCardView, buildCountLabel, SAMPLE_CARDS_NOTE } from "@/lib/archetype-page";
import type { ArchetypeView } from "@/lib/builds";
import { BuildBoard } from "./BuildBoard";
import { Emblem } from "./Emblem";

// The archetype page (`/builds/<archetype>`), redesigned in the landing's language (Chime, 30 Nov: the old grid of
// cards was "too basic"; the build page itself stays as it is). The head is split in two like the landing's sections:
// the breadcrumb, the emblem, "<group> · Archetype n of 13", the name set large, "<group> · N builds" and the arrows to
// the archetypes either side (D-136 (4)) on the left; the six-sided stat chart of the build in view on the right
// (BuildBoard). Under it the builds as one ruled list that drives the chart, then the panel that asks for a build
// (D-135). Figma's builds are samples (D-107): "Sample values: not real builds yet" sits once in the head.
type Side = { id: string; name: string };
export function ArchetypeBuildsView({ archetype, cards, prev, next }: { archetype: ArchetypeView; cards: BuildCardView[]; prev: Side; next: Side }) {
  const head = (
    <div className="flex flex-col gap-5 px-5 pt-2 pb-8 tablet:px-10 tablet:pt-6 tablet:pb-10 desktop:px-0 desktop:pt-6 desktop:pr-10 desktop:pb-10">
      <nav aria-label="Breadcrumb">
        <ol className="type-caption flex gap-1.5">
          <li>
            <Link href={`/builds#${archetype.id}`} className="tap-target text-text-secondary transition-colors duration-(--dur-fast) ease-(--ease-out) hover:text-text-primary">
              Builds
            </Link>
          </li>
          <li aria-hidden="true" className="text-text-muted">
            /
          </li>
          <li aria-current="page" className="text-text-primary">
            {archetype.name}
          </li>
        </ol>
      </nav>
      <header className="flex flex-col gap-4 desktop:flex-1 desktop:justify-center">
        <div className="flex items-center gap-3">
          <span role="img" aria-label={archetype.name} data-testid="archetype-emblem" className="flex size-14 shrink-0 rounded-full border border-border-subtle p-2.5">
            <Emblem id={archetype.id} className="size-full" />
          </span>
          <p className="type-overline text-text-muted">{`${archetype.groupLabel} · Archetype ${archetype.place} of ${archetype.total}`}</p>
        </div>
        <h1 className="font-display text-[48px] leading-[46px] font-extrabold tracking-[-0.005em] break-words text-text-primary uppercase tablet:text-[64px] tablet:leading-[60px] desktop:text-[80px] desktop:leading-[74px]">
          {archetype.name}
        </h1>
        <p className="type-body-lg text-text-secondary">{buildCountLabel(archetype.groupLabel, cards.length)}</p>
        {cards.some((c) => c.sample) && <p className="type-caption text-text-muted">{SAMPLE_CARDS_NOTE}</p>}
      </header>
      <nav aria-label="Other archetypes" data-testid="archetype-steps" className="flex items-center gap-2">
        <ArchetypeStep side={prev} dir="prev" />
        <ArchetypeStep side={next} dir="next" />
      </nav>
    </div>
  );
  return (
    <main className="flex flex-col pb-8 tablet:pb-16">
      {/* TODO(Chime): no empty state in Figma for an archetype with no builds yet; the list and chart are left out. */}
      <BuildBoard cards={cards} head={head} />
      <div className="px-5 pt-8 tablet:px-10 tablet:pt-10 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0">
        {/* TODO(Chime): the panel's heading and line are drafted, not yet in D-134's or D-135's wording list. */}
        <PromptPanel
          id="submit-build"
          title="Got a build that works?"
          line={`Make its card in four steps and send it in. Every ${archetype.name} build is welcome.`}
          href="/submit"
          action="Submit a build"
          testId="submit-build-link"
        />
      </div>
    </main>
  );
}

/** One arrow to a neighbouring archetype: the chevron and its name. */
function ArchetypeStep({ side, dir }: { side: Side; dir: "prev" | "next" }) {
  return (
    <Link
      href={`/builds/${side.id}`}
      rel={dir}
      aria-label={`${dir === "prev" ? "Previous" : "Next"} archetype: ${side.name}`}
      data-testid={`archetype-${dir}`}
      className={`flex h-11 min-w-11 items-center justify-center gap-1 rounded-sm border border-border-subtle px-3 text-text-primary ${iconButtonClass("page")} ${dir === "next" ? "flex-row-reverse" : ""}`}
    >
      <Icon name={dir === "prev" ? "chevron-left" : "chevron-right"} size={20} />
      <span className="type-label">{side.name}</span>
    </Link>
  );
}
