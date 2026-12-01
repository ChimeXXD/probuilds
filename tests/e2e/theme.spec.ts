import { expect, test } from "@playwright/test";
import { APP } from "./mode";

// The theme switch, option A (Figma 499:11271 / 499:11505 / 499:11728 dark, 499:11948 / 499:12246 / 499:12545 light;
// component "Theme switch" 497:976; D-112, D-114 (1)): a sun/moon button beside search in the top bar on every page.
// Dark by default; it shows the mode you would switch to; the choice is remembered on this browser and applied before
// the first paint.
const LIGHT_BG = "rgb(247, 243, 230)"; // bg/page, light (#f7f3e6)
const DARK_BG = "rgb(1, 38, 27)"; // bg/page, dark (#01261b)
const bg = (page: import("@playwright/test").Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

// Home is the landing, with its own header (D-144); Faces is an app page on both builds.
for (const path of ["/faces", "/about", "/changelog", "/takedown"]) {
  test(`the switch is in the top bar on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByTestId("top-bar").getByRole("button", { name: "Switch to light mode" })).toBeVisible();
  });
}

test("one tap flips to light and back; the button shows the mode you would switch to", async ({ page }) => {
  await page.goto(APP);
  expect(await bg(page)).toBe(DARK_BG);
  const bar = page.getByTestId("top-bar");
  await bar.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await bg(page)).toBe(LIGHT_BG);
  await bar.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "light");
  expect(await bg(page)).toBe(DARK_BG);
});

test("the choice is remembered on this browser and applied before the page's scripts run (no flash)", async ({ page }) => {
  await page.goto(APP);
  await page.getByTestId("top-bar").getByRole("button", { name: "Switch to light mode" }).click();
  // Block every script file: only the inline one in <head> can set the theme now.
  await page.route(/\.js(\?|$)/, (route) => route.abort());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await bg(page)).toBe(LIGHT_BG);
  // The button shows the moon and its light-mode name without any script file either.
  await expect(page.getByTestId("top-bar").getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
});

test("dark by default, even on a device set to light (D-112)", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(APP);
  expect(await bg(page)).toBe(DARK_BG);
});

test("phone: season, switch and search sit side by side at the right, 44 px each (499:11455)", async ({ page }) => {
  await page.goto(APP);
  const bar = page.getByTestId("top-bar");
  const season = await page.getByTestId("season-chip").boundingBox();
  const theme = await bar.getByRole("button", { name: "Switch to light mode" }).boundingBox();
  expect(theme).toMatchObject({ width: 44, height: 44 });
  expect(Math.round((season?.x ?? 0) + (season?.width ?? 0))).toBe(Math.round(theme?.x ?? 0));
  // Search ends the row on both builds since launch (D-144).
  const last = await bar.getByRole("link", { name: "Search" }).boundingBox();
  expect(Math.round((theme?.x ?? 0) + 44)).toBe(Math.round(last?.x ?? 0));
  const width = page.viewportSize()?.width ?? 0;
  expect(Math.round(width - ((last?.x ?? 0) + 44))).toBe(20);
});

test("tablet: the switch is 16 px after the season chip and 4 px before search (499:11705)", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1194 });
  await page.goto(APP);
  const bar = page.getByTestId("top-bar");
  const season = await page.getByTestId("season-chip").boundingBox();
  const theme = await bar.getByRole("button", { name: "Switch to light mode" }).boundingBox();
  expect(Math.round((theme?.x ?? 0) - ((season?.x ?? 0) + (season?.width ?? 0)))).toBe(16);
  // Search ends the row on both builds since launch (D-144).
  const last = await bar.getByRole("button", { name: "Search" }).boundingBox(); // the Command button (#25)
  expect(Math.round((last?.x ?? 0) - ((theme?.x ?? 0) + 44))).toBe(4);
  expect(Math.round(834 - ((last?.x ?? 0) + 44))).toBe(40);
});

// D-135 (Chime, 29 Nov: "the light mode and dark mode animation is instant… make it more dynamic"): a tap spreads the
// new theme as a circle from the switch and turns the sun into the moon; a key press changes at once (D-120 (2)).
test("a tap reveals the new theme in a circle from the switch, and the icon turns", async ({ page }) => {
  await page.goto(APP);
  test.skip(!(await page.evaluate(() => "startViewTransition" in document)), "no View Transitions");
  const button = page.getByTestId("top-bar").getByRole("button", { name: "Switch to light mode" });
  const box = (await button.boundingBox())!;
  // Read the transition from inside the page, the moment it starts.
  const seen = page.evaluate(
    () =>
      new Promise<{ motion: string | undefined; names: string[]; at: string }>((resolve) => {
        const root = document.documentElement;
        new MutationObserver((_, obs) => {
          if (root.dataset.theme !== "light") return;
          obs.disconnect();
          requestAnimationFrame(() =>
            resolve({
              motion: root.dataset.themeMotion,
              names: document.getAnimations().map((a) => (a as CSSAnimation).animationName ?? ""),
              at: root.style.getPropertyValue("--reveal-at"),
            }),
          );
        }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      }),
  );
  await button.click();
  const { motion, names, at } = await seen;
  expect(motion).toBe("reveal");
  expect(names).toContain("theme-reveal");
  const [x, y] = at.split(" ").map(parseFloat);
  expect(Math.abs(x! - (box.x + box.width / 2))).toBeLessThan(1);
  expect(Math.abs(y! - (box.y + box.height / 2))).toBeLessThan(1);
  // The moon turns in by rotate, scale and opacity only.
  const moon = page.getByTestId("top-bar").locator("button svg use[href$='moon']").locator("xpath=ancestor::span[1]");
  expect(await moon.evaluate((el) => getComputedStyle(el).transitionProperty)).toBe("opacity, rotate, scale");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme-motion");
});

test("from the keyboard the theme changes at once, with no reveal", async ({ page }) => {
  await page.goto(APP);
  await page.getByTestId("top-bar").getByRole("button", { name: "Switch to light mode" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => document.getAnimations().some((a) => (a as CSSAnimation).animationName === "theme-reveal"))).toBe(false);
});

test("reduced motion: the new theme fades in over the old, no circle", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(APP);
  test.skip(!(await page.evaluate(() => "startViewTransition" in document)), "no View Transitions");
  const seen = page.evaluate(
    () =>
      new Promise<string | undefined>((resolve) => {
        const root = document.documentElement;
        new MutationObserver((_, obs) => {
          if (root.dataset.theme !== "light") return;
          obs.disconnect();
          resolve(root.dataset.themeMotion);
        }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
      }),
  );
  await page.getByTestId("top-bar").getByRole("button", { name: "Switch to light mode" }).click();
  expect(await seen).toBe("calm");
});
