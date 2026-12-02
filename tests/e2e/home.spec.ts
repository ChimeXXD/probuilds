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
  for (const href of ["/faces", "/builds", "/changelog", "/submit"]) {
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
  await expect(page.locator('a[href="/submit/request"]')).toHaveCount(0);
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
