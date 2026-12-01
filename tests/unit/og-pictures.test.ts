import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Every build picture has the JPEG copy its link preview draws (next/og can't read WebP): scripts/og-pictures.sh.
describe("link preview pictures", () => {
  const pictures = readdirSync("content/builds").flatMap((f) => {
    const file = (JSON.parse(readFileSync(`content/builds/${f}`, "utf8")) as { picture?: { file?: string } | null }).picture?.file;
    return file ? [file] : [];
  });
  it("has builds with pictures", () => expect(pictures.length).toBeGreaterThan(0));
  for (const file of new Set(pictures)) {
    it(`${file} has its preview copy`, () => expect(existsSync(`src/lib/og/pictures/${file.replace(/\.[^.]+$/, "")}.jpg`)).toBe(true));
  }
});
