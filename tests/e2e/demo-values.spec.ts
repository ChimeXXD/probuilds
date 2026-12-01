import { expect, test } from "@playwright/test";

// D-126: the preview never shows the word PLACEHOLDER; drafts carry demo values. The share card's back (Chime's
// screenshot, 28 Nov) kept every attribute row on one line, and the sample builds list their PlayStyles.
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview pages");

const PAGES = [
  "/",
  "/faces",
  "/faces/cristiano-ronaldo-2008",
  "/faces/lebron-james",
  "/builds/finisher",
  "/builds/maestro",
  "/builds/spark",
  "/builds/finisher/quick-finisher",
  "/builds/finisher/finisher-leski",
  "/builds/maestro/maestro-leski",
  "/builds/spark/spark-2008-winger",
];

for (const path of PAGES) {
  test(`demo values: no PLACEHOLDER on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    expect(await page.locator("body").innerText()).not.toContain("PLACEHOLDER");
  });
}

test("demo values: the share card's back keeps every attribute row on one line, nothing overlapping", async ({ page }) => {
  await page.goto("/builds/finisher/quick-finisher");
  await page.getByRole("button", { name: "Share build" }).click();
  const cards = page.getByRole("dialog", { name: "Share build" }).getByTestId("share-cards");
  await expect(cards).toBeVisible();
  expect(await cards.innerText()).not.toContain("PLACEHOLDER");
  const rows = cards.locator("li").filter({ has: page.locator("span") });
  expect(await rows.count()).toBeGreaterThan(20);
  const broken = await rows.evaluateAll((lis) =>
    lis.flatMap((li) => {
      const name = li.firstElementChild as HTMLElement | null;
      if (!name) return [];
      // A name that wraps is taller than its row; a row whose content spills overlaps the next one.
      const wraps = name.getBoundingClientRect().height > li.getBoundingClientRect().height + 1;
      return wraps || li.scrollWidth > li.clientWidth + 1 ? [li.textContent] : [];
    }),
  );
  expect(broken).toEqual([]);
});

test("demo values: a sample build lists its PlayStyles, not only its PlayStyles+", async ({ page }) => {
  await page.goto("/builds/finisher/quick-finisher");
  const heading = page.getByRole("heading", { name: "PlayStyles", exact: true });
  await expect(heading).toBeVisible();
  await expect(page.getByText("Finesse Shot").filter({ visible: true }).first()).toBeVisible();
});

test("share sheet: Save images and Copy link keep one line and stay inside the sheet at 320, 360 and 390 px", async ({ page }) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/builds/finisher/meta-finisher");
    await page.getByRole("button", { name: "Share build" }).click();
    const sheet = page.getByRole("dialog", { name: "Share build" });
    for (const name of ["Save images", "Copy link"]) {
      const box = (await sheet.getByRole("button", { name }).boundingBox())!;
      expect(box.height, `${name} at ${width}`).toBe(52); // one line, full height (stacked under 360 px)
      expect(box.x, `${name} at ${width}`).toBeGreaterThanOrEqual(15);
      expect(box.x + box.width, `${name} at ${width}`).toBeLessThanOrEqual(width - 15);
    }
  }
});
