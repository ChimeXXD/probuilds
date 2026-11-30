import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ArchetypeBuildsView } from "@/components/builds/ArchetypeBuildsView";
import { archetypeBuilds, buildCardView } from "@/lib/archetype-page";
import { archetypeNeighbours, archetypeViews } from "@/lib/builds";
import { loadContent } from "@/lib/content/load";
import { sampleOnly } from "./sample-builds";

// The archetype page as the static export renders it (Figma 288:1031 / 290:796 / 290:1084, D-62), from the real
// content with drafts on (the preview). Spark and Finisher have one draft build each (Finisher's is Figma's sample, D-107); Target has none yet.
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true, demoValues: false });
const views = archetypeViews(content.archetypeFile);
const render = (id: string) => {
  const archetype = views.find((v) => v.id === id);
  if (!archetype) throw new Error(id);
  const cards = archetypeBuilds(sampleOnly(content).builds, id).map((b) => buildCardView(b));
  return renderToStaticMarkup(createElement(ArchetypeBuildsView, { archetype, cards, ...archetypeNeighbours(views, id)! }));
};
const spark = render("spark");
const target = render("target");
const finisher = render("finisher");

describe("ArchetypeBuildsView", () => {
  it("has the breadcrumb back to Builds, opening on this archetype", () => {
    expect(spark).toMatch(/<nav aria-label="Breadcrumb"/);
    expect(spark).toMatch(/<a[^>]*href="\/builds#spark"[^>]*>Builds<\/a>/);
    expect(spark).toMatch(/aria-current="page"[^>]*>Spark</);
  });

  it("titles the page with the archetype, its group and build count", () => {
    expect(spark).toMatch(/<h1[^>]*>Spark<\/h1>/);
    expect(spark).toContain("Forward · 1 build");
    expect(target).toMatch(/<h1[^>]*>Target<\/h1>/);
    expect(target).toContain("Forward · 0 builds");
  });

  // D-136 (4): the archetypes either side, one tap away, in the game's order, wrapping round.
  it("links to the archetypes either side, named, wrapping from the last to the first", () => {
    expect(spark).toMatch(/<a[^>]*href="\/builds\/creator"[^>]*rel="prev"|<a[^>]*rel="prev"[^>]*href="\/builds\/creator"/);
    expect(spark).toContain('aria-label="Previous archetype: Creator"');
    expect(spark).toContain('aria-label="Next archetype: Magician"');
    expect(target).toContain('aria-label="Next archetype: Shot Stopper"');
  });

  it("shows the archetype's emblem, named by the archetype (D-106)", () => {
    expect(spark).toMatch(/data-testid="archetype-emblem"[^>]*role="img"[^>]*aria-label="Spark"|role="img"[^>]*aria-label="Spark"[^>]*data-testid="archetype-emblem"/);
    expect(spark).toContain("/art/archetypes/sprite.svg#spark");
  });

  it("shows the draft build as a card linking to its page, values as written", () => {
    // The card holds a link laid over it, named by the title, so its PlayStyle+ badges can be buttons (D-121 (4)).
    const link = /data-testid="build-card-spark-2008-winger"[^>]*>(<a[^>]*>)/.exec(spark)?.[1] ?? "";
    expect(link).toContain('href="/builds/spark/spark-2008-winger"');
    expect(link).toContain('aria-labelledby="build-card-title-spark-2008-winger"');
    expect(spark).toMatch(/<h2 id="build-card-title-spark-2008-winger"/);
    expect(spark).toMatch(/<h2[^>]*><span[^>]*>2008 Winger<\/span><\/h2>/);
    expect(spark).toContain(">Draft<");
    expect(spark).toContain(">RW<");
    expect(spark).toContain(">LW<");
    expect(spark).toContain("Level PLACEHOLDER · PLACEHOLDER cm · PLACEHOLDER kg");
    // Its generated face (Chime, 30 Nov: "for each builds, let us start adding the images that we generated").
    expect(spark).toContain("/builds/faces/players/ronaldo-2008.webp");
  });

  it("has the six key stats and the PlayStyles+ with their badges", () => {
    for (const code of ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]) expect(spark).toContain(`<dt class="type-caption text-text-secondary">${code}</dt>`);
    expect(spark).toContain("PlayStyles+");
    expect(spark).toContain("/art/playstyles-plus/trickster.webp");
    expect(spark).toContain("/art/playstyles-plus/rapid.webp");
    // A placeholder has no description, so it stays plain text, not a button.
    expect(spark).toMatch(/>PLACEHOLDER<\/span><\/span><\/li>/);
  });

  it("carries the version tag and credit line on the card (D-05, D-08)", () => {
    expect(spark).toContain("FC 27 · Season 2 · Not yet checked in game");
    expect(spark).toContain("Made by Chime in game");
  });

  it("draws Figma's sample cards with the sample note once, no Draft tag, version tag or credit (288:1031, D-113)", () => {
    // Figma's three samples and Leski's draft (D-123 (2)).
    expect(finisher).toContain("Forward · 4 builds");
    expect(finisher.split("Sample values: not real builds yet")).toHaveLength(2);
    expect(finisher).toMatch(/<h2[^>]*><span[^>]*>Tall Finisher<\/span><\/h2>/);
    for (const id of ["meta-finisher", "tall-finisher", "quick-finisher"]) {
      const card = new RegExp(`data-testid="build-card-${id}".*?</li>`).exec(finisher)?.[0] ?? "";
      expect(card).toContain("<h2");
      expect(card).not.toContain(">Draft<");
      expect(card).not.toContain("Not yet checked in game");
      expect(card).not.toContain("Made by");
    }
    // Every card takes four rows (its version tag, audit #22); no tile fills a row's gap any more (D-135).
    expect(finisher).not.toContain("submit-tile");
    expect(spark).not.toContain("Sample values");
  });

  // D-135 (Chime, 29 Nov): no dashed "Submit a build" tile anywhere; every archetype page asks with one panel under
  // its builds, at every width.
  it("asks for a build with the panel under the list, and no dashed tile", () => {
    for (const html of [spark, target]) {
      expect(html).not.toContain("submit-tile");
      expect(html).not.toContain("border-dashed");
      expect(html).toMatch(/<a [^>]*href="\/submit"[^>]*data-testid="submit-build-link"|<a [^>]*data-testid="submit-build-link"[^>]*href="\/submit"/);
      expect(html).toContain("Got a build that works?");
    }
  });
});
