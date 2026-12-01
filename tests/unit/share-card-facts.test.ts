import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { OverviewCard } from "@/components/builds/ShareCards";
import { buildPageView } from "@/lib/build-page";
import { loadContent } from "@/lib/content/load";

// The share card's facts row (D-145): positions three to a row, up to six, and room for three-digit values.
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true, demoValues: false });
const build = content.builds[0];
if (!build) throw new Error("no build");
const base = buildPageView(build, content.archetypeFile.sources).share.overview;
const render = (overview: typeof base) => renderToStaticMarkup(createElement(OverviewCard, { card: overview }));
const chips = (html: string) => [...(/data-testid="card-positions"[^>]*>(.*?)<\/div>/.exec(html)?.[1] ?? "").matchAll(/<span[^>]*>([^<]*)<\/span>/g)].map((m) => m[1]);

describe("share card facts row", () => {
  it("shows six positions in a three-column grid", () => {
    const html = render({ ...base, positions: ["ST", "CF", "LW", "RW", "CAM", "LWB"] });
    expect(html).toContain("grid-cols-3");
    expect(chips(html)).toEqual(["ST", "CF", "LW", "RW", "CAM", "LWB"]);
  });

  it("past six, shows the first five and +N", () => {
    const html = render({ ...base, positions: ["ST", "CF", "LW", "RW", "CAM", "LM", "RM"] });
    expect(chips(html)).toEqual(["ST", "CF", "LW", "RW", "CAM", "+2"]);
  });

  it("sets the unit smaller than the number", () => {
    const html = render({ ...base, level: "100", height: "205 cm", weight: "115 kg" });
    expect(html).toMatch(/>100<\/span>/);
    expect(html).toMatch(/>205<\/span><span[^>]*>cm<\/span>/);
    expect(html).toMatch(/>115<\/span><span[^>]*>kg<\/span>/);
  });
});
