import { expect, type Page, test } from "@playwright/test";

// Create (D-146, D-147): save builds to My builds, change them, and put them on a club's private page, its own page at
// /c/<slug>: the owner's tools on the device that made it, the members' page anywhere else. Preview only: with no
// database the club pages live in the stand-in in this browser's storage.
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview pages");
test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());
// A club page's build rows (BuildRow, li club-build-<n>).
const rows = (page: Page) => page.locator('li[data-testid^="club-build-"]');
// An 8×8 lime PNG, as a club's logo.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAE0lEQVR4nGM48d/mPz7MMDIUAABMlcCBtwgQiQAAAABJRU5ErkJggg==", "base64");

async function saveBuild(page: Page, name: string) {
  await page.goto("/create?state=name");
  await page.locator("#build-name").fill(name);
  await page.getByTestId("save-build").click();
  await expect(page.getByText("Saved to My builds.")).toBeVisible();
}

/** Makes a club page from Create → Club pages; resolves on its owner view. */
async function makeClub(page: Page, name: string, { note = "", logo = false } = {}) {
  await page.goto("/create/clubs");
  await page.getByTestId("new-club").click();
  await page.getByTestId("club-name").fill(name);
  if (note) await page.getByTestId("club-note").fill(note);
  if (logo) {
    await page.getByTestId("club-logo-input").setInputFiles({ name: "crest.png", mimeType: "image/png", buffer: PNG });
    await expect(page.getByTestId("new-club-form").getByTestId("club-crest").locator("img")).toBeVisible();
  }
  await page.getByTestId("club-form-save").click();
  await expect(page).toHaveURL(/\/c\/[a-z0-9]{10}$/);
  await expect(page.getByTestId("club-owner")).toBeVisible();
}

test("My builds: save from the last step, open it to share or edit, duplicate and delete under More", async ({ page }) => {
  await page.goto("/create/builds");
  await expect(page.getByTestId("my-builds-empty")).toBeVisible();
  await saveBuild(page, "Pace Finisher");
  await expect(page).toHaveURL(/edit=[a-z0-9]{8}/);
  await expect(page.getByTestId("save-build")).toHaveText(/Save changes/);
  await page.goto("/create/builds");
  await expect(page.getByTestId("saved-build")).toHaveCount(1);
  await expect(page.getByTestId("my-builds-count")).toHaveText("1");
  await expect(page.getByTestId("saved-build").getByRole("heading", { name: "Pace Finisher" })).toBeVisible();
  // The row opens the build's own page (Chime, 3 Dec: not the builder), with Share build: its sheet makes the link.
  await page.getByTestId("saved-build").getByRole("link").first().click();
  await expect(page).toHaveURL(/\/create\/builds\?b=[a-z0-9]{8}$/);
  await expect(page.getByTestId("saved-view")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Pace Finisher" })).toBeVisible();
  await page.getByTestId("saved-share").click();
  await expect(page.getByTestId("share-dialog")).toBeVisible();
  await page.getByTestId("share-dialog").getByRole("button", { name: /Copy link/i }).click();
  await expect.poll(() => clipboard(page)).toMatch(/\/b\/[a-z0-9]+$/);
  await page.keyboard.press("Escape");
  // Edit in the builder opens it there, as "Edit build".
  await page.getByRole("link", { name: "Edit in the builder" }).click();
  await expect(page).toHaveURL(/\/create\?edit=/);
  await expect(page.getByText("Edit build")).toBeVisible();
  // The row's share icon opens the same sheet.
  await page.goto("/create/builds");
  await page.getByTestId("saved-share").click();
  await expect(page.getByTestId("share-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  // More: Duplicate, then Delete (asked twice).
  await page.goto("/create/builds");
  await page.getByTestId("saved-more").click();
  await page.getByTestId("saved-duplicate").click();
  await expect(page.getByTestId("saved-build")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Pace Finisher (copy)" })).toBeVisible();
  await page.getByTestId("saved-more").first().click();
  await page.getByTestId("saved-delete").first().click();
  await expect(page.getByTestId("saved-build")).toHaveCount(2);
  await page.getByTestId("saved-delete").first().click();
  await expect(page.getByTestId("saved-build")).toHaveCount(1);
  // With no club page yet, Add to a club page says to make one.
  await page.getByTestId("saved-more").click();
  await page.getByTestId("saved-to-club").click();
  await expect(page.getByTestId("saved-club-list")).toContainText("No club pages yet.");
});

test("Club page: made with a logo, it opens as its own page; add a saved build and a new one from the builder", async ({ page }) => {
  await saveBuild(page, "Pace Finisher");
  await page.goto("/create/clubs");
  await expect(page.getByTestId("club-pages-empty")).toContainText("How it works");
  await makeClub(page, "Protégé FC", { note: "Use these on Friday.", logo: true });
  await expect(page.getByText("Page made. Now add your club's builds.")).toBeVisible();
  await expect(page.getByTestId("club-header").getByTestId("club-crest").locator("img")).toHaveAttribute("src", /^data:image\/(webp|png);base64,/);
  await expect(page.getByTestId("club-header")).toContainText("Use these on Friday.");
  // Add a build: the panel is open on an empty page. A saved one first.
  await expect(page.getByTestId("club-add-panel")).toBeVisible();
  await page.getByTestId("club-add-build").click();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.getByTestId("club-meta")).toContainText("1 build");
  // No pitch team sheet (D-150): the builds by line only.
  await expect(page.getByTestId("club-pitch")).toHaveCount(0);
  // The owner's page has the screenshot guard too (Chime, 3 Dec), and no watermark.
  await expect(page.getByTestId("club-guard")).toHaveCount(1);
  await expect(page.getByTestId("club-watermark")).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(page.getByTestId("club-away")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByTestId("club-away")).toHaveCount(0);
  // Then Make a new build: the builder opens on the club page itself (D-148); Add to Protégé FC puts it on the page.
  const url = page.url();
  await page.getByTestId("open-add").click();
  await page.getByTestId("club-new-build").click();
  await expect(page.getByTestId("club-builder")).toBeVisible();
  await expect(page).toHaveURL(url);
  await expect(page.getByRole("heading", { name: "New build for Protégé FC" })).toBeVisible();
  await page.getByTestId("submit-group").filter({ hasText: "Midfielder" }).click();
  for (const step of ["Attributes", "PlayStyles", "Review"]) await page.getByTestId("submit-next").filter({ hasText: step }).click();
  await expect(page.getByTestId("save-build")).toHaveCount(0);
  await page.locator("#build-name").fill("Deep Recycler");
  // Its own photo (D-150): optional, made small and kept with the build.
  await page.getByTestId("face-file").setInputFiles({ name: "pro.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByTestId("pro-face")).toContainText("Your picture");
  await page.getByTestId("add-to-club").click();
  await expect(page.getByText("Build added to the page.")).toBeVisible();
  await expect(page.getByTestId("club-builder")).toHaveCount(0);
  await expect(page).toHaveURL(url);
  // By line: Forwards, then Midfielders. The new build shows its photo; the other keeps the mannequin.
  await expect(page.getByTestId("club-line").locator("h2")).toHaveText(["Forwards, 1", "Midfielders, 1"]);
  await expect(page.getByTestId("club-build-2").locator("img").first()).toHaveAttribute("src", /^data:image\/jpeg;base64,/);
  await expect(page.getByTestId("club-build-1").locator("img").first()).toHaveAttribute("src", "/art/probuilds-face.svg");
  // The new build is in My builds too.
  await page.goto("/create/builds");
  await expect(page.getByTestId("saved-build")).toHaveCount(2);
  await expect(page.getByTestId("my-builds-line")).toHaveText(["All 2", "Forwards 1", "Midfielders 1"]);
  await expect(page.getByTestId("saved-build").filter({ hasText: "Deep Recycler" }).locator("img").first()).toHaveAttribute("src", /^data:image\/jpeg;base64,/);
  // And the list shows the page with its crest and count.
  await page.goto("/create/clubs");
  await expect(page.getByTestId("owned-club")).toContainText("2 builds");
  await expect(page.getByTestId("owned-club").locator("img")).toBeVisible();
});

test("members open the page by its link and save a build; a new link stops the old one", async ({ page }) => {
  await saveBuild(page, "Pace Finisher");
  await makeClub(page, "Protégé FC");
  await page.getByTestId("club-add-build").click();
  await expect(rows(page)).toHaveCount(1);
  // The owner can look at it as members do.
  await page.getByTestId("see-as-member").click();
  await expect(page.getByTestId("club-member-view")).toBeVisible();
  await page.getByTestId("back-to-editing").click();
  await page.getByTestId("copy-members-link").click();
  const link = await clipboard(page);
  expect(link).toMatch(/\/c\/[a-z0-9]{10}$/);

  // A member: this browser doesn't own the page.
  const owned = await page.evaluate(() => localStorage.getItem("probuilds.my-clubs.v1"));
  await page.evaluate(() => localStorage.removeItem("probuilds.my-clubs.v1"));
  await page.goto(link);
  await expect(page.getByTestId("club-page")).toBeVisible();
  await expect(page.getByTestId("club-owner")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Protégé FC" })).toBeVisible();
  await expect(page.getByTestId("club-crest")).toHaveText("PF");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  // The screenshot guard: the page hidden while it isn't the window in front; no watermark (Chime, 3 Dec).
  await expect(page.getByTestId("club-watermark")).toHaveCount(0);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(page.getByTestId("club-away")).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByTestId("club-away")).toHaveCount(0);
  await page.getByTestId("club-build-1").getByRole("link").first().click();
  await expect(page).toHaveURL(/\/c\/[a-z0-9]{10}\/1$/);
  await expect(page.getByText("Club build", { exact: true }).first()).toBeVisible();
  // A club build has no Share build: its link and images would carry it off the private page.
  await expect(page.getByRole("button", { name: "Share build" })).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the club page" }).click();
  await page.getByTestId("club-save-build").click();
  await expect(page.getByText(/Saved to My builds/)).toBeVisible();

  // The owner again: a new link (asked twice) moves the page; the old link stops working.
  await page.evaluate((v) => localStorage.setItem("probuilds.my-clubs.v1", v!), owned);
  await page.goto(link);
  await expect(page.getByTestId("club-owner")).toBeVisible();
  await page.getByTestId("new-club-link").click();
  await page.getByTestId("new-club-link").click();
  await expect(page.getByText("New link made. The old one no longer works.")).toBeVisible();
  await expect(page).not.toHaveURL(link);
  await page.goto(link);
  await expect(page.getByTestId("club-missing-page")).toBeVisible();
});

test("Edit page changes the name and logo; an edit link opened elsewhere opens the page; Delete removes it", async ({ page }) => {
  await makeClub(page, "Night League", { logo: true });
  await page.getByTestId("edit-club").click();
  await page.getByTestId("club-name").fill("Night League FC");
  await page.getByTestId("club-logo-remove").click();
  await page.getByTestId("club-form-save").click();
  await expect(page.getByText("Page saved.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Night League FC" })).toBeVisible();
  await expect(page.getByTestId("club-header").getByTestId("club-crest")).toHaveText("NL");

  await page.getByTestId("copy-edit-link").click();
  const edit = await clipboard(page);
  expect(edit).toMatch(/\/create\/clubs#edit=[0-9a-f-]{36}\.[a-z0-9]{24}$/);
  await page.getByTestId("copy-members-link").click();
  const members = await clipboard(page);
  // "Another device": this browser forgets it owns the page (the stand-in's pages stay, as the database's would).
  await page.evaluate(() => localStorage.removeItem("probuilds.my-clubs.v1"));
  await page.goto("about:blank");
  await page.goto(edit);
  await expect(page).toHaveURL(/\/c\/[a-z0-9]{10}$/);
  await expect(page.getByTestId("club-owner")).toBeVisible();
  await page.getByTestId("delete-club").click();
  await page.getByTestId("delete-club").click();
  await expect(page).toHaveURL(/\/create\/clubs$/);
  await expect(page.getByTestId("club-pages-empty")).toBeVisible();
  await page.goto(members);
  await expect(page.getByTestId("club-missing-page")).toBeVisible();
});

test.describe("from tablet up", () => {
  test.use({ viewport: { width: 1024, height: 800 } });

  test("the logo buttons stand under the crest, as wide as it (Chime, 3 Dec)", async ({ page }) => {
    const form = page.getByTestId("new-club-form");
    const width = async (id: string) => (await form.getByTestId(id).boundingBox())!.width;
    await page.goto("/create/clubs");
    await page.getByTestId("new-club").click();
    expect(await width("club-crest")).toBe(128);
    expect(await width("club-logo-upload")).toBe(128);
    await form.getByTestId("club-logo-input").setInputFiles({ name: "crest.png", mimeType: "image/png", buffer: PNG });
    await expect(form.getByTestId("club-logo-upload")).toHaveText("Change logo");
    expect(await width("club-logo-upload")).toBe(128);
    expect(await width("club-logo-remove")).toBe(128);
    // Under it, not beside it.
    const crest = (await form.getByTestId("club-crest").boundingBox())!;
    const upload = (await form.getByTestId("club-logo-upload").boundingBox())!;
    expect(upload.x).toBe(crest.x);
    expect(upload.y).toBeGreaterThan(crest.y + crest.height);
  });
});

test("the preview's demo: Protégé FC's page with a whole XI (a left and a right back), and two builds in My builds (D-148)", async ({ page }) => {
  // Anyone with the demo link sees the members' page, loaded or not.
  await page.goto("/c/protegefc1");
  await expect(page.getByRole("heading", { level: 1, name: "Protégé FC" })).toBeVisible();
  await expect(page.getByTestId("club-crest").locator("img")).toHaveAttribute("src", /^data:image\/jpeg;base64,/);
  await expect(rows(page)).toHaveCount(11);
  await expect(page.getByTestId("club-lines")).toContainText("Forwards3Midfielders3Defenders4Goalkeepers1");
  await expect(page.getByTestId("club-line").locator("h2")).toHaveText([/^Forwards/, /^Midfielders/, /^Defenders/, /^Goalkeepers/]);
  const back = page.getByTestId("club-line").filter({ hasText: "Defenders" });
  for (const p of ["LB", "CB", "RB"]) await expect(back.getByText(p, { exact: true }).first()).toBeVisible();
  // Load the demo: the page opens with its owner's tools, and My builds has the two builds.
  await page.goto("/create/clubs");
  await page.getByTestId("load-demo-button").click();
  await expect(page).toHaveURL(/\/c\/protegefc1$/);
  await expect(page.getByTestId("club-owner")).toBeVisible();
  await expect(rows(page)).toHaveCount(11);
  await page.goto("/create/builds");
  await expect(page.getByTestId("saved-build")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Target Man" })).toBeVisible();
  // ?demo=1 loads it from a link, once.
  await page.evaluate(() => localStorage.clear());
  await page.goto("/create/builds?demo=1");
  await expect(page.getByTestId("saved-build")).toHaveCount(2);
  await expect(page).toHaveURL(/\/create\/builds$/);
});

test("a club link that isn't one shows the club's own 'doesn't work' page", async ({ page }) => {
  await page.goto("/c/abcdefghij");
  await expect(page.getByRole("heading", { level: 1, name: "This club link doesn't work" })).toBeVisible();
  await page.goto("/c/nope");
  await expect(page.getByTestId("club-missing-page")).toBeVisible();
});
