import { expect, type Page, test } from "@playwright/test";

// Creators' turn frames (D-123): faces turn by drag with frames cut from a creator's FC 27 tutorial, and the credit
// line names and links that video, "360° turn from <channel>'s video" (rule 5). On both builds since the faces were
// published (D-143, D-144): the frames live in each face's own faces/<slug>/turn/ folder.

const TURNS = [
  ["neymar-jr-mohawk", "CodeName Max", "UOrV95yMy50"],
  ["lebron-james", "CodeName Max", "eV2G-DOTAQI"],
  ["lamine-yamal", "CodeName Max", "IYBrT2yBauQ"],
  ["zinedine-zidane", "CodeName Max", "LlCyI-Fqpr0"],
  ["michael-olise", "CodeName Max", "s1KBQuNvRJc"],
] as const;

/** Drags across the hero picture by `dx` px, slowly enough that it doesn't fling on. */
async function drag(page: Page, dx: number) {
  const box = await page.getByTestId("face-picture-hero").boundingBox();
  if (!box) throw new Error("no hero picture");
  const y = box.y + box.height / 2;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 12 });
  await page.waitForTimeout(80); // rest before letting go: no flick
  await page.mouse.up();
}

for (const [slug, channel, videoId] of TURNS) {
  test(`${slug}: a drag turns the head through its frames, and the turn credits ${channel}'s video`, async ({ page }) => {
    await page.goto(`/faces/${slug}`);
    const img = page.getByTestId("face-picture-hero").locator("img");
    await expect(img).toHaveAttribute("src", `/faces/${slug}-1.webp`);
    await drag(page, 80);
    // 8 px a frame: 80 px to the right is 10 frames on from the front (frame 01), so frame 11. LeBron's turn has 60
    // frames since 1 Dec (4.8 px a frame), so the same drag settles on frame 18, as on Chime's own turns.
    const frame = slug === "lebron-james" ? "18" : "11";
    await expect(img).toHaveAttribute("src", `/faces/${slug}/turn/${frame}.webp`);
    // Frames are cut to the picture's framing and shape, 520 × 640 (D-126).
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(520);
    const credit = page.getByTestId("credit-line").getByRole("link", { name: `360° turn from ${channel}'s video` });
    await expect(credit).toHaveAttribute("href", `https://www.youtube.com/watch?v=${videoId}`);
    await expect(credit).toHaveAttribute("target", "_blank");
  });
}

test("LeBron: the tutorial and the turn are both CodeName Max's, each credited", async ({ page }) => {
  await page.goto("/faces/lebron-james");
  const credit = page.getByTestId("credit-line");
  await expect(credit.getByRole("link", { name: "Tutorial by CodeName Max" })).toHaveAttribute("href", "https://www.youtube.com/watch?v=eV2G-DOTAQI");
  await expect(credit.getByRole("link", { name: "360° turn from CodeName Max's video" })).toBeVisible();
  // Published with its maker credited (D-143): CodeName Max made it in game.
  await expect(credit).toHaveText(/^Made by CodeName Max in game\s*·\s*Tutorial by CodeName Max\s*360° turn from CodeName Max.s video$/);
});

// Chime's own turns (D-131, D-132): 60 frames, a full turn still a 288 px drag (4.8 px a frame), and no video to credit.
for (const slug of ["cristiano-ronaldo-2008", "michael-jackson"]) {
  test(`${slug}: Chime's own 60-frame turn, credited to no video`, async ({ page }) => {
    await page.goto(`/faces/${slug}`);
    const img = page.getByTestId("face-picture-hero").locator("img");
    await expect(img).toHaveAttribute("src", `/faces/${slug}-1.webp`);
    await drag(page, 80);
    // 80 px is 16.7 frames of 4.8 px on from the front (frame 01): it settles on the nearest, 17 on, frame 18.
    await expect(img).toHaveAttribute("src", `/faces/${slug}/turn/18.webp`);
    await expect(page.getByTestId("turn-credit")).toHaveCount(0);
  });
}

test("smooth: once decoded the frames draw on a canvas, blending between frames mid-drag (D-131)", async ({ page }) => {
  await page.goto("/faces/michael-jackson");
  const hero = page.getByTestId("face-picture-hero");
  const canvas = hero.locator("canvas");
  // The frames load once the picture is on screen and the browser is idle; the canvas shows when they are drawn.
  await expect.poll(() => canvas.evaluate((el) => getComputedStyle(el).opacity), { timeout: 10_000 }).toBe("1");
  const box = (await hero.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  // Half a frame (2 px of 4.8): the canvas changes although no whole frame was reached, and the <img> keeps frame 01.
  const before = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await page.mouse.move(box.x + box.width / 2 + 2, y);
  await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL())).not.toBe(before);
  await expect(hero.locator("img")).toHaveAttribute("src", "/faces/michael-jackson-1.webp");
  await page.mouse.up();
});

test("Donald Trump's frames are kept but his face is not on the site (D-123)", async ({ page }) => {
  const res = await page.goto("/faces/donald-trump");
  expect(res?.status()).toBe(404);
  // Kept out of public/ (D-124): not even a direct link serves them.
  for (const path of ["/sample/faces/donald-trump/turn/01.webp", "/faces/donald-trump/turn/01.webp"]) {
    expect((await page.request.get(path)).status()).toBe(404);
  }
});

test.describe("computer", () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false });

  test("the turn credit thickens its underline on hover (D-121 (1))", async ({ page }) => {
    await page.goto("/faces/zinedine-zidane");
    const link = page.getByTestId("turn-credit");
    const thickness = () => link.evaluate((el) => getComputedStyle(el).textDecorationThickness);
    await page.mouse.move(0, 0);
    const rest = await thickness();
    await link.hover();
    await expect.poll(thickness).not.toBe(rest);
  });
});
