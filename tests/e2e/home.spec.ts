import { expect, test } from "@playwright/test";

// Home is the landing page on both builds since launch (D-144; Chime, 30 Nov: "replace it with the landing page that
// we built"): a self-contained page, public/landing/index.html, copied to "/" after the build (scripts/preview-home.mjs).
// The app's own Home (D-75 to D-78) is no longer served. The landing's pictures are files under /landing/img/, not
// inline, so the page itself stays small (D-144).

const NOTICE = "Not endorsed by or affiliated with EA or its licensors. Not endorsed by the people named.";

test("home is the landing: its heading, the notice (rule 3), and links into the app", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Look like a legend.");
  await expect(page.getByText(NOTICE).first()).toBeVisible();
  for (const href of ["/faces", "/builds", "/changelog", "/create"]) {
    await expect(page.locator(`a[href="${href}"]`).first()).toBeAttached();
  }
});

test("every link on the landing leads to a page this build has, and every picture loads", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
  for (const href of new Set(hrefs)) expect((await request.get(href)).status(), href).toBe(200);
  const pictures = await page.evaluate(() =>
    [...new Set([...document.documentElement.outerHTML.matchAll(/\/landing\/img\/[\w.]+/g)].map((m) => m[0]))],
  );
  expect(pictures.length).toBeGreaterThan(0);
  for (const src of pictures) expect((await request.get(src)).status(), src).toBe(200);
});

test("the landing doesn't offer Request a face while its database waits (D-144)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Can I ask for a face?")).toHaveCount(0);
  await expect(page.locator('a[href="/faces/request"]')).toHaveCount(0);
});

test("the landing's face search knows every face and stays on this site; nothing loads from another site", async ({ page }) => {
  const elsewhere: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1")) elsewhere.push(r.url());
  });
  await page.goto("/");
  await page.locator("#q").fill("guardiola");
  await expect(page.locator("#suggest .opt")).toHaveText([/Pep Guardiola/]);
  // The landing itself (its fonts and pictures are self-hosted); the face page's tutorial thumbnail comes after.
  expect(elsewhere).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/faces\/pep-guardiola\/?$/);
});

test("the FPC community link opens the landing at its own address, canonical to the home page (2 Dec)", async ({ page }) => {
  const response = await page.goto("/fpc");
  expect(response?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe("/fpc");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://probuilds.club/");
});

// Sharon's review, 3 Dec
test("the open face suggestions cover the lines under the search, nothing shows through", async ({ page }) => {
  await page.goto("/");
  await page.locator("#q").fill("r");
  const menu = page.locator("#suggest");
  await expect(menu).toBeVisible();
  await expect(page.locator("#suggest .opt").nth(3)).toBeVisible();
  // The "pick a build" line sits under the menu: whatever is on top at its place must be the menu
  const onTop = await page.evaluate(() => {
    const alt = document.querySelector(".alt")!.getBoundingClientRect();
    const hit = document.elementFromPoint(alt.left + 20, alt.top + alt.height / 2);
    return Boolean(hit && hit.closest("#suggest"));
  });
  expect(onTop).toBe(true);
});

test("the archetype picker's button keeps its place whichever archetype is picked", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1112 }); // where it jumped: tablet and up (Sharon's screenshots)
  await page.goto("/");
  const cta = page.locator("#pick-cta");
  const place = () => cta.evaluate((a) => {
    const r = a.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top + scrollY) };
  });
  await page.locator('.arch[data-arch="sweeper-keeper"]').click();
  await expect(cta).toContainText("Sweeper Keeper");
  const long = await place();
  await page.locator('.arch[data-arch="magician"]').click();
  await expect(cta).toContainText("Magician");
  expect(await place()).toEqual(long);
});

test("after a drag, the hero face turns back to the front by itself", async ({ page }) => {
  await page.goto("/");
  const face = page.locator(".dial .face");
  await face.evaluate((el) => el.scrollIntoView({ block: "center" })); // clear of the phone tab bar
  // Let the one intro turn (1.3 s in, 2.2 s long) finish, so it can't be what brings the face back
  await page.waitForTimeout(4000);
  const box = (await face.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.3, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3 + 90, y, { steps: 6 });
  await page.mouse.up();
  await expect(face).not.toHaveAttribute("aria-valuenow", "0");
  await expect(face).toHaveAttribute("aria-valuetext", "Front", { timeout: 5000 });
});

// Sharon picked Drift, Tick sweep and Sheen for the hero face (4 Dec)
test("now and then a light runs round the dial's ticks, then glances across the face", async ({ page }) => {
  await page.goto("/");
  await page.locator(".dial .face").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(page.locator(".dial .ticks line.lit").first()).toBeAttached({ timeout: 9000 });
  await expect(page.locator(".dial .sheen.run")).toBeAttached({ timeout: 5000 });
});

test("with reduced motion the hero face keeps still: no light, no float", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator(".dial .face").evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(7000);
  await expect(page.locator(".dial .ticks line.lit")).toHaveCount(0);
  await expect(page.locator(".dial .sheen.run")).toHaveCount(0);
  expect(await page.locator(".dial .face img").evaluate((img) => getComputedStyle(img).animationName)).toBe("none");
});
