import { expect, test } from "@playwright/test";
import { FOOTER, NAV, PREVIEW } from "./mode";

// The frame on every page, from Figma: Top bar (205:407), Bottom nav (282:521, phone only) and Footer notice
// (205:434). Sizes are the design's: top bar 60 px on phone and 72 px from tablet; bottom nav 344 px wide,
// 24 px above the bottom; nav items 48 px; search 44 px.

test("phone: top bar with the logo, the season chip and search", async ({ page }) => {
  await page.goto("/");
  const bar = page.getByTestId("top-bar");
  expect((await bar.boundingBox())?.height).toBe(60);
  await expect(bar.getByRole("link", { name: "ProBuilds home" })).toBeVisible();
  const chip = page.getByTestId("season-chip");
  await expect(chip).toHaveText("FC 27 · Season 2");
  await expect(chip).toHaveAttribute("href", "/changelog");
  // Search is on the preview build only, like the Search page (audit #2).
  const search = bar.getByRole("link", { name: "Search" });
  if (PREVIEW) {
    await expect(search).toHaveAttribute("href", "/search");
    expect(await search.boundingBox()).toMatchObject({ width: 44, height: 44 });
  } else await expect(search).toHaveCount(0);
  await expect(bar.getByRole("navigation", { name: "Sections" })).toBeHidden();
});

// Audit #2 (29 Nov): probuilds.club linked to Faces, Builds, Submit and Search, which it doesn't build (404s).
test("every link in the frame leads to a page this build has", async ({ page, request }) => {
  for (const [width, height] of [[390, 844], [834, 1194]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const hrefs = await page.locator("header a, footer a, [data-testid=bottom-nav] a").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    for (const href of new Set(hrefs)) expect((await request.get(href!)).status(), href!).toBe(200);
  }
});

test("phone: the bottom nav floats 24 px above the bottom with Home as the current pill", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByTestId("bottom-nav");
  await expect(nav).toBeVisible();
  const box = await nav.boundingBox();
  const viewport = page.viewportSize();
  expect(box?.width).toBe(344);
  expect(Math.round((viewport?.height ?? 0) - ((box?.y ?? 0) + (box?.height ?? 0)))).toBe(24);
  const links = nav.getByRole("link");
  await expect(links).toHaveCount(NAV.length);
  for (const [i, label] of NAV.entries()) {
    await expect(links.nth(i)).toHaveAccessibleName(label);
    expect((await links.nth(i).boundingBox())?.height).toBe(48);
  }
  await expect(links.nth(0)).toHaveAttribute("aria-current", "page");
  await expect(links.nth(0)).toHaveText("Home");
  await expect(links.nth(1)).not.toHaveAttribute("aria-current", "page");
});

test("phone: the footer has its links and the notice (CLAUDE.md rule 3)", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("navigation", { name: "Site" }).getByRole("link")).toHaveText(FOOTER);
  await expect(page.getByTestId("site-notice")).toHaveText(
    "Not endorsed by or affiliated with EA or its licensors. Not endorsed by the people named.",
  );
});

test("tablet and desktop: sections move into the top bar and the bottom nav goes", async ({ page }) => {
  for (const [width, height] of [[834, 1194], [1440, 900]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const bar = page.getByTestId("top-bar");
    expect((await bar.boundingBox())?.height).toBe(72);
    const sections = bar.getByRole("navigation", { name: "Sections" });
    await expect(sections.getByRole("link")).toHaveText(NAV.slice(1));
    await expect(page.getByTestId("bottom-nav")).toBeHidden();
  }
});

test("desktop: the top bar's content is 1200 px wide and centred, as in the 1440 frame", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const logo = await page.getByTestId("top-bar").getByRole("link", { name: "ProBuilds home" }).boundingBox();
  expect(logo?.x).toBe(120);
});

test("phone: nothing is wider than the screen, so the page never zooms out", async ({ page }) => {
  await page.goto("/");
  const [scrollWidth, clientWidth] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scrollWidth).toBe(clientWidth);
});

test("dark by default, even on a device set to light (D-112)", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(1, 38, 27)"); // bg/page in dark (#01261b)
  const ring = await page.getByTestId("bottom-nav").getByRole("link", { name: "Home" }).evaluate((el) => getComputedStyle(el).boxShadow);
  expect(ring).not.toContain("0px 0px 0px 1px inset");
});

test("light mode, once picked: the current pill gets a thin dark ring, since lime on cream is 1.03:1 (D-37, D-112)", async ({ page }) => {
  await page.goto("/");
  // The switch (ThemeSwitch, D-114 (1)) sets data-theme on <html>; light whatever the device says.
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  // The pill is a sliding layer (Bottom bar, motion-bookmarks #5): the ring is a second, ink layer under it, and the
  // lime layer is clipped 1 px smaller on every side, so 1 px of ink shows round the pill.
  const nav = page.getByTestId("bottom-nav");
  const ring = nav.locator('div[aria-hidden="true"]:not([inert])');
  const fill = nav.locator("div[inert]");
  const look = async () => {
    // The 1 px change itself eases with the pill's transition; read it once it has settled.
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
    return Promise.all([
      ring.evaluate((el) => [getComputedStyle(el).display, getComputedStyle(el).backgroundColor]),
      fill.evaluate((el) => (getComputedStyle(el).clipPath.match(/[\d.]+(?=px)/g) ?? []).slice(0, 4).map(Number)),
    ]);
  };
  const [[display, ink], light] = await look();
  expect(display).toBe("block");
  expect(ink).toBe("rgb(16, 17, 19)");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(247, 243, 230)"); // #f7f3e6
  await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
  const [[shown], dark] = await look();
  expect(shown).toBe("none");
  // Home, 5 px from the nav's edge on top, bottom and left; in light mode 1 px further in on every side.
  expect(dark.slice(0, 1)).toEqual([5]);
  expect(light.length).toBeGreaterThan(0);
  expect(light.map((v, i) => +(v - (dark[i] ?? 0)).toFixed(2))).toEqual([1, 1, 1, 1].slice(0, light.length));
});

test("iPad mini (744 px): the tablet top bar keeps its 40 px side padding", async ({ page }) => {
  await page.setViewportSize({ width: 744, height: 1133 });
  await page.goto("/");
  // From tablet, search is the button that widens into a field (Command button, motion-bookmarks #25); the live build
  // has no search, so the theme switch ends the row (audit #2).
  const bar = page.getByTestId("top-bar");
  const last = PREVIEW ? bar.getByRole("button", { name: "Search" }) : bar.getByRole("button", { name: /mode/ });
  const box = await last.boundingBox();
  expect(744 - ((box?.x ?? 0) + (box?.width ?? 0))).toBe(40);
  // Audit #1: the logo and the first section had 4 px between them, the sections' text 18; now there is room.
  const logo = await bar.getByRole("link", { name: "ProBuilds home" }).boundingBox();
  const first = await bar.getByRole("navigation", { name: "Sections" }).getByRole("link").first().boundingBox();
  expect((first?.x ?? 0) - ((logo?.x ?? 0) + (logo?.width ?? 0))).toBeGreaterThanOrEqual(12);
});

test("every link in the frame is at least 44 × 44 px to touch (CLAUDE.md)", async ({ page }) => {
  for (const [width, height] of [[390, 844], [834, 1194]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("header a, footer a, [data-testid=bottom-nav] a")]
        .filter((a) => a.checkVisibility())
        .map((a) => {
          // The tap area is the link plus any ::before that widens it.
          const r = a.getBoundingClientRect();
          const b = getComputedStyle(a, "::before");
          const w = b.content !== "none" && b.position === "absolute" ? Math.max(r.width, parseFloat(b.width) || 0) : r.width;
          const h = b.content !== "none" && b.position === "absolute" ? Math.max(r.height, parseFloat(b.height) || 0) : r.height;
          return { name: a.textContent || a.getAttribute("aria-label"), w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 };
        })
        .filter((t) => t.w < 44 || t.h < 44),
    );
    expect(small).toEqual([]);
  }
});

test("the live build never shows the preview bar or drafts (they belong to the preview site)", async ({ page }) => {
  test.skip(process.env.PROBUILDS_DRAFTS === "1", "this run is a preview build");
  await page.goto("/");
  await expect(page.getByTestId("preview-bar")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});
