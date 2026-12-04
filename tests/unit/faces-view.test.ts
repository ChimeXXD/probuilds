import { existsSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FacesView } from "@/components/faces/FacesView";
import { loadContent } from "@/lib/content/load";
import { faceCards, type FaceCardView } from "@/lib/faces";

// The Faces library as the static export renders it (Figma 333:1139 / 345:1310 / 345:1391, no results 372:1853 /
// 427:9875 / 427:9960), from the real content with drafts on (the preview). Every face is published since D-143, read
// from a creator's tutorial and credited; the first seven keep the places Figma's library drew them in.
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const cards = faceCards(content.faces, (file) => existsSync(join(process.cwd(), "public", file)));
const DEMO_NOTE = "Demo: stand-in faces from CodeName Max&#x27;s YouTube tutorials. Each real card shows our own in-game recreation.";
const CREDIT_NOTE = "Recipes are read from creators&#x27; FC 27 tutorials and credited on each face.";
/** A draft that isn't one of Figma's samples: Chime's own face before it is published. */
const ownDraft: FaceCardView = { ...(cards[0] as FaceCardView), id: "own", href: "/faces/own", draft: true, sample: false, picture: null };
const render = (list: FaceCardView[]) => renderToStaticMarkup(createElement(FacesView, { cards: list }));
const html = render(cards);
const empty = render([]);

describe("FacesView", () => {
  it("has the header from the design; the credit note, or Figma's demo note while sample faces are listed (D-108, D-143)", () => {
    expect(html).toMatch(/<h1[^>]*>Faces<\/h1>/);
    expect(html).toContain("Lookalike and era faces, each a step-by-step recipe. Every footballer comes with a build to match.");
    expect(html).toContain(`>${CREDIT_NOTE}<`);
    expect(html).not.toContain("Demo:");
    expect(render([{ ...(cards[0] as FaceCardView), sample: true }])).toContain(`>${DEMO_NOTE}<`);
    expect(empty).not.toContain(CREDIT_NOTE);
  });

  it("has the search field, labelled, with the design's placeholder", () => {
    expect(html).toMatch(/<input[^>]*type="search"/);
    expect(html).toMatch(/<input[^>]*data-testid="search-input"/);
    expect(html).toMatch(/<input[^>]*placeholder="Search faces by name"/);
    expect(html).toMatch(/<input[^>]*aria-label="Search faces by name"/);
    // Clear shows only once something is typed.
    expect(html).not.toContain('aria-label="Clear search"');
  });

  it("has the six kind chips with counts, All pressed (D-68, D-141)", () => {
    const chip = (n: number, label: string, count: number, pressed: boolean) =>
      new RegExp(`<button[^>]*data-testid="filter-chip-${n}"[^>]*aria-pressed="${pressed}"[^>]*>.*?${label}.*?>${count}<`);
    expect(html).toMatch(chip(1, "All", 86, true));
    expect(html).toMatch(chip(2, "Footballers", 77, false));
    expect(html).toMatch(chip(3, "Athletes", 2, false));
    expect(html).toMatch(chip(4, "Musicians", 1, false));
    expect(html).toMatch(chip(5, "Managers", 3, false));
    expect(html).toMatch(chip(6, "Film &amp; TV", 3, false));
  });

  it("shows the first seven faces in their order: kind, plain title, page, picture, no Draft tag", () => {
    const drawn = [
      ["cristiano-ronaldo-2008", "Footballer", "2008 Ronaldo"],
      ["cristiano-ronaldo", "Footballer", "Cristiano Ronaldo"],
      ["neymar-jr-mohawk", "Footballer", "Neymar Jr (Mohawk)"],
      ["lamine-yamal", "Footballer", "Lamine Yamal"],
      ["lebron-james", "Athlete", "LeBron James"],
      ["michael-jackson", "Musician", "Michael Jackson"],
      ["zinedine-zidane", "Footballer", "Zinedine Zidane"],
    ];
    drawn.forEach(([slug, kind, title], i) => {
      const card = html.match(new RegExp(`<a[^>]*data-testid="face-card-${i + 1}"[^>]*>.*?</a>`))?.[0] ?? "";
      expect(card).toContain(`href="/faces/${slug}"`);
      // Chime's own captures for the two faces Chime turned (D-131), CodeName Max's front frame for the rest (D-143).
      const src = `/faces/${slug}-1.webp`;
      expect(card).toMatch(new RegExp(`<img[^>]*src="${src}"`));
      expect(card).toContain(`>${kind}<`);
      expect(card).toContain(`>${title}<`);
    });
    // All published (D-143), so no Draft tag.
    expect(html).not.toContain(">Draft<");
    expect(html).not.toContain("In-game screenshot");
  });

  it("still tags a draft that isn't a sample, and shows the empty slot when it has no picture (D-104 (2))", () => {
    const own = render([ownDraft]);
    expect(own).toContain(">Draft<");
    expect(own).toContain("In-game screenshot");
    expect(own).not.toContain("<img");
  });

  // Audit #27 (29 Nov): the link read the picture's description before the face's name; the title names it now.
  it("shows a face's own picture, when there is one, as decoration in the titled link", () => {
    const withPicture = render([{ ...(cards[0] as FaceCardView), picture: { src: "/faces/x-1.webp", alt: "Chime's Pro in FC 27, front view" } }]);
    expect(withPicture).toMatch(/<img[^>]*src="\/faces\/x-1.webp"/);
    expect(withPicture).toMatch(/<img[^>]*alt=""/);
    expect(withPicture).not.toContain("front view");
    expect(withPicture).not.toContain("In-game screenshot");
  });

  it("ends the grid with the last face: no Missing a face tile (D-130)", () => {
    expect(html).not.toContain("missing-face-tile");
    expect(html).not.toContain("Missing a face?");
  });

  it("asks for a face only through the Request a face button on the chips' row, with no panel (D-142)", () => {
    expect(html).not.toContain("Who should we make next?");
    expect(html).not.toContain("Ask for a face, or vote for one someone already asked for");
    expect(html).not.toContain("request-face-link");
    expect(html).toMatch(/<a[^>]*href="\/faces\/request"[^>]*data-testid="request-face-top"|<a[^>]*data-testid="request-face-top"[^>]*href="\/faces\/request"/);
    expect(html).toContain("Request a face");
  });

  it("with no faces shows the no-results card and Request a face, without the grid, tile or panel", () => {
    expect(empty).toContain('data-testid="faces-empty"');
    expect(empty).toContain("No faces here yet");
    expect(empty).toContain("Ask for it, and vote for what we make next");
    expect(empty).toMatch(/<a[^>]*href="\/faces\/request"[^>]*>.*?Request a face/);
    expect(empty).not.toContain("face-card-");
    expect(empty).not.toContain("missing-face-tile");
    expect(empty).not.toContain("Who should we make next?");
    expect(empty).toMatch(/data-testid="filter-chip-1"[^>]*>.*?All.*?>0</);
  });
});
