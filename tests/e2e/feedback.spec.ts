import { expect, type Page, test } from "@playwright/test";

// Sound and vibration (D-156): the cues reach the phone's vibration and the page's audio from the level slider, a face
// step, the Builds deck and a success toast; the footer's switch turns both off, and the browser remembers it.
// The pattern per cue is lib/feedback.ts's VIBRATION: tick 6, detent 14, tap 8, flick 10, success [10, 60, 18].
// The first two run on both sites (a published build: Leski's Goated Striker); the last needs the preview's builder.
const BUILD = "/builds/finisher/finisher-leski";

/** Records every vibration and every tone the page starts, before any of its own scripts run. */
async function listen(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { cues: { vibrations: unknown[]; tones: number } };
    w.cues = { vibrations: [], tones: 0 };
    Object.defineProperty(navigator, "vibrate", { value: (p: unknown) => (w.cues.vibrations.push(p), true), configurable: true });
    const make = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function (this: AudioContext) {
      w.cues.tones++;
      return make.call(this);
    };
  });
}
const heard = (page: Page) => page.evaluate(() => (window as unknown as { cues: { vibrations: unknown[]; tones: number } }).cues);

async function dragLevel(page: Page) {
  const slider = page.getByRole("slider", { name: "Your level" });
  await slider.scrollIntoViewIfNeeded();
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width - 16, box.y + box.height / 2);
  await page.mouse.down();
  // Past the left end, so the knob lands on level 1.
  await page.mouse.move(box.x - 30, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
}

test("dragging the level slider ticks and sounds at each level, firmer at the ends", async ({ page }) => {
  await listen(page);
  await page.goto(BUILD);
  await dragLevel(page);
  const { vibrations, tones } = await heard(page);
  await expect(page.getByTestId("level-switch").getByLabel("Level", { exact: true })).toHaveText("1");
  expect(vibrations.length).toBeGreaterThan(1);
  expect(vibrations.every((v) => v === 6 || v === 14)).toBe(true);
  // The drag ends at level 1, an end of the slider: a detent.
  expect(vibrations.at(-1)).toBe(14);
  expect(tones).toBeGreaterThan(1);
});

test("the footer's switch turns sound and vibration off, and this browser remembers it", async ({ page }) => {
  await listen(page);
  await page.goto(BUILD);
  const toggle = page.getByTestId("feedback-switch");
  await expect(toggle).toBeChecked();
  await expect(page.getByText("Sound and vibration")).toBeVisible();
  await page.getByText("Sound and vibration").click();
  await expect(toggle).not.toBeChecked();
  await dragLevel(page);
  expect(await heard(page)).toEqual({ vibrations: [], tones: 0 });

  await page.reload();
  await expect(page.getByTestId("feedback-switch")).not.toBeChecked();
  // Back on: the switch plays a tap, so the visitor hears and feels what they turned on.
  await page.getByText("Sound and vibration").click();
  await expect(page.getByTestId("feedback-switch")).toBeChecked();
  expect((await heard(page)).vibrations).toEqual([8]);
});

test("a face step taps, the Builds deck flicks, a saved build plays success", async ({ page }) => {
  test.skip(process.env.PROBUILDS_DRAFTS !== "1", "the preview's builder");
  await listen(page);
  await page.goto("/faces/cristiano-ronaldo-2008");
  await page.getByRole("button", { name: "Done, next" }).click();
  expect((await heard(page)).vibrations).toEqual([8]);

  await page.goto("/builds#finisher");
  await page.getByTestId("emblem-maestro").click();
  await expect.poll(async () => (await heard(page)).vibrations).toEqual([10]);

  await page.goto("/create?state=name");
  await page.locator("#build-name").fill("Feedback check");
  await page.getByTestId("save-build").click();
  await expect(page.getByText("Saved to My builds.")).toBeVisible();
  await expect.poll(async () => (await heard(page)).vibrations).toContainEqual([10, 60, 18]);
});
