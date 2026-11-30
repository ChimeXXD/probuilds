import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";

// Chime, 30 Nov (D-139): no archetype lists more than two Recommended builds, drafts included.
const content = loadContent(join(process.cwd(), "content"), { includeDrafts: true });

describe("Recommended badges", () => {
  it("are at most two per archetype", () => {
    const counts = new Map<string, number>();
    for (const b of content.builds) if (b.badge === "recommended") counts.set(b.archetype.id, (counts.get(b.archetype.id) ?? 0) + 1);
    for (const [archetype, n] of counts) expect(n, archetype).toBeLessThanOrEqual(2);
  });
});
