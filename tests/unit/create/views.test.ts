import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import { byLine, documentCard, documentDraft, draftCard, draftDocument } from "@/lib/create/views";
import { regularOf, SAMPLE_DRAFT } from "@/lib/submit/editor";

// Create's cards (D-146): a saved draft and a club page's build as the site's build card, and a club build back as
// a draft a member can save.
const { archetypeFile } = loadContent(join(process.cwd(), "content"), { includeDrafts: true });
const draft = { ...SAMPLE_DRAFT, title: "Pace Finisher", credit: "Chime" };

describe("cards", () => {
  it("a saved draft is a build card that opens where it's told", () => {
    const card = draftCard(draft, archetypeFile, "/create?edit=abcd2345", "2026-12-03");
    expect(card.href).toBe("/create?edit=abcd2345");
    expect(card.title).toBe("Pace Finisher");
    expect(card.positions).toEqual(["ST"]);
    expect(card.credit).toMatch(/Chime/);
    expect(card.keyStats.length).toBeGreaterThan(0);
  });
  it("a draft that no longer passes still gets a plain card with its name", () => {
    const card = draftCard({ ...draft, attributes: draft.attributes.map((a) => ({ ...a, value: 100 })) }, archetypeFile, "/x", "2026-12-03");
    expect(card.title).toBe("Pace Finisher");
    expect(card.keyStats).toEqual([]);
  });
  it("a club page's document that isn't a build has no card", () => {
    expect(documentCard({ status: "draft" }, archetypeFile, "/c/k7x2m9ab3d/1")).toBeNull();
  });
});

describe("documentDraft", () => {
  it("gives a member back the build as a draft they can save", () => {
    const { document, ok } = draftDocument(draft, archetypeFile, "2026-12-03");
    expect(ok).toBe(true);
    const back = documentDraft(document, archetypeFile);
    expect(back).not.toBeNull();
    expect({ ...back!, plus: [...back!.plus].sort() }).toEqual({ ...draft, plus: [...draft.plus].sort(), regular: regularOf(draft) });
  });
  it("is null for anything that isn't a whole build", () => {
    expect(documentDraft({ status: "draft" }, archetypeFile)).toBeNull();
  });
});

describe("byLine (D-147)", () => {
  it("groups builds front to back, keeping each one's place, and leaves out empty lines", () => {
    const list = ["boss", "finisher", "shot-stopper", "spark", "nope"].map((archetype) => ({ archetype }));
    expect(byLine(list, (b) => b.archetype, archetypeFile).map((l) => [l.label, l.items.map((i) => i.index)])).toEqual([
      ["Forwards", [1, 3, 4]],
      ["Defenders", [0]],
      ["Goalkeepers", [2]],
    ]);
  });
});
