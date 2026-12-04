import { expect, type Page, test } from "@playwright/test";

// The landing's face suggestions sit on top of everything under the search (Chime, 4 Dec: "this text … just merges with
// the dropdown … let the dropdown be on top of the text below … a solid frame"; Sharon found it on 3 Dec). The lines under
// the search, "Or pick a build for your position" and "Builds for all 13 archetypes in FC 27", rise in with an animation,
// which made each its own layer, painted after the search and so over its open menu. The search is now its own layer
// above them (public/landing/index.html, .find).

/** Opens the menu as a visitor does (a tap in the field) and waits for every entrance animation to end. */
async function openMenu(page: Page) {
  await page.goto("/");
  await page.locator("#q").click();
  await expect(page.locator("#suggest .opt").nth(4)).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity));
}

/** For each line under the search that the menu covers, whether the menu is what the visitor sees at its middle. */
function covered(page: Page) {
  return page.evaluate(() => {
    const menu = document.querySelector("#suggest")!.getBoundingClientRect();
    return [".alt", ".proof p"].flatMap((sel) => {
      const r = document.querySelector(sel)!.getBoundingClientRect();
      const x = r.left + 20;
      const y = r.top + r.height / 2;
      if (y < menu.top || y > menu.bottom || x < menu.left || x > menu.right) return [];
      const hit = document.elementFromPoint(x, y);
      return [{ line: sel, onTop: Boolean(hit?.closest("#suggest")) }];
    });
  });
}

for (const size of [null, { width: 1280, height: 900 }]) {
  test(`the face suggestions cover the lines under the search, nothing shows through (${size ? "desktop" : "phone"})`, async ({ page }) => {
    if (size) await page.setViewportSize(size);
    await openMenu(page);
    const lines = await covered(page);
    // The menu reaches over "Or pick a build" at least, as in Chime's recording; each line it covers stays under it.
    expect(lines.map((l) => l.line)).toContain(".alt");
    for (const l of lines) expect(l, l.line).toEqual({ line: l.line, onTop: true });
  });
}

test("the suggestions are a solid panel in both themes", async ({ page }) => {
  for (const theme of ["dark", "light"]) {
    await openMenu(page);
    if (theme === "light") {
      await page.locator("#theme").click();
      await page.locator("#q").click();
    }
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator("#suggest")).toBeVisible();
    // A solid colour, no see-through: rgb(r, g, b), not rgba(…, a) with a below 1.
    const bg = await page.locator("#suggest").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg, theme).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
  }
});
