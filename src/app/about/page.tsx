import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/shell/Icon";
import { STATE_TRANSITION } from "@/components/ui/interaction";
import { PageContent } from "@/components/ui/PageContent";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { pageMeta } from "@/lib/page-meta";

export const metadata: Metadata = pageMeta("About", "What ProBuilds is, who makes it, and where its faces and builds come from.", undefined, "/about");

// Figma About, option C (D-91): questions that open in place. The design's first answers said Chime and Sharon make
// everything in game; the faces and builds are written down from the creators credited on each (content/), so the
// answers say that (combined audit, 4 Dec). "Are you part of EA?" and "How do I get something removed?" are answered
// from the site's own notice and Takedown page, so the notice box under the intro went (it said the same twice).
// TODO(Chime): three questions in the design have no answer yet (O-22 (3)). Figma draws them closed (416:3589), so the
// preview shows them as drawn (D-107), with nothing under them when opened; probuilds.club leaves them out until
// there is copy.
const UNANSWERED = ["What's the date on every card?", "Can I send a build?", "How do face requests work?"];
const QUESTIONS: { q: string; a: ReactNode }[] = [
  {
    q: "What is ProBuilds?",
    a: "Faces and builds for EA SPORTS FC 27 Pro Clubs. Each face is a step-by-step recipe from the editor; each build is a card with its attributes and PlayStyles.",
  },
  {
    q: "Who makes them?",
    a: "The creators credited on each one. Every face is written down step by step from a creator's video tutorial, most of them CodeName Max's, and every build is read from a creator's video, which its page links to.",
  },
  {
    q: "Are you part of EA?",
    a: "No. ProBuilds is not endorsed by or affiliated with EA or its licensors, and not endorsed by the people named.",
  },
  {
    q: "How do I get something removed?",
    a: (
      <>
        Ask on the{" "}
        <Link href="/takedown" className="text-text-primary underline underline-offset-2 hover:text-accent-text">
          Takedown page
        </Link>
        . A person reads every request.
      </>
    ),
  },
];
// The preview adds the unanswered questions, closed and empty, after the answered ones.
const ROWS: { q: string; a: ReactNode | null }[] = [...QUESTIONS, ...(SHOW_DRAFTS ? UNANSWERED.map((q) => ({ q, a: null })) : [])];

export default function AboutPage() {
  return (
    <PageContent className="flex flex-col desktop:grid desktop:grid-cols-[400px_1fr] desktop:grid-rows-[auto_1fr] desktop:gap-x-24">
      <div className="desktop:col-start-1 desktop:row-start-1">
        <h1 className="type-h1 text-text-primary">About ProBuilds</h1>
        <p className="type-body-lg mt-2.5 text-text-secondary">The short answers. Free, always.</p>
      </div>
      <div className="mt-6 desktop:col-start-2 desktop:row-span-2 desktop:row-start-1 desktop:mt-0">
        {ROWS.map(({ q, a }) => (
          <details key={q} open={a !== null} className="group border-b border-system-divider">
            {/* The 16 px row padding is on the summary, so the whole 54 px row opens and closes it. Hover (D-121 (1)): the
                row takes the page's faint fill (12 px each side, taken back by a negative margin) and its chevron
                turns text/primary. */}
            <summary
              className={`type-label group/q -mx-3 flex cursor-pointer list-none items-center gap-3 rounded-sm px-3 py-4 text-text-primary hover:bg-hover-fill-page [&::-webkit-details-marker]:hidden ${STATE_TRANSITION}`}
            >
              <span className="flex-1">{q}</span>
              {/* One chevron that turns up as the answer opens (DESIGN.md), not two icons swapped. */}
              <span className="inline-flex text-text-secondary group-hover/q:text-text-primary transition-[color,rotate] duration-(--dur-fast) ease-(--ease-out) group-open:rotate-180 motion-reduce:transition-[color]">
                <Icon name="chevron-down" size={22} />
              </span>
            </summary>
            {a !== null && <p className="type-body -mt-1.5 pb-4 text-text-secondary">{a}</p>}
          </details>
        ))}
      </div>
    </PageContent>
  );
}
