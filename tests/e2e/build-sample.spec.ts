import { expect, test } from "@playwright/test";

// Figma's sample build (D-107) on the build page: every section the Build frames draw (298:3630), the level-32 state
// (371:1697) and the share sheet's story cards (319:904). Preview only: the sample is a draft.
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview page");

const URL = "/builds/finisher/meta-finisher";

test("sample build: the header says it is a sample, and no Draft tag", async ({ page }) => {
  await page.goto(URL);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Meta Finisher");
  await expect(page.getByText("Sample build · values and prices not checked in game")).toBeVisible();
  await expect(page.getByText("Draft", { exact: true })).toHaveCount(0);
  await expect(page.getByTestId("version-tag")).toHaveText("FC 27 · Season 2");
  // Not until it is checked in game (audit #12, D-134).
  await expect(page.getByText("Played for one match before it's called meta")).toHaveCount(0);
});

test("sample build: every drawn section shows its values, none as a dash", async ({ page }) => {
  await page.goto(URL);
  const main = page.getByRole("main");
  // The level guide at Pro Clubs HQ's prices (D-136): the sample costs 1,293 of level 55's 1,419 AP.
  await expect(main.getByText("AP at level 55: 1,419 · spent 1,293 · left 126")).toBeVisible();
  await expect(page.getByTestId("prices-credit")).toHaveText("Level guide at Pro Clubs HQ's prices · raw values");
  await expect(main.getByText("Level 55 · 185 cm · 80 kg")).toBeVisible();
  const stats = [["PAC", "88"], ["SHO", "80"], ["PAS", "58"], ["DRI", "84"], ["DEF", "38"], ["PHY", "66"]] as const;
  for (const [code, value] of stats) {
    await expect(main.locator("dl").first().getByText(code, { exact: true }).locator("xpath=..")).toContainText(value);
  }
  await expect(page.getByTestId("all-of-it")).toHaveText("All of it at level 55Every step of the build fits, with 126 AP to spare.");
  await expect(main.getByText(/^Targets Ball Control, Composure, Reactions: one at 92, two at 90\./)).toBeVisible();
  await expect(main.getByText("Unlocked by this build at level 55")).toBeVisible();
  // The guide reaches the specialization's targets first (D-137 (1)).
  await expect(main.getByText("Following the level guide, it unlocks from level 20. Counts raw values only.")).toBeVisible();
  await expect(main.getByText("Controlled Explosive")).toBeVisible();
  await expect(main.getByRole("listitem").filter({ hasText: "Finishing" })).toContainText("94");
  await expect(main.getByText(/^Draft only: PlayStyle icons are EA's art/)).toBeVisible();
  await expect(main.getByText("–", { exact: true })).toHaveCount(0);
});

// D-136 (2): any level, with the attributes at that level; Figma's level-32 state, now worked out at real prices.
test("sample build: at level 32 the guide spends all 724 AP, says what's short, and the attributes follow", async ({ page }) => {
  await page.goto(URL);
  const level = page.getByTestId("level-switch");
  const finishing = page.getByRole("main").getByRole("listitem").filter({ hasText: "Finishing" });
  await expect(finishing).toContainText("94");
  await page.getByRole("slider", { name: "Your level" }).fill("32");
  await expect(level.getByLabel("Level", { exact: true })).toHaveText("32");
  await expect(level.getByText("AP at level 32: 724 · spent 724 · left 0")).toBeVisible();
  // Past level 20 the specialization is unlocked, so the callout says only what's short.
  await expect(page.getByTestId("level-short")).toHaveText("At level 32 you're 569 AP short of this build.");
  await expect.poll(async () => Number((await finishing.locator(":scope > span").first().textContent())?.match(/\d+/)?.[0])).toBeLessThan(94);
  await level.getByRole("button", { name: "Level up" }).click();
  await expect(level.getByLabel("Level", { exact: true })).toHaveText("33");
  await page.getByRole("slider", { name: "Your level" }).fill("55");
  await expect(page.getByTestId("level-short")).toHaveCount(0);
});

test("sample build: the level slider takes any level from 1 to 55", async ({ page }) => {
  await page.goto(URL);
  const slider = page.getByRole("slider", { name: "Your level" });
  await expect(slider).toHaveValue("55");
  await slider.fill("35");
  await expect(slider).toHaveValue("35");
  await expect(page.getByTestId("level-short")).toBeVisible();
  // The control is at least 44 px tall to touch.
  expect((await slider.boundingBox())?.height).toBeGreaterThanOrEqual(44);
});

test("sample build: the share sheet shows one card that flips, the hint, Save images and the caption (D-117)", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "Share build" }).click();
  const dialog = page.getByRole("dialog", { name: "Share build" });
  const card = dialog.getByTestId("share-cards");
  // Both sides are in the card (Save images makes both), the front turned to the viewer.
  await expect(card.getByRole("figure", { name: "Share card 1 of 2" })).toContainText("probuilds.club/builds/finisher/meta-finisher");
  await expect(card.getByRole("figure", { name: "Share card 2 of 2" })).toContainText("Meta Finisher · Level 55 · Finisher");
  await expect(dialog.getByText("Tap to flip", { exact: true })).toBeVisible();
  const flip = card.getByRole("button", { name: /Tap to flip/ });
  await expect(flip).toHaveAttribute("aria-pressed", "false");
  await expect(dialog.getByRole("button", { name: "Save images" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Copy link" })).toBeVisible();
  await expect(dialog.getByText("Saves both cards to your photos", { exact: true })).toBeVisible();
  // A tap turns it over to the Attributes; another turns it back.
  await flip.click();
  await expect(flip).toHaveAttribute("aria-pressed", "true");
  await expect(flip).toHaveAccessibleName("Card 2 of 2. Tap to flip");
  await flip.press("Enter");
  await expect(flip).toHaveAttribute("aria-pressed", "false");
  // Phone: the card is 0.625 of 360 × 640.
  const box = await card.boundingBox();
  expect(box && [Math.round(box.width), Math.round(box.height)]).toEqual([225, 400]);
});

test("sample build: the flip card is 311 × 552 on tablet and desktop, 270 × 480 on short screens (D-118)", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "phone-390", "sets its own viewports");
  for (const [width, height, size] of [[834, 1194, [311, 552]], [1440, 900, [311, 552]], [1440, 800, [270, 480]]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto(URL);
    await page.getByRole("button", { name: "Share build" }).click();
    const card = page.getByRole("dialog", { name: "Share build" }).getByTestId("share-cards");
    // From tablet the dialog scales in from 0.96; measure once it has landed.
    await expect.poll(async () => { const b = await card.boundingBox(); return b && [Math.round(b.width), Math.round(b.height)]; }, { message: `${width} × ${height}` }).toEqual([...size]);
  }
});

test("sample build: the Attributes heading sits where every Build frame puts it (298:3630, 306:794, 306:1286)", async ({ page }, testInfo) => {
  // Sets its own viewports, so one project is enough.
  test.skip(testInfo.project.name !== "phone-390", "viewport-independent of the project");
  // Figma's target rows are 20.3 px and its PlayStyles+ list 36 px on phone and tablet (36.8 on desktop); rounding
  // them moved everything below by up to a pixel. Phone is 24 px above Figma's place since D-134 (5) (no "Played for
  // one match" line under an unchecked build). The places are macOS text metrics, as Figma's and Safari's are: Linux
  // (CI, which runs this preview suite since D-134 (4)) sets the same text a few pixels taller, 4 px at 834 and 24 at
  // 393. So the places are checked on macOS, and Figma's spacing everywhere: 48 px under the PlayStyles list on phone,
  // 40 from tablet.
  const mac = process.platform === "darwin";
  // Phone 28 px lower since D-136 (2): the prices' credit line under the level switch.
  for (const [width, y, gap] of [[393, 1702.13, 48], [834, 1244.31, 40], [1440, 1093.69, 40]] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    // Figma draws a current-season build; since Season 3 (D-152) this one tops its summary with the older-season warning.
    await page.addStyleTag({ content: "[data-testid=preview-bar],[data-testid=older-season]{display:none!important}" });
    // Positions depend on the web fonts' metrics; measure only once they are in.
    await page.evaluate(() => document.fonts.ready);
    const rows = page.getByRole("list", { name: "Unlock targets" }).getByRole("listitem");
    expect((await rows.first().boundingBox())?.height).toBeCloseTo(20.3, 1);
    const [top, above] = await page.getByRole("heading", { level: 2, name: "Attributes" }).evaluate((el) => {
      let block: Element | null = el;
      while (block && !block.previousElementSibling) block = block.parentElement;
      return [el.getBoundingClientRect().top + scrollY, block!.previousElementSibling!.getBoundingClientRect().bottom + scrollY];
    });
    expect(Math.abs(top - above - gap), `${width}: gap ${top - above}`).toBeLessThan(0.5);
    if (mac) expect(Math.abs(top - y), `${width}: ${top}`).toBeLessThan(0.5);
  }
});
