import { expect, test } from "@playwright/test";

// D-146 (3 Dec): Submit became Create. Its tabs, New build (/create), My builds (/create/builds) and Club pages
// (/create/clubs), share the sliding pill; the nav's Create is current on each. Request a face went back to Faces, and
// the old /submit addresses send the browser on. Preview only: Club pages needs the database or the stand-in.
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview pages");

const tab = (page: import("@playwright/test").Page, name: string) => page.getByTestId("create-tab").filter({ hasText: name });

test("phone: three tabs at the top; each opens its page, the pill follows, Create stays current in the nav", async ({ page }) => {
  await page.goto("/create");
  const tabs = page.getByRole("navigation", { name: "Create" });
  await expect(tabs.getByTestId("create-tab")).toHaveText(["New build", "My builds", "Club pages"]);
  await expect(tab(page, "New build")).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: "Your build" })).toBeVisible();
  // The tabs sit above the flow's own content.
  const [bar, title] = await Promise.all([tabs.boundingBox(), page.getByRole("heading", { level: 1 }).boundingBox()]);
  expect((bar?.y ?? 0) < (title?.y ?? 0)).toBe(true);
  await tab(page, "My builds").click();
  await expect(page).toHaveURL(/\/create\/builds\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "My builds" })).toBeVisible();
  await expect(tab(page, "My builds")).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("bottom-nav").getByRole("link", { name: "Create" })).toHaveAttribute("aria-current", "page");
  await tab(page, "Club pages").click();
  await expect(page).toHaveURL(/\/create\/clubs\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Club pages" })).toBeVisible();
  // Every tab is a 44 px target (CLAUDE.md), and all three fit on one row at 360 px.
  const tops = new Set<number>();
  for (const t of await page.getByTestId("create-tab").all()) {
    const hit = await t.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const before = getComputedStyle(el, "::before");
      return { height: Math.max(r.height, parseFloat(before.height) || 0), top: Math.round(r.top) };
    });
    expect(hit.height).toBeGreaterThanOrEqual(44);
    tops.add(hit.top);
  }
  expect(tops.size).toBe(1);
  await tab(page, "New build").click();
  await expect(page).toHaveURL(/\/create\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Your build" })).toBeVisible();
});

test("desktop: the top bar's Create is current on every tab", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/create", "/create/builds", "/create/clubs"]) {
    await page.goto(path);
    await expect(page.getByTestId("top-bar").getByRole("link", { name: "Create" })).toHaveAttribute("aria-current", "page");
  }
});

test("the old Submit addresses move: /submit to Create, /submit/request to Faces' Request a face", async ({ page, request }) => {
  const moves: [string, string][] = [
    ["/submit", "/create"],
    ["/submit/request", "/faces/request"],
  ];
  for (const [from, to] of moves) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers().location).toBe(to);
  }
  await page.goto("/submit/request");
  await expect(page).toHaveURL(/\/faces\/request\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: "Request a face" })).toBeVisible();
});

test("without the host's redirect, the static pages still send the browser on", async ({ page }) => {
  await page.goto("/submit.html");
  await expect(page).toHaveURL(/\/create\/?$/);
  await page.goto("/submit/request.html");
  await expect(page).toHaveURL(/\/faces\/request\/?$/);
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
  await page.goto("/create");
  await tab(page, "My builds").click();
  await expect(page).toHaveURL(/\/create\/builds\/?$/);
  await expect.poll(() => page.evaluate(() => (window as unknown as { entrances: string[] }).entrances.length)).toBeGreaterThan(0);
  const anims = await page.evaluate(() => (window as unknown as { entrances: string[] }).entrances);
  expect(anims.every((a) => a.endsWith(" 40px 0"))).toBe(true);
  expect(anims.filter((a) => a.startsWith("create-tabs"))).toEqual([]);
  expect(anims.filter((a) => a.startsWith("content"))).toEqual([]);
});
