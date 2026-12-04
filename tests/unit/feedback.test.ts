import { describe, expect, it } from "vitest";
import { type Cue, createFeedback, type Device, FEEDBACK_KEY, IOS_TICKS, MIN_GAP_MS, tones, VIBRATION, VOLUME } from "@/lib/feedback";

// Sound and vibration (D-156): which cue reaches which part of the device, the on/off choice, and the ratchet gap.
function fake(over: Partial<Device> = {}) {
  const log: string[] = [];
  const store = new Map<string, string>();
  let t = 0;
  const device: Device = {
    storage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, v), removeItem: (k) => void store.delete(k) },
    now: () => t,
    vibrate: (p) => (log.push(`vibrate ${JSON.stringify(p)}`), true),
    iosTick: null,
    play: (list) => void log.push(`play ${list.length}`),
    later: (run, ms) => (log.push(`later ${ms}`), run()),
    ...over,
  };
  return { log, store, device, wait: (ms: number) => (t += ms) };
}

const CUES: Cue[] = ["tick", "detent", "tap", "flick", "success", "error", "ask"];

describe("feedback", () => {
  it("plays the sound and the vibration of each cue", () => {
    for (const c of CUES) {
      const { log, device } = fake();
      createFeedback(device).cue(c);
      expect(log).toEqual([`play ${tones(c).length}`, `vibrate ${JSON.stringify(VIBRATION[c])}`]);
    }
  });

  it("ticks an iPhone's switch instead where there is no vibration API, twice for success and error", () => {
    for (const c of CUES) {
      let ticks = 0;
      const { device } = fake({ vibrate: null, iosTick: () => void ticks++ });
      createFeedback(device).cue(c);
      expect(ticks).toBe(IOS_TICKS[c]);
    }
    expect(IOS_TICKS.success).toBe(2);
  });

  it("is quiet and still when turned off, remembers it, and plays again when turned back on", () => {
    const { log, store, device } = fake();
    const f = createFeedback(device);
    const heard: boolean[] = [];
    f.subscribe((on) => heard.push(on));
    f.set(false);
    f.cue("success");
    expect(log).toEqual([]);
    expect(store.get(FEEDBACK_KEY)).toBe("off");
    // A new page in the same browser reads the choice.
    expect(createFeedback(device).enabled()).toBe(false);
    f.set(true);
    expect(store.has(FEEDBACK_KEY)).toBe(false);
    f.cue("tap");
    expect(log).toHaveLength(2);
    expect(heard).toEqual([false, true]);
  });

  it("is on by default, and when storage refuses", () => {
    expect(createFeedback(fake().device).enabled()).toBe(true);
    const refuse = () => {
      throw new Error("private mode");
    };
    expect(createFeedback(fake({ storage: { getItem: refuse, setItem: refuse, removeItem: refuse } }).device).enabled()).toBe(true);
  });

  it("drops a tick that comes sooner than the gap, so a fast drag ratchets instead of buzzing", () => {
    const { log, device, wait } = fake();
    const f = createFeedback(device);
    f.cue("tick");
    wait(MIN_GAP_MS.tick! - 1);
    f.cue("tick");
    wait(1);
    f.cue("tick");
    expect(log.filter((l) => l.startsWith("vibrate"))).toHaveLength(2);
    // A different cue isn't held back by a tick.
    f.cue("detent");
    expect(log.filter((l) => l.startsWith("vibrate"))).toHaveLength(3);
  });

  it("keeps vibrating when the sound fails, and survives a refused vibration", () => {
    const { log, device } = fake({
      play: () => {
        throw new Error("no audio");
      },
    });
    createFeedback(device).cue("tap");
    expect(log).toEqual([`vibrate ${VIBRATION.tap}`]);
    const refused = fake({
      vibrate: () => {
        throw new Error("blocked");
      },
    });
    expect(() => createFeedback(refused.device).cue("tap")).not.toThrow();
    expect(refused.log).toEqual(["play 1"]);
  });

  it("raises a tick by up to an octave with the pitch, and keeps every tone short and quiet", () => {
    expect(tones("tick", 1)[0]!.from).toBe(tones("tick", 0)[0]!.from * 2);
    expect(tones("tick", 5)[0]!.from).toBe(tones("tick", 1)[0]!.from);
    for (const c of CUES)
      for (const t of tones(c)) {
        expect(t.at + t.dur).toBeLessThanOrEqual(0.3);
        expect(t.gain).toBeLessThanOrEqual(0.2);
      }
    // Chime, 4 Dec: 25 % quieter than the first pass, then half of that.
    expect(VOLUME).toBe(0.375);
    // Vibrations stay light: no pulse over 30 ms (the odd places of a pattern are the pauses).
    for (const c of CUES) expect(Math.max(...[VIBRATION[c]].flat().filter((_, i) => i % 2 === 0))).toBeLessThanOrEqual(30);
  });
});
