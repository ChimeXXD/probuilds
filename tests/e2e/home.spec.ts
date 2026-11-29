import { expect, test } from "@playwright/test";
import { homeLines } from "./content-builds";

const NOTICE = "Not endorsed by or affiliated with EA or its licensors. Not endorsed by the people named.";

test("live: home keeps its placeholder until faces, builds and changes are published, with the notice (rule 3)", async ({ page }) => {
  test.skip(process.env.PROBUILDS_DRAFTS === "1", "this run is a preview build");
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ProBuilds");
  await expect(page.getByTestId("site-notice")).toHaveText(NOTICE);
});

// Home (Figma 364:2118 / 367:1629 / 367:1836; D-75 to D-78), filled with Figma's sample faces, sample build and the
// changelog's draft entries on the preview (D-107).
test.describe("preview home", () => {
  test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview page");

  test("faces first: four faces, the face of the week left out of the row (D-77)", async ({ page }) => {
    await page.goto("/");
    const faces = page.getByTestId("home-faces");
    const builds = page.getByTestId("home-builds");
    const [f, b] = await Promise.all([faces.boundingBox(), builds.boundingBox()]);
    expect((f?.y ?? 0) < (b?.y ?? 0)).toBe(true);
    await expect(faces.getByRole("heading", { name: "Faces" })).toBeVisible();
    await expect(faces.getByRole("link", { name: "See all" })).toHaveAttribute("href", "/faces");
    const cards = faces.locator('[data-testid^="home-face-"]');
    await expect(cards).toHaveCount(4);
    const names = ["2008 Ronaldo", "Lamine Yamal", "LeBron James", "Michael Jackson"];
    const slugs = ["cristiano-ronaldo-2008", "lamine-yamal", "lebron-james", "michael-jackson"];
    for (const [i, name] of names.entries()) {
      await expect(cards.nth(i)).toContainText(name);
      await expect(cards.nth(i)).toHaveAttribute("href", `/faces/${slugs[i]}`);
    }
    await expect(page.getByTestId("bottom-nav").getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });

  test("face of the week: Neymar Jr (Mohawk), its kind and steps, and Start", async ({ page }) => {
    await page.goto("/");
    const week = page.getByTestId("face-of-the-week");
    await expect(week).toContainText("Face of the week");
    await expect(week.getByRole("heading", { name: "Neymar Jr (Mohawk)" })).toBeVisible();
    await expect(week).toContainText("Footballer · 18 steps");
    await expect(week.getByRole("link", { name: "Start" })).toHaveAttribute("href", "/faces/neymar-jr-mohawk");
  });

  test("meta builds: each line's Meta pick, opening its page, with the sample line (D-75, audit #13)", async ({ page }) => {
    await page.goto("/");
    const builds = page.getByTestId("home-builds");
    await expect(builds.getByRole("link", { name: "View all builds" }).first()).toHaveAttribute("href", "/builds");
    const cards = builds.locator('[data-testid^="build-preview-"]');
    // One card per team line that has a Meta pick or Recommended build (D-134 (6)); since D-135 Leski's and
    // WhiteGamer7's builds are Recommended, so Maestro and Boss have theirs.
    const lines = homeLines();
    await expect(cards).toHaveCount(lines.length);
    for (const [i, b] of lines.entries()) await expect(cards.nth(i).locator("a").first()).toHaveAttribute("href", `/builds/${b.archetype}/${b.slug}`);
    await expect(cards.nth(0)).toContainText("Meta Finisher");
    await expect(cards.nth(0)).toContainText("Level 55 · 185 cm · 80 kg");
    await expect(cards.nth(0)).toContainText("Meta pick");
    await expect(cards.nth(0).locator("a").first()).toHaveAttribute("href", "/builds/finisher/meta-finisher");
    await expect(builds).toContainText("Sample build · values and prices not checked in game");
    // Phone: the cards swipe sideways inside the rail; the page itself never scrolls sideways.
    const [scrollWidth, clientWidth] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(scrollWidth).toBe(clientWidth);
  });

  // Audit #3 (29 Nov, D-134): the page opened on a row of faces with no word of what the site is.
  // The audit asked for about 120 px; two lines of heading and two of body make 132 from 360 px up (D-134).
  test("intro: the line as the visible heading and what the site is, above the faces, 132 px at most on a phone", async ({ page }) => {
    await page.goto("/");
    const intro = page.getByTestId("home-intro");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Look like a legend. Play like one.");
    await expect(intro).toContainText("Lookalike faces and meta builds for EA SPORTS FC 27 Pro Clubs. Always free.");
    expect((await intro.boundingBox())?.height).toBeLessThanOrEqual(132);
    const faces = await page.getByTestId("home-faces").boundingBox();
    expect((await intro.boundingBox())!.y).toBeLessThan(faces!.y);
    await page.setViewportSize({ width: 834, height: 1194 });
    await expect(intro.getByRole("link", { name: "Browse faces" })).toHaveAttribute("href", "/faces");
    await expect(intro.getByRole("link", { name: "Browse builds" })).toHaveAttribute("href", "/builds");
  });

  test("what changed: the three latest entries, newest first, each draft tagged (D-113), and the season card", async ({ page }) => {
    await page.goto("/");
    const changes = page.getByTestId("home-changes");
    await expect(changes.getByRole("link", { name: "Changelog" })).toHaveAttribute("href", "/changelog");
    await expect(changes.locator("li")).toHaveText([
      "10 Nov 2026 · Title updateDraftTitle Update 1.2.0",
      "22 Oct 2026 · Archetype updateDraftArchetype costs re-priced, every build reset",
      "25 Sep 2026 · SeasonDraftFC 27 launches; Clubs moves into The Grounds",
    ]);
    await expect(page.getByTestId("home-season")).toContainText("Season 3 starts Thu 3 Dec");
    await expect(page.getByTestId("home-season")).toContainText("Every face and build gets re-checked in game, and older ones say so.");
  });

  test("tablet: poster cards, the week beside the changes, two build columns, no dashed tile (D-76, D-78, D-135)", async ({ page }) => {
    await page.setViewportSize({ width: 834, height: 1194 });
    await page.goto("/");
    const week = await page.getByTestId("face-of-the-week").boundingBox();
    const changes = await page.getByTestId("home-changes").boundingBox();
    expect(week).toMatchObject({ x: 40, width: 379 });
    expect(changes).toMatchObject({ x: 443, width: 351 });
    // Chime asked for no dashed tiles (D-135): the section's own link is the way to every build.
    await expect(page.getByTestId("view-all-builds-tile")).toHaveCount(0);
    await expect(page.getByTestId("home-builds").getByRole("link", { name: "View all builds" })).toHaveAttribute("href", "/builds");
  });

  test("every link and button on home is at least 44 px to touch", async ({ page }) => {
    await page.goto("/");
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("main a, main button")]
        .filter((el) => el.checkVisibility())
        .map((el) => {
          const r = el.getBoundingClientRect();
          const b = getComputedStyle(el, "::before");
          const wide = b.content !== "none" && b.position === "absolute";
          return { name: el.textContent, w: wide ? Math.max(r.width, parseFloat(b.width)) : r.width, h: wide ? Math.max(r.height, parseFloat(b.height)) : r.height };
        })
        .filter((t) => t.w < 44 || t.h < 44),
    );
    expect(small).toEqual([]);
  });
});
