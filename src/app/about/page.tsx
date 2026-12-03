import type { Metadata } from "next";
import { Icon } from "@/components/shell/Icon";
import { STATE_TRANSITION } from "@/components/ui/interaction";
import { PageContent } from "@/components/ui/PageContent";
import { GOATCOUNTER_CODE } from "@/lib/analytics";
import { NOTICE, TAKEDOWN_EMAIL } from "@/lib/site";
import { pageMeta } from "@/lib/page-meta";

export const metadata: Metadata = pageMeta("About", "What ProBuilds is, who makes it, and where its faces and builds come from.");

// Figma About, option C (D-91): questions that open in place. The first two are open, as drawn; Figma draws the rest
// closed (416:3589). Sharon wrote the answers Figma left empty (O-22 (3)) and the new "Who makes them?" (since D-143,
// faces and builds are read from creators' videos), 4 Dec, from the decisions they rest on, for Chime to approve in the pull request.
const QUESTIONS: { q: string; a: string; open?: boolean }[] = [
  {
    q: "What is ProBuilds?",
    a: "Faces and builds for EA SPORTS FC 27 Clubs. Each face is a step-by-step recipe from the editor; each build is a card with its attributes and PlayStyles.",
    open: true,
  },
  {
    // D-143, D-66: read from creators' videos, credited and linked on every page; Chime's own faces
    q: "Who makes them?",
    a: "Most faces and builds come from creators' FC 27 videos. We read the values off the video and credit the creator on every page, with a link back to it. A couple of the faces are Chime's own, made in game.",
    open: true,
  },
  {
    // Rule 4, D-05, D-145, D-154
    q: "What's the date on every card?",
    a: "It's the game and the season the face or build was made for. If we've checked one in game ourselves, you'll see the day we did it too. When a new season changes the game, older builds get a note saying so until they're updated.",
  },
  {
    // D-99 (1), D-146
    q: "Can I send a build?",
    a: "Yes. Make it on Create, then tap Send for listing on the last step. Chime looks at every build before it goes up. You can also keep your builds in My builds and share a link with your squad.",
  },
  {
    // D-83, D-84
    q: "How do face requests work?",
    a: "Tap Request a face on the Faces page and type who you'd like. If someone has already asked for them, add your vote instead. It's one vote each.",
  },
  {
    // Rule 3, D-04
    q: "Are you part of EA?",
    a: "No. ProBuilds is a free fan site made by Pro Clubs players. EA hasn't endorsed it, and neither have the people named on it.",
  },
  {
    // D-10: takedowns acted on within 72 hours
    q: "How do I get something removed?",
    a: `Email ${TAKEDOWN_EMAIL} with the link and what you'd like taken down. We act on every request within 72 hours.`,
  },
];
// D-27: About says what is counted, once anything is
const COUNTING = {
  q: "Do you track me?",
  a: "We count page visits and two taps, finishing a face and opening its matching build, with GoatCounter. No cookies, and nothing that says who you are.",
};
const ROWS = GOATCOUNTER_CODE ? [...QUESTIONS, COUNTING] : QUESTIONS;

export default function AboutPage() {
  return (
    <PageContent className="flex flex-col desktop:grid desktop:grid-cols-[400px_1fr] desktop:grid-rows-[auto_1fr] desktop:gap-x-24">
      <div className="desktop:col-start-1 desktop:row-start-1">
        <h1 className="type-h1 text-text-primary">About ProBuilds</h1>
        <p className="type-body-lg mt-2.5 text-text-secondary">The short answers. Free, always.</p>
      </div>
      <div className="mt-6 desktop:col-start-2 desktop:row-span-2 desktop:row-start-1 desktop:mt-0">
        {ROWS.map(({ q, a, open }: { q: string; a: string; open?: boolean }) => (
          <details key={q} open={open} className="group border-b border-system-divider">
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
            <p className="type-body -mt-1.5 pb-4 text-text-secondary">{a}</p>
          </details>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-1.5 self-start rounded-[14px] bg-bg-surface px-4 py-3.5 desktop:col-start-1 desktop:row-start-2 desktop:mt-8">
        <p className="type-label text-text-primary">Not EA, not the people named</p>
        <p className="type-caption text-text-secondary">{NOTICE}</p>
      </div>
    </PageContent>
  );
}
