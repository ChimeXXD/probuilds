import { expect, type Page, test } from "@playwright/test";

// The Faces library (Figma 333:1139 / 345:1310 / 345:1391; no results 372:1853 / 427:9875 / 427:9960; D-68, D-70,
// D-97 (5)). On both builds since launch (D-144): 86 published faces read from creators' tutorials and credited
// (D-143). Request a face is on the preview only until its database exists (REQUESTS_ON).
const PREVIEW = process.env.PROBUILDS_DRAFTS === "1";
const NOTE = "Recipes are read from creators' FC 27 tutorials and credited on each face.";
/** The first seven faces, A to Z with the titles that start with a number first (D-159): slug, kind, title. */
const DRAWN = [
  ["cristiano-ronaldo-2008", "Footballer", "2008 Ronaldo"],
  ["lionel-messi-2012", "Footballer", "2012 Lionel Messi"],
  ["neymar-jr-2012", "Footballer", "2012 Neymar Jr"],
  ["neymar-jr-2014", "Footballer", "2014 Neymar Jr"],
  ["lionel-messi-2015", "Footballer", "2015 Lionel Messi"],
  ["neymar-jr-2015", "Footballer", "2015 Neymar Jr"],
  ["neymar-jr-2017", "Footballer", "2017 Neymar Jr"],
] as const;

const chip = (page: Page, n: number) => page.getByTestId(`filter-chip-${n}`);
const counts = async (page: Page) => Promise.all([1, 2, 3, 4].map((n) => chip(page, n).locator("span").last().innerText()));
const columns = (page: Page) =>
  page.getByTestId("face-grid").evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);

test("faces: the first seven faces A to Z, each with its kind, name, page and picture; Faces is the current section", async ({ page }) => {
  await page.goto("/faces");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Faces");
  await expect(page.getByText(NOTE)).toBeVisible();
  await expect(page.getByTestId("bottom-nav").getByRole("link", { name: "Faces" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator('[data-testid^="face-card-"]')).toHaveCount(86);
  for (const [i, [slug, kind, title]] of DRAWN.entries()) {
    const card = page.getByTestId(`face-card-${i + 1}`);
    await expect(card).toHaveAttribute("href", `/faces/${slug}`);
    await expect(card.getByText(kind, { exact: true })).toBeVisible();
    await expect(card.getByText(title, { exact: true })).toBeVisible();
    // The picture loads and fills the square slot (Magnific's tile, 30 Nov): Chime's own capture for 2008 Ronaldo
    // (D-131), the tutorial's front frame for the rest (D-143). All published, so no Draft tag.
    const img = card.locator("img");
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute("src", `/faces/${slug}-1.webp`);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    const slot = await card.getByTestId("face-picture").boundingBox();
    expect(slot && Math.abs(slot.height - slot.width)).toBeLessThan(1);
    await expect(card.getByText("Draft", { exact: true })).toHaveCount(0);
  }
  // Z last: the whole list runs A to Z.
  await expect(page.getByTestId("face-card-86")).toHaveAttribute("href", "/faces/zinedine-zidane");
  expect(await columns(page)).toBe(2);
  await expect(page.getByText("Not endorsed by or affiliated with EA or its licensors. Not endorsed by the people named.")).toBeVisible();
});

// The focus ring (outline plus offset) of the first and last chip must fit inside their scrolling row, which clips.
const ringFits = (page: Page) =>
  Promise.all(
    [1, 4].map((n) =>
      chip(page, n).evaluate((el) => {
        (el as HTMLElement).focus();
        // What a browser does when Tab lands on a chip outside the row's view (focus() alone may not scroll it).
        el.scrollIntoView({ block: "nearest", inline: "nearest" });
        const style = getComputedStyle(el);
        const ring = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
        const r = el.getBoundingClientRect();
        // The row that scrolls (and so clips): the chips sit in the sliding pill's row inside it (Tab pill).
        const row = (el.closest(".overflow-x-auto") as HTMLElement).getBoundingClientRect();
        // All four edges: scrolled into view, the last chip can land against the row's right edge.
        return (
          ring > 0 &&
          r.top - ring >= row.top &&
          r.bottom + ring <= row.bottom &&
          r.left - ring >= row.left &&
          r.right + ring <= row.right
        );
      }),
    ),
  );

test("faces: a chip's focus ring is not clipped by its scrolling row, on phone and tablet", async ({ page }) => {
  await page.goto("/faces");
  expect(await ringFits(page)).toEqual([true, true]);
  await page.setViewportSize({ width: 834, height: 1100 });
  expect(await ringFits(page)).toEqual([true, true]);
});

const shownCards = (page: Page) => page.locator('[data-testid^="face-card-"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-testid")));

const shownTitles = (page: Page) => page.locator('[data-testid^="face-card-"] h2').allInnerTexts();

test("faces: chips show the counts and filter by kind", async ({ page }) => {
  await page.goto("/faces");
  expect(await counts(page)).toEqual(["86", "77", "2", "1"]);
  await expect(chip(page, 1)).toHaveAttribute("aria-pressed", "true");
  await chip(page, 3).click();
  await expect(chip(page, 3)).toHaveAttribute("aria-pressed", "true");
  await expect(chip(page, 1)).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => shownTitles(page)).toEqual(["John Cena", "LeBron James"]);
  await chip(page, 4).click();
  await expect.poll(() => shownTitles(page)).toEqual(["Michael Jackson"]);
  await chip(page, 2).click();
  await expect(page.locator('[data-testid^="face-card-"]')).toHaveCount(77);
  await chip(page, 1).click();
  await expect(page.locator('[data-testid^="face-card-"]')).toHaveCount(86);
});

test("faces: search filters by name, the chips count what it leaves, and Clear brings everything back", async ({ page }) => {
  await page.goto("/faces");
  const search = page.getByTestId("search-input");
  await expect(search).toHaveAttribute("placeholder", "Search faces by name");
  await search.fill("ronaldo");
  // A card keeps its number in the full A to Z list (D-159): 2008 Ronaldo is first, Cristiano Ronaldo further down.
  await expect.poll(() => shownTitles(page)).toEqual(["2008 Ronaldo", "Cristiano Ronaldo"]);
  expect((await shownCards(page))[0]).toBe("face-card-1");
  expect(await counts(page)).toEqual(["2", "2", "0", "0"]);
  await search.fill("Mbappe");
  await expect(page.locator('[data-testid^="face-card-"]')).toHaveCount(0);
  // Figma's no-results state (372:1853 / 427:9875 / 427:9960): every chip at 0, the card, no grid, tile or panel.
  const emptyState = page.getByTestId("faces-empty");
  await expect(emptyState.getByText("No faces here yet")).toBeVisible();
  // With Request a face on (the preview) the card offers it; without it (probuilds.club) it says to try another name.
  if (PREVIEW) {
    await expect(emptyState.getByText("Ask for it, and vote for what we make next")).toBeVisible();
    await expect(emptyState.getByRole("link", { name: "Request a face" })).toHaveAttribute("href", "/faces/request");
  } else {
    await expect(emptyState.getByText("Check the spelling, or try another name")).toBeVisible();
    await expect(emptyState.getByRole("link")).toHaveCount(0);
  }
  await expect(page.getByTestId("missing-face-tile")).toHaveCount(0);
  await expect(page.getByText("Who should we make next?")).toHaveCount(0);
  expect(await counts(page)).toEqual(["0", "0", "0", "0"]);
  // The credit note is page-level: it stays when a search leaves nothing (427:9875, 427:9960).
  await expect(page.getByText(NOTE)).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(page.locator('[data-testid^="face-card-"]')).toHaveCount(86);
  expect(await counts(page)).toEqual(["86", "77", "2", "1"]);
});

test("faces: Request a face on the chips' row opens Request a face under Faces (D-146); no tile (D-130) or panel (D-142)", async ({ page }) => {
  await page.goto("/faces");
  if (!PREVIEW) {
    // probuilds.club: Request a face waits on its database, so no button (D-144).
    await expect(page.getByTestId("request-face-top")).toHaveCount(0);
    return;
  }
  await expect(page.getByTestId("missing-face-tile")).toHaveCount(0);
  await expect(page.getByText("Missing a face?")).toHaveCount(0);
  await expect(page.getByText("Who should we make next?")).toHaveCount(0);
  await expect(page.getByTestId("request-face-link")).toHaveCount(0);
  const link = page.getByTestId("request-face-top");
  await expect(link).toHaveAttribute("href", "/faces/request");
  await link.click();
  await expect(page).toHaveURL(/\/faces\/request$/);
  await expect(page.getByRole("heading", { level: 1, name: "Request a face" })).toBeVisible();
});

// Magnific's layout (Chime's pick, 30 Nov): the search across the top, then the title, then the chips with Request a
// face on their row, then the square tiles (no request panel since D-142).
test("faces on tablet: a full-width search on top, three columns 16 px apart, Request a face on the chips' row", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1100 });
  await page.goto("/faces");
  expect(await columns(page)).toBe(3);
  const card = await page.getByTestId("face-card-1").boundingBox();
  const next = await page.getByTestId("face-card-2").boundingBox();
  expect(card && Math.round(card.width)).toBe(241);
  expect(card && next && Math.round(next.x - (card.x + card.width))).toBe(16);
  const search = await page.getByTestId("search-field").boundingBox();
  const title = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(search?.width).toBe(754);
  expect(search && title && search.y < title.y).toBe(true);
  if (!PREVIEW) return; // Request a face is on the preview only (D-144).
  const chips = await chip(page, 1).boundingBox();
  const top = await page.getByTestId("request-face-top").boundingBox();
  expect(top && chips && Math.abs(top.y + top.height / 2 - (chips.y + chips.height / 2))).toBeLessThan(1);
});

// Desktop: five across the full 1200 px column, 20 px apart, now the request panel is gone (D-142).
test("faces on desktop: five columns across the 1200 px column, under the search", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/faces");
  expect(await columns(page)).toBe(5);
  const card = await page.getByTestId("face-card-1").boundingBox();
  const next = await page.getByTestId("face-card-2").boundingBox();
  expect(card?.x).toBe(120);
  expect(card?.width).toBe(224);
  expect(card && next && Math.round(next.x - (card.x + card.width))).toBe(20);
  const search = await page.getByTestId("search-field").boundingBox();
  expect(search?.width).toBe(1200);
  expect(search && search.x + search.width).toBe(1320);
  const grid = await page.getByTestId("face-grid").boundingBox();
  expect(grid && Math.round(grid.x + grid.width)).toBe(1320);
});

test("faces: no sideways scroll at this width; chips, search, cards and links are at least 44 px to tap", async ({ page }) => {
  await page.goto("/faces");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const targets = [
    page.getByTestId("search-input"),
    ...[1, 2, 3, 4].map((n) => chip(page, n)),
    page.getByTestId("face-card-1"),
    ...(PREVIEW ? [page.getByTestId("request-face-top")] : []),
  ];
  for (const t of targets) {
    const id = (await t.getAttribute("data-testid")) ?? "";
    const box = await t.boundingBox();
    // Request a face is a Small button (36 px, its 44 px tap area below), the page's one way to ask since D-142.
    expect(box && box.height >= (id === "request-face-top" ? 36 : 40) && box.width >= 44, id).toBe(true);
    // A 40 px chip reaches 44 px with its ::before tap area.
    const tap = await t.evaluate((el) => {
      const before = getComputedStyle(el, "::before");
      const r = el.getBoundingClientRect();
      return Math.max(r.height, before.content !== "none" ? parseFloat(before.height) || 0 : 0);
    });
    expect(tap, await t.getAttribute("data-testid") ?? "").toBeGreaterThanOrEqual(44);
  }
  await page.getByTestId("search-input").fill("x");
  const clear = await page.getByRole("button", { name: "Clear search" }).boundingBox();
  expect(clear && clear.width >= 44 && clear.height >= 44).toBe(true);
});
