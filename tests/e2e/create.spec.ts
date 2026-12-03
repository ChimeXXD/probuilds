import { expect, type Page, test } from "@playwright/test";

// Create (D-146, 3 Dec): save builds to My builds, change them, and put them on a club's private page that members
// open by its link. Preview only: with no database the club pages live in the stand-in in this browser's storage.
test.skip(process.env.PROBUILDS_DRAFTS !== "1", "preview pages");
test.use({ permissions: ["clipboard-read", "clipboard-write"] });

const clipboard = (page: Page) => page.evaluate(() => navigator.clipboard.readText());

async function saveBuild(page: Page, name: string) {
  await page.goto("/create?state=name");
  await page.locator("#build-name").fill(name);
  await page.getByTestId("save-build").click();
  await expect(page.getByText("Saved to My builds.")).toBeVisible();
}

test("My builds: save from the last step, then edit it from its card (Save changes)", async ({ page }) => {
  await page.goto("/create/builds");
  await expect(page.getByTestId("my-builds-empty")).toBeVisible();
  await saveBuild(page, "Pace Finisher");
  await expect(page).toHaveURL(/edit=[a-z0-9]{8}/);
  await expect(page.getByTestId("save-build")).toHaveText(/Save changes/);
  await page.goto("/create/builds");
  await expect(page.getByTestId("saved-build")).toHaveCount(1);
  await expect(page.getByTestId("saved-build").getByRole("heading", { name: "Pace Finisher" })).toBeVisible();
  // The card opens the build in the builder, as "Edit build".
  await page.getByTestId("saved-build").getByRole("link").first().click();
  await expect(page).toHaveURL(/\/create\?edit=/);
  await expect(page.getByText("Edit build")).toBeVisible();
  // Copy, then Delete (asked twice).
  await page.goto("/create/builds");
  await page.getByTestId("saved-duplicate").click();
  await expect(page.getByTestId("saved-build")).toHaveCount(2);
  await expect(page.getByRole("heading", { name: "Pace Finisher (copy)" })).toBeVisible();
  await page.getByTestId("saved-delete").first().click();
  await expect(page.getByTestId("saved-build")).toHaveCount(2);
  await page.getByTestId("saved-delete").first().click();
  await expect(page.getByTestId("saved-build")).toHaveCount(1);
});

test("Club pages: make one, add builds, members open it by its link; a new link stops the old one", async ({ page }) => {
  await saveBuild(page, "Pace Finisher");
  await page.goto("/create/clubs");
  await expect(page.getByTestId("club-pages-empty")).toBeVisible();
  await page.getByTestId("new-club").click();
  await page.getByTestId("new-club-name").fill("Protégé FC");
  await page.getByTestId("new-club-note").fill("Use these on Friday.");
  await page.getByTestId("make-club").click();
  await expect(page.getByTestId("club-editor")).toBeVisible();
  await expect(page.getByTestId("club-no-builds")).toBeVisible();
  await page.getByTestId("club-add-build").click();
  await expect(page.getByTestId("club-builds").locator("li")).toHaveCount(1);
  await expect(page.getByTestId("club-nothing-to-add")).toBeVisible();

  await page.getByTestId("copy-members-link").click();
  const link = await clipboard(page);
  expect(link).toMatch(/\/c\/[a-z0-9]{10}$/);
  await page.goto(link);
  await expect(page.getByRole("heading", { level: 1, name: "Protégé FC" })).toBeVisible();
  await expect(page.getByText("Use these on Friday.")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByTestId("club-build")).toHaveCount(1);
  // A build opens as the Build page, tagged as the club's, with the way back.
  await page.getByTestId("club-build-1").getByRole("link").first().click();
  await expect(page).toHaveURL(/\/c\/[a-z0-9]{10}\/1$/);
  await expect(page.getByRole("heading", { level: 1, name: "Pace Finisher" })).toBeVisible();
  await expect(page.getByText("Club build", { exact: true }).first()).toBeVisible();
  await page.getByRole("link", { name: "Back to the club page" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Protégé FC" })).toBeVisible();
  // A member saves it to their own My builds.
  await page.getByTestId("club-save-build").click();
  await expect(page.getByText(/Saved to My builds/)).toBeVisible();

  // The owner makes a new link (asked twice): the old one stops working.
  await page.goto("/create/clubs");
  await page.getByTestId("owned-club").getByRole("button", { name: "Protégé FC" }).click();
  await page.getByTestId("new-club-link").click();
  await page.getByTestId("new-club-link").click();
  await expect(page.getByText("New link made. The old one no longer works.")).toBeVisible();
  await page.goto(link);
  await expect(page.getByTestId("club-missing-page")).toBeVisible();
});

test("an edit link opened on another device adds the page there; Delete removes it for everyone", async ({ page }) => {
  await page.goto("/create/clubs");
  await page.getByTestId("new-club").click();
  await page.getByTestId("new-club-name").fill("Night League");
  await page.getByTestId("make-club").click();
  await expect(page.getByTestId("club-editor")).toBeVisible();
  await page.getByTestId("copy-edit-link").click();
  const edit = await clipboard(page);
  expect(edit).toMatch(/\/create\/clubs#edit=[0-9a-f-]{36}\.[a-z0-9]{24}$/);
  await page.getByTestId("copy-members-link").click();
  const members = await clipboard(page);
  // "Another device": this browser forgets it owns the page (the stand-in's pages stay, as the database's would).
  await page.evaluate(() => localStorage.removeItem("probuilds.my-clubs.v1"));
  await page.goto("/create/clubs");
  await expect(page.getByTestId("club-pages-empty")).toBeVisible();
  // Opened fresh, as from a chat on another phone.
  await page.goto("about:blank");
  await page.goto(edit);
  await expect(page.getByText("Night League is on this device now.")).toBeVisible();
  await expect(page).toHaveURL(/\/create\/clubs$/);
  await expect(page.getByTestId("club-editor")).toBeVisible();
  await page.getByTestId("delete-club").click();
  await page.getByTestId("delete-club").click();
  await expect(page.getByText("Club page deleted.")).toBeVisible();
  await expect(page.getByTestId("club-pages-empty")).toBeVisible();
  await page.goto(members);
  await expect(page.getByTestId("club-missing-page")).toBeVisible();
});

test("a club link that isn't one shows the club's own 'doesn't work' page", async ({ page }) => {
  await page.goto("/c/abcdefghij");
  await expect(page.getByRole("heading", { level: 1, name: "This club link doesn't work" })).toBeVisible();
  await page.goto("/c/nope");
  await expect(page.getByTestId("club-missing-page")).toBeVisible();
});
