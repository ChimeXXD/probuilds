import { expect, test } from "@playwright/test";

// D-115: on desktop the Build and face pages keep their summary column in view while the long column scrolls. A face
// page's column sticks only when it fits the window; a taller one stays in the flow so its bottom is never hidden. The
// Build page's column (Chime, 30 Nov) sticks from tablet up at any height: a taller one holds once its bottom shows.
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview pages");

const position = (page: import("@playwright/test").Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => getComputedStyle(el).position);

const BUILD = '[data-testid="build-summary"]';

test("build page: in a window too short for the column, it scrolls until its bottom shows, then holds there", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto("/builds/finisher/meta-finisher");
  await expect.poll(() => position(page, BUILD)).toBe("sticky");
  await page.mouse.wheel(0, 3000);
  await expect
    .poll(() => page.locator(BUILD).evaluate((el) => Math.round(window.innerHeight - el.getBoundingClientRect().bottom)))
    .toBe(24);
});

test("build page: the column sticks on a tablet too", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1100 });
  await page.goto("/builds/finisher/meta-finisher");
  await expect.poll(() => position(page, BUILD)).toBe("sticky");
});

for (const [name, url, selector] of [
  ["build", "/builds/finisher/meta-finisher", BUILD],
  ["face", "/faces/cristiano-ronaldo-2008", '[data-testid="face-summary"]'],
] as const) {
  test(`${name} page: the summary column sticks when it fits a 1440 × 900 window`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url);
    await expect.poll(() => position(page, selector)).toBe("sticky");
  });

  test(`${name} page: the summary column scrolls with the page when the window is too short`, async ({ page }) => {
    test.skip(name === "build", "the Build page holds its column instead (above)");
    await page.setViewportSize({ width: 1440, height: 600 });
    await page.goto(url);
    await page.waitForLoadState("networkidle");
    expect(await position(page, selector)).toBe("static");
  });

  test(`${name} page: no sticky column on a phone`, async ({ page }) => {
    await page.goto(url);
    await page.waitForLoadState("networkidle");
    expect(await position(page, selector)).toBe("static");
  });
}
