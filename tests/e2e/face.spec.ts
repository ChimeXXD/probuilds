import { expect, type Page, test } from "@playwright/test";

// The face page (`/faces/[slug]`, Figma "Phase 2 · Faces"): not started 353:1410, step 2 353:1524, in progress
// 353:1648, finished 372:1984, ticks reset 372:2108; D-71 to D-74, D-79. Preview only (D-105): the faces are Figma's
// samples; 2008 Ronaldo carries Xaiiros's real values since 30 Nov: 60 steps (preset, Skin, Face, Hair, 56 Sculpt).
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview page");

const URL = "/faces/cristiano-ronaldo-2008";
const KEY = "face:cristiano-ronaldo-2008:v2"; // version 2 since it was published (D-143)
const card = (page: Page) => page.getByTestId("step-card");
const next = (page: Page) => page.getByRole("button", { name: "Done, next" });

test("not started: title, version tag, credit, sample note, step 1 (preset) and the sections bar", async ({ page }) => {
  await page.goto(URL);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("2008 Ronaldo");
  await expect(page.getByText("Footballer", { exact: true })).toBeVisible();
  await expect(page.getByTestId("version-tag")).toHaveText("FC 27 · Season 2");
  const credit = page.getByTestId("credit-line");
  await expect(credit).toContainText("Made by Chime in game");
  await expect(credit.getByRole("link", { name: "Tutorial by Xaiiros" })).toHaveAttribute("href", "https://www.youtube.com/watch?v=SHmX5Z8BxFs");
  await expect(page.getByText("Sample recipe: values are placeholders until Chime records this recipe.")).toHaveCount(0);
  await expect(page.getByTestId("face-progress")).toContainText("Step 1 of 60 · Preset");
  await expect(page.getByTestId("section-bar").locator("[data-fill]")).toHaveCount(5);
  await expect(card(page)).toContainText("In the game");
  await expect(card(page)).toContainText("Head › Presets");
  await expect(card(page).getByRole("heading", { name: "Pick the preset" })).toBeVisible();
  await expect(page.getByTestId("value-chip-1")).toContainText("Preset");
  await expect(page.getByTestId("value-chip-1")).toContainText("This face");
  await expect(card(page).getByTestId("preset-picture")).toBeVisible();
  await expect(page.getByRole("button", { name: "Back" })).toBeDisabled();
  await expect(page.getByTestId("next-line")).toHaveText("Next: Customize › Skin · 6 values");
  await expect(page.getByTestId("limits-callout")).toHaveText("The game can't do this exactly: the hairline sits a little higher than the real one.");
  await expect(page.getByTestId("face-picture-hero").getByText("360°")).toBeVisible();
  await expect(page.getByTestId("bottom-nav").getByRole("link", { name: "Faces" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("site-notice")).toBeVisible();
});

test("Done, next walks the drawn screens; Back returns; ticks survive a reload (SPEC flow 2)", async ({ page }) => {
  await page.goto(URL);
  await next(page).click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 2 of 60 · Skin");
  await expect(card(page)).toContainText("Customize › Skin");
  await expect(page.getByTestId("value-chip-1")).toContainText("Skin Tone");
  const values: [string, string][] = [["Complexion", "5"], ["Skin Surface", "21"], ["Freckles", "2"], ["Face Makeup", "1"], ["Lip Makeup", "4"]];
  for (const [i, [label, value]] of values.entries()) {
    await expect(page.getByTestId(`value-chip-${i + 2}`)).toContainText(label);
    await expect(page.getByTestId(`value-chip-${i + 2}`)).toContainText(value);
  }
  await expect(page.getByTestId("next-line")).toHaveText("Next: Customize › Face · 1 value");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 1 of 60 · Preset");
  for (let i = 0; i < 8; i++) await next(page).click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 9 of 60 · Sculpt");
  await expect(card(page)).toContainText("Sculpt › Shape › Fat");
  await expect(card(page).getByRole("heading", { name: "Head · Upper Neck" })).toBeVisible();
  await expect(page.getByTestId("value-chip-1")).toContainText("Down ← → Up");
  await expect(page.getByTestId("value-chip-1")).toContainText("100");
  await expect(page.getByTestId("value-chip-2")).toContainText("78");
  await expect(page.getByTestId("next-line")).toHaveText("Next: Sculpt › Forehead · Upper Forehead · 5 sliders");
  // Sculpt is the current section (5 of its 56 screens); Preset to Hair are done.
  const fills = await page.getByTestId("section-bar").locator("[data-fill]").evaluateAll((els) => els.map((el) => el.getAttribute("data-fill")));
  expect(fills).toEqual(["1", "1", "1", "1", "0.089"]);

  await page.reload();
  await expect(page.getByTestId("face-resume")).toContainText("Continuing from step 9");
  await expect(page.getByTestId("face-progress")).toContainText("Step 9 of 60 · Sculpt");
  await page.getByTestId("face-resume").getByRole("button", { name: "Start over" }).click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 1 of 60 · Preset");
  await expect(page.getByTestId("face-resume")).toHaveCount(0);
});

test("finished: Face done, then the matching build card (D-79)", async ({ page }) => {
  await page.goto(URL);
  await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ step: 60 })), KEY);
  await page.reload();
  await next(page).click();
  await expect(page.getByTestId("face-progress")).toContainText("All 60 steps done");
  await expect(page.getByRole("heading", { name: "Face done" })).toBeVisible();
  await expect(page.getByText("Save it, then check it in a match cutscene, not only in the editor.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Set up the matching build" })).toBeVisible();
  const paired = page.getByTestId("paired-build");
  // 2008 Ronaldo leads to Leski's winger Spark since the faces were published (D-143).
  await expect(paired.locator("a").first()).toHaveAttribute("href", "/builds/spark/spark-leski-winger");
  await expect(paired).toContainText("Level 55 · 175 cm · 60 kg");
  await expect(paired).toContainText("Rapid");
  await expect(page.getByRole("link", { name: "Back to faces" })).toHaveAttribute("href", "/faces");
  await expect(page.getByTestId("next-line")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("face-progress")).toContainText("All 60 steps done");
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 1 of 60 · Preset");
});

test("a bumped version clears the ticks and says so (Figma 372:2108)", async ({ page }) => {
  await page.goto(URL);
  // Seeded before the reloaded page's scripts run: set after the first load, the first page's own read (which runs
  // once it hydrates) could clear the old key before the reload looks for it.
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem("face:cristiano-ronaldo-2008:v0", JSON.stringify({ step: 9 }));
  });
  await page.reload();
  await expect(page.getByTestId("face-reset")).toHaveText("This face was updated. Your ticks start fresh.");
  await expect(page.getByTestId("face-progress")).toContainText("Step 1 of 60 · Preset");
  expect(await page.evaluate(() => localStorage.getItem("face:cristiano-ronaldo-2008:v0"))).toBeNull();
  // The pill may run into the gutter (Figma draws it 357 px in a 353 px column) but never off the screen.
  const [scrollWidth, clientWidth] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scrollWidth).toBe(clientWidth);
});

test("All steps lists the steps; ticking one moves the walk", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("button", { name: "All steps" }).click();
  const dialog = page.getByRole("dialog", { name: "All steps" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-testid^="step-row-"]')).toHaveCount(60);
  await expect(dialog.getByTestId("step-row-9")).toContainText("Head · Upper Neck");
  await dialog.getByTestId("step-tick-2").click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 3 of 60 · Face");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("the tutorial loads only on tap, from youtube-nocookie.com (rule 5)", async ({ page }) => {
  const youtube: string[] = [];
  page.on("request", (r) => /youtube(-nocookie)?\.com/.test(r.url()) && youtube.push(r.url()));
  await page.goto(URL);
  const facade = page.getByTestId("embed-facade");
  await expect(facade).toContainText("How to create CRISTIANO RONALDO in EA FC27");
  await expect(facade).toContainText("Xaiiros · Tap to play");
  // D-135: the poster is the video's own thumbnail, from i.ytimg.com; the player still waits for the tap.
  const thumb = page.getByTestId("embed-thumbnail");
  await expect(thumb).toHaveAttribute("src", "https://i.ytimg.com/vi/SHmX5Z8BxFs/hqdefault.jpg");
  expect(youtube).toEqual([]);
  await facade.click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/SHmX5Z8BxFs\?/);
});

test("the library's cards open their face pages", async ({ page }) => {
  await page.goto("/faces");
  // Found by its title: the library lists faces A to Z (D-159), so a card's number moves as faces are added.
  await page.locator('[data-testid^="face-card-"]', { hasText: "Lamine Yamal" }).click();
  await expect(page).toHaveURL(/\/faces\/lamine-yamal\/?$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lamine Yamal");
  await expect(page.getByTestId("embed-facade")).toContainText("How to Make LAMINE YAMAL (New Look) in EA FC 27");
});

test("tablet: the breadcrumb, a 300 px summary column and the steps beside it, 40 px apart (D-74)", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1194 });
  await page.goto(URL);
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toContainText("Faces/2008 Ronaldo");
  const summary = await page.getByTestId("face-summary").boundingBox();
  const steps = await page.getByTestId("face-steps").boundingBox();
  expect(summary).toMatchObject({ x: 40, width: 300 });
  expect(steps).toMatchObject({ x: 380, width: 414 });
  await expect(page.getByTestId("bottom-nav")).toBeHidden();
});

test("every control on the page is at least 44 px to touch", async ({ page }) => {
  await page.goto(URL);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main a, main button")]
      .filter((el) => el.checkVisibility())
      .map((el) => {
        const r = el.getBoundingClientRect();
        const b = getComputedStyle(el, "::before");
        const wide = b.content !== "none" && b.position === "absolute";
        return { name: el.textContent || el.getAttribute("aria-label"), w: wide ? Math.max(r.width, parseFloat(b.width)) : r.width, h: wide ? Math.max(r.height, parseFloat(b.height)) : r.height };
      })
      .filter((t) => t.w < 44 || t.h < 44),
  );
  expect(small).toEqual([]);
});

test("Start over beside All steps takes you back to step 1 from deep in the walk (Chime, 30 Nov)", async ({ page }) => {
  await page.goto(URL);
  await expect(page.getByTestId("face-start-over")).toHaveCount(0);
  for (let i = 0; i < 9; i++) await next(page).click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 10 of 60");
  await page.getByTestId("face-start-over").click();
  await expect(page.getByTestId("face-progress")).toContainText("Step 1 of 60 · Preset");
  await expect(page.getByTestId("face-start-over")).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("face-resume")).toHaveCount(0);
});
