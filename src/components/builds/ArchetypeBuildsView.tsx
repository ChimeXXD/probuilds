import Link from "next/link";
import { PromptPanel } from "@/components/ui/PromptPanel";
import { type BuildCardView, buildCountLabel, SAMPLE_CARDS_NOTE } from "@/lib/archetype-page";
import type { ArchetypeView } from "@/lib/builds";
import { BuildCard } from "./BuildCard";
import { Emblem } from "./Emblem";

// Figma "Archetype · Finisher" (phone 288:1031, tablet 290:796, desktop 290:1084; D-62): the breadcrumb, the
// archetype's emblem, name and "<group> · N builds", then its builds as stat strip cards, one column on phone, two
// on tablet, three in the 1200 px column on desktop, 24 px apart (12 between phone cards). Under them, at every width,
// the panel that asks for a build (PromptPanel; it replaced Figma's dashed "Submit a build" tile in the last row's gap,
// D-135). Content: 8 / 20 / 32 px on phone, 24 / 40 / 64 on tablet and desktop.
// Figma's builds are samples (D-107): "Sample values: not real builds yet" sits once above them (288:1094).
export function ArchetypeBuildsView({ archetype, cards }: { archetype: ArchetypeView; cards: BuildCardView[] }) {
  return (
    <main className="flex flex-col gap-5 px-5 pt-2 pb-8 tablet:gap-6 tablet:px-10 tablet:pt-6 tablet:pb-16 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0">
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
      <header className="flex items-center gap-3.5">
        <span role="img" aria-label={archetype.name} data-testid="archetype-emblem" className="flex size-14 shrink-0">
          <Emblem id={archetype.id} className="size-full" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="type-h1 break-words text-text-primary">{archetype.name}</h1>
          <p className="type-caption text-text-secondary">{buildCountLabel(archetype.groupLabel, cards.length)}</p>
        </div>
      </header>
      {cards.some((c) => c.sample) && <p className="type-caption text-text-muted">{SAMPLE_CARDS_NOTE}</p>}
      {/* TODO(Chime): no empty state in Figma for an archetype with no builds yet; the list is left out. */}
      {cards.length > 0 && (
        <ul className="grid grid-cols-1 gap-y-3 tablet:grid-cols-2 tablet:gap-6 desktop:grid-cols-3">
          {cards.map((card) => (
            <BuildCard key={card.id} card={card} />
          ))}
        </ul>
      )}
      <div className="pt-3 tablet:pt-4">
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
