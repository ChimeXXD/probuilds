import { expect, test } from "@playwright/test";

// D-121 (5): Submit holds both flows as two tabs at the top, "Submit a build" (/submit) and "Request a face"
// (/submit/request), with the shared sliding pill; /faces/request redirects to the Request tab; the nav's Submit is
// current on both. Preview only: both flows are preview pages (D-105).
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview pages");

const tab = (page: import("@playwright/test").Page, name: string) => page.getByTestId("submit-tab").filter({ hasText: name });

test("phone: two tabs at the top; Request a face opens its tab, the pill follows, Submit stays current in the nav", async ({ page }) => {
  await page.goto("/submit");
  const tabs = page.getByRole("navigation", { name: "Submit" });
  await expect(tabs.getByTestId("submit-tab")).toHaveText(["Submit a build", "Request a face"]);
  await expect(tab(page, "Submit a build")).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: "Your build" })).toBeVisible();
  // The tabs sit above the flow's own content.
  const [bar, title] = await Promise.all([tabs.boundingBox(), page.getByRole("heading", { level: 1 }).boundingBox()]);
  expect((bar?.y ?? 0) < (title?.y ?? 0)).toBe(true);
  await tab(page, "Request a face").click();
  await expect(page).toHaveURL(/\/submit\/request\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Request a face" })).toBeVisible();
  await expect(tab(page, "Request a face")).toHaveAttribute("aria-current", "page");
  await expect(tab(page, "Submit a build")).not.toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("bottom-nav").getByRole("link", { name: "Submit" })).toHaveAttribute("aria-current", "page");
  // Every tab is a 44 px target (CLAUDE.md).
  for (const t of await page.getByTestId("submit-tab").all()) {
    const hit = await t.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const before = getComputedStyle(el, "::before");
      return { height: Math.max(r.height, parseFloat(before.height) || 0) };
    });
    expect(hit.height).toBeGreaterThanOrEqual(44);
  }
  await tab(page, "Submit a build").click();
  await expect(page).toHaveURL(/\/submit\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Your build" })).toBeVisible();
});

test("desktop: the top bar's Submit is current on both tabs", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/submit/request");
  await expect(page.getByTestId("top-bar").getByRole("link", { name: "Submit" })).toHaveAttribute("aria-current", "page");
  await page.goto("/submit");
  await expect(page.getByTestId("top-bar").getByRole("link", { name: "Submit" })).toHaveAttribute("aria-current", "page");
});

test("/faces/request moved: the old address opens the Request tab", async ({ page, request }) => {
  const res = await request.get("/faces/request", { maxRedirects: 0 });
  expect(res.status()).toBe(301);
  expect(res.headers().location).toBe("/submit/request");
  await page.goto("/faces/request");
  await expect(page).toHaveURL(/\/submit\/request\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Request a face" })).toBeVisible();
});

test("without the host's redirect, the static page still sends the browser on", async ({ page }) => {
  // The exported page itself (as a host without _redirects would serve it).
  await page.goto("/faces/request.html");
  await expect(page).toHaveURL(/\/submit\/request\/?$/);
});

test("switching tabs: the bar holds still while the page under it slides in from the tab's side", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    // PageMotion's entrance: which of the page's parts it animates, and from where.
    const seen: string[] = [];
    Object.assign(window, { entrances: seen });
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, keyframes, options) {
      const content = document.getElementById("content");
      if (content && this.parentElement === content && Array.isArray(keyframes))
        seen.push(`${(this as HTMLElement).dataset.testid ?? this.id ?? this.tagName} ${String((keyframes[0] as Record<string, unknown>).translate ?? "")}`);
      return animate.call(this, keyframes, options);
    };
  });
  await page.goto("/submit");
  await tab(page, "Request a face").click();
  await expect(page).toHaveURL(/\/submit\/request\/?$/);
  await expect.poll(() => page.evaluate(() => (window as unknown as { entrances: string[] }).entrances.length)).toBeGreaterThan(0);
  const anims = await page.evaluate(() => (window as unknown as { entrances: string[] }).entrances);
  expect(anims.every((a) => a.endsWith(" 40px 0"))).toBe(true);
  expect(anims.filter((a) => a.startsWith("submit-tabs"))).toEqual([]);
  expect(anims.filter((a) => a.startsWith("content"))).toEqual([]);
});
