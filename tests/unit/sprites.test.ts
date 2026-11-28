import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sprite, SPRITES } from "../../scripts/build-sprites.mjs";

// The icon and emblem sprites (D-128) are built from the single files beside them; this fails while one is stale, so
// a changed or added icon reaches the page. Fix: `npm run sprites`.
describe("icon sprites (D-128)", () => {
  for (const dir of SPRITES as string[]) {
    it(`${dir.split("/public/")[1]}/sprite.svg matches its files`, () => {
      expect(readFileSync(join(dir, "sprite.svg"), "utf8")).toBe(sprite(dir));
    });
  }

  it("has every icon <Icon> can name, each in currentColor", () => {
    const icons = readFileSync(join(process.cwd(), "public", "icons", "sprite.svg"), "utf8");
    const names = readFileSync(join(process.cwd(), "src", "lib", "icons.ts"), "utf8").match(/"[a-z0-9-]+"/g)!.map((n) => n.slice(1, -1));
    for (const name of names) expect(icons).toContain(`<symbol id="${name}" viewBox=`);
    expect(icons).not.toMatch(/(fill|stroke)="#/);
    // A stroke-only icon keeps its file's fill="none", or it draws as a solid black wedge.
    expect(icons).toMatch(/<symbol id="spinner"[^>]* fill="none">/);
  });
});
