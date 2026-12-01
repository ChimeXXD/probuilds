import { expect, type Page, test } from "@playwright/test";

// D-121 (2), DESIGN.md Motion: a page change slides the new page 40 px in from the side it came from over --dur-page
// (300 ms), --ease-out (PageMotion: an animation of the page's box, not a View Transition, since Safari froze on those,
// 1 Dec). None on a key press; a short fade with reduced motion.

type Anim = { target: string; duration: number; easing: string; from: string; opacity: string };

/** Records each page change's entrance: the animations PageMotion starts on the page's box. */
async function record(page: Page) {
  await page.addInitScript(() => {
    const seen: unknown[][] = [];
    Object.assign(window, { transitions: seen });
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (this: Element, keyframes, options) {
      const content = document.getElementById("content");
      if (content && this.parentElement === content && Array.isArray(keyframes)) {
        const first = (keyframes[0] ?? {}) as Record<string, unknown>;
        const o = (typeof options === "object" ? options : { duration: options }) as KeyframeAnimationOptions;
        const entry = {
          target: "page",
          duration: Number(o.duration),
          easing: String(o.easing ?? ""),
          from: String(first.translate ?? ""),
          opacity: String(first.opacity ?? ""),
        };
        // One page change starts its animations in one frame: group them.
        const last = seen[seen.length - 1] as (typeof entry & { at: number })[] | undefined;
        const now = performance.now();
        if (last && now - (last[0]?.at ?? 0) < 16) last.push({ ...entry, at: now });
        else seen.push([{ ...entry, at: now }]);
      }
      return animate.call(this, keyframes, options);
    };
  });
}
const transitions = (page: Page) => page.evaluate(() => (window as unknown as { transitions: Anim[][] }).transitions);
/** The page's entrance: every part of the page moves the same way, so one stands for all. */
const pageIn = (anims: Anim[]) => {
  const parts = anims.filter((a) => a.target === "page");
  for (const p of parts) expect([p.duration, p.from, p.opacity]).toEqual([parts[0]!.duration, parts[0]!.from, parts[0]!.opacity]);
  return parts.slice(0, 1);
};

test.describe("computer", () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false });

  // Pages on the live site too: Changelog, About (after the sections) and Takedown.
  test("a page to the right comes in from the right, 40 px, 300 ms ease-out; one to the left from the left", async ({ page }) => {
    await record(page);
    await page.goto("/changelog");
    await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about\/?$/);
    await expect.poll(async () => (await transitions(page)).length).toBe(1);
    await page.getByTestId("top-bar").getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Changelog" }).click();
    await expect(page).toHaveURL(/\/changelog\/?$/);
    await expect.poll(async () => (await transitions(page)).length).toBe(2);
    const [toAbout, toChangelog] = await transitions(page);
    expect(pageIn(toAbout!)).toEqual([expect.objectContaining({ duration: 300, easing: expect.stringMatching(/cubic-bezier\(0?\.23, ?1, ?0?\.32, ?1\)/), from: "40px 0", opacity: "0" })]);
    expect(pageIn(toChangelog!)).toEqual([expect.objectContaining({ duration: 300, from: "-40px 0" })]);
    // Only the page moves: no View Transition photographs the screen.
    expect(await page.evaluate(() => "activeViewTransition" in document && (document as { activeViewTransition?: unknown }).activeViewTransition)).toBeFalsy();
  });

  test("a link opened from the keyboard changes the page at once", async ({ page }) => {
    await record(page);
    await page.goto("/about");
    await page.getByTestId("top-bar").getByRole("link", { name: "Changelog" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/changelog\/?$/);
    await page.waitForTimeout(400);
    for (const t of await transitions(page)) expect(pageIn(t)).toEqual([]);
  });

  test("reduced motion: the new page only fades, briefly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await record(page);
    await page.goto("/about");
    await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Takedown" }).click();
    await expect(page).toHaveURL(/\/takedown\/?$/);
    await expect.poll(async () => (await transitions(page)).length).toBe(1);
    const [t] = await transitions(page);
    expect(pageIn(t!)).toEqual([expect.objectContaining({ duration: 150, from: "", opacity: "0" })]);
  });

  test("a browser without View Transitions still opens the page", async ({ page }) => {
    await page.addInitScript(() => {
      delete (Document.prototype as { startViewTransition?: unknown }).startViewTransition;
    });
    await page.goto("/about");
    await page.getByRole("navigation", { name: "Site" }).getByRole("link", { name: "Takedown" }).click();
    await expect(page).toHaveURL(/\/takedown\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test("phone: a tab tapped in the bottom nav slides its page in from its side", async ({ page }) => {
  await record(page);
  // Home is the landing (a separate page, D-144), so the tab is Faces, left of the Changelog.
  await page.goto("/changelog");
  await page.getByTestId("bottom-nav").getByRole("link", { name: "Faces" }).tap();
  await expect(page).toHaveURL(/\/faces\/?$/);
  await expect.poll(async () => (await transitions(page)).length).toBe(1);
  const [t] = await transitions(page);
  expect(pageIn(t!)).toEqual([expect.objectContaining({ duration: 300, from: "-40px 0" })]);
});
