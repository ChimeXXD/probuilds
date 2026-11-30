import { expect, test } from "@playwright/test";
import { countLine } from "./content-builds";

// The archetype page (Figma 288:1031 / 290:796 / 290:1084, D-62): one static page per archetype. Preview only
// (D-105): the builds are drafts. Emblems ship since D-106. Each archetype has Figma's samples (D-107) where it has any,
// plus the builds read from creators' videos (D-123 (2), D-135), so counts and order come from content/builds.
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview page");

test("archetype: See Finisher builds opens the Finisher page, and the breadcrumb goes back to it", async ({ page }) => {
  await page.goto("/builds#finisher");
  await page.getByRole("link", { name: "See Finisher builds" }).click();
  await expect(page).toHaveURL(/\/builds\/finisher$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Finisher");
  await expect(page.getByText(countLine("Forward", "finisher"), { exact: true })).toBeVisible();
  await expect(page.getByTestId("build-card-meta-finisher")).toBeVisible();
  await expect(page.getByRole("img", { name: "Finisher", exact: true })).toBeVisible();
  await expect(page.getByTestId("bottom-nav").getByRole("link", { name: "Builds" })).toHaveAttribute("aria-current", "page");
  const crumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumb.getByText("Finisher")).toHaveAttribute("aria-current", "page");
  await crumb.getByRole("link", { name: "Builds" }).click();
  await expect(page).toHaveURL(/\/builds#finisher$/);
  await expect(page.getByTestId("emblem-finisher")).toHaveAttribute("aria-pressed", "true");
});

test("archetype: Finisher shows Figma's three sample cards in its order, marked once as samples (288:1031)", async ({ page }) => {
  await page.goto("/builds/finisher");
  await expect(page.getByText("Sample values: not real builds yet", { exact: true })).toBeVisible();
  // The Meta pick first, then the Recommended builds (Tall Finisher, Leski's and WhiteGamer7's, D-135), then the rest:
  // Figma's three keep their order among them.
  const ids = await page.locator("[data-testid^=build-card-]").evaluateAll((els) => els.map((el) => el.getAttribute("data-testid")!.slice(11)));
  expect(ids[0]).toBe("meta-finisher");
  expect(ids.indexOf("tall-finisher")).toBeLessThan(ids.indexOf("quick-finisher"));
  const tall = page.getByTestId("build-card-tall-finisher");
  await expect(tall.locator("a").first()).toHaveAttribute("href", "/builds/finisher/tall-finisher");
  await expect(tall.getByText("Recommended", { exact: true })).toBeVisible();
  await expect(tall.getByText("Level 55 · 193 cm · 88 kg")).toBeVisible();
  await expect(tall.getByText("Precision Header")).toBeVisible();
  const quick = page.getByTestId("build-card-quick-finisher");
  await expect(quick.getByText("Level 55 · 173 cm · 72 kg")).toBeVisible();
  await expect(quick.getByText("Rapid")).toBeVisible();
  // The sample cards carry no Draft tag or credit; the note marks them (D-113). Every card has its version tag (rule 4,
  // audit #22). Leski's draft has all three.
  for (const id of ["meta", "tall", "quick"]) {
    const sample = page.getByTestId(`build-card-${id}-finisher`);
    await expect(sample.getByText("Draft", { exact: true })).toHaveCount(0);
    await expect(sample.getByText("FC 27 · Season 2 · Not yet checked in game")).toBeVisible();
    await expect(sample.getByText(/Made by/)).toHaveCount(0);
  }
  const leski = page.getByTestId("build-card-finisher-leski");
  await expect(leski.getByText("Draft", { exact: true })).toBeVisible();
  await expect(leski.getByText("FC 27 · Season 2 · Not yet checked in game")).toBeVisible();
  // On a 393 px phone: one build per row, full width, one after another (the redesign, Chime 30 Nov).
  await page.setViewportSize({ width: 393, height: 852 });
  const meta = await page.getByTestId("build-card-meta-finisher").boundingBox();
  const second = await page.locator("[data-testid^=build-card-]").nth(1).boundingBox();
  expect(meta && [Math.round(meta.x), Math.round(meta.width)]).toEqual([0, 393]);
  expect(meta && second && Math.round(second.y - (meta.y + meta.height))).toBeGreaterThanOrEqual(0);
});

// The redesign (Chime, 30 Nov): the builds as one ruled list; the head is split in two, the stat chart on the right.
test("archetype on desktop: one build per row across the 1200 px column, the chart beside the name", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/builds/finisher");
  const cards = page.locator("[data-testid^=build-card-]");
  const boxes = await Promise.all([0, 1, 2, 3].map((i) => cards.nth(i).boundingBox()));
  expect(boxes.map((b) => b && [Math.round(b.x), Math.round(b.width)])).toEqual([
    [120, 1200],
    [120, 1200],
    [120, 1200],
    [120, 1200],
  ]);
  expect(boxes.every((b, i) => i === 0 || (b && boxes[i - 1] && b.y > boxes[i - 1]!.y))).toBe(true);
  const chart = await page.getByRole("img", { name: /^Meta Finisher: PAC/ }).boundingBox();
  expect(chart && chart.x).toBeGreaterThan(720);
  // Pointing at a build draws it in the chart.
  await cards.nth(3).hover();
  await expect(page.getByRole("img", { name: new RegExp(`^${await cards.nth(3).getByRole("heading", { level: 2 }).innerText()}: PAC`, "i") })).toBeVisible();
});

test("archetype on tablet: one build per row, its six stats beside the name", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1100 });
  await page.goto("/builds/finisher");
  const card = page.getByTestId("build-card-meta-finisher");
  expect((await card.boundingBox())?.width).toBe(834);
  const name = await card.getByRole("heading", { level: 2 }).boundingBox();
  const pac = await card.getByText("PAC", { exact: true }).boundingBox();
  expect(name && pac && pac.x).toBeGreaterThan(name!.x + 200);
});

test("archetype: the position row narrows the list and the stats sort it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/builds/finisher");
  const cards = page.locator("[data-testid^=build-card-]");
  const all = await cards.count();
  await page.getByRole("button", { name: "LW", exact: true }).click();
  expect(await cards.count()).toBeLessThan(all);
  await page.getByRole("button", { name: "All positions" }).click();
  await page.getByRole("button", { name: "Sort by PAC" }).click();
  const pac = await cards.evaluateAll((els) => els.map((el) => Number(el.querySelector("dd")?.textContent)));
  expect(pac).toEqual([...pac].sort((a, b) => b - a));
});

test("archetype: the draft build's card shows demo values in place of unrecorded ones (D-126), its version tag and credit", async ({ page }) => {
  await page.goto("/builds/spark");
  await expect(page.getByText(countLine("Forward", "spark"), { exact: true })).toBeVisible();
  const card = page.getByTestId("build-card-spark-2008-winger");
  await expect(card.getByRole("link", { name: "2008 Winger" })).toHaveAttribute("href", "/builds/spark/spark-2008-winger");
  await expect(card.getByRole("heading", { level: 2 })).toHaveText("2008 Winger");
  await expect(card.getByText("Draft", { exact: true })).toBeVisible();
  await expect(card.getByText("Level 55 · 180 cm · 75 kg")).toBeVisible();
  await expect(card.getByText("FC 27 · Season 2 · Not yet checked in game")).toBeVisible();
  await expect(card.getByText("Made by Chime in game")).toBeVisible();
  for (const code of ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]) await expect(card.getByText(code, { exact: true })).toBeVisible();
  await expect(card.getByText("Trickster")).toBeVisible();
  // The badges and the default face load.
  for (const img of await card.locator("img").all()) expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
});

// D-135 (Chime, 29 Nov): the dashed Submit tile is gone; one panel under the builds asks for one, at every width.
test("archetype: the panel under the builds asks for a build, on phone, tablet and desktop", async ({ page }) => {
  for (const [width, height] of [[390, 844], [834, 1100], [1440, 1000]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/builds/spark");
    await expect(page.getByTestId("submit-tile")).toHaveCount(0);
    const link = page.getByTestId("submit-build-link");
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "/submit");
    const list = await page.getByTestId("build-card-spark-2008-winger").boundingBox();
    expect((await link.boundingBox())!.y).toBeGreaterThan(list!.y + list!.height);
  }
  // Desktop: the 1200 px column starts at 120.
  expect((await page.getByRole("navigation", { name: "Breadcrumb" }).boundingBox())?.x).toBe(120);
});

test("archetype: every archetype has its page, and an unknown one is the 404", async ({ page, request }) => {
  for (const id of ["shot-stopper", "sweeper-keeper", "progressor", "boss", "marauder", "disruptor", "recycler", "maestro", "creator", "spark", "magician", "finisher", "target"]) {
    expect((await request.get(`/builds/${id}`)).status(), id).toBe(200);
  }
  expect((await page.goto("/builds/no-such-archetype"))?.status()).toBe(404);
});
