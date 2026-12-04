// Sound and vibration (D-156; Chime, 4 Dec: "while you are dragging it, it should have some vibrations or some haptic
// feedback, both on sound and on vibration … check other places that we can add some sound to the app").
// A small set of cues, each a short sound drawn by Web Audio (no files to download) and a vibration where the device
// allows one:
// - Android (any browser with navigator.vibrate): a pattern per cue (VIBRATION).
// - iPhone: Safari has no vibration API. From iOS 17.4 the system ticks when a page toggles an
//   <input type="checkbox" switch>, so a cue toggles a hidden one. Third-party testers say Apple stopped that for
//   script in iOS 26.5 (not confirmed by Apple); there only a finger on a real switch (the footer's) still ticks, and
//   the sound is the feedback.
// The sound is "ambient" where Safari lets a page say so (navigator.audioSession): it mixes with the visitor's music
// instead of stopping it, and an iPhone's silent switch mutes it, as with the phone's own keyboard clicks.
// The visitor can turn both off in the footer; the choice stays in this browser (FEEDBACK_KEY). Nothing plays
// without a tap, a drag or a key first: browsers keep audio asleep until then (armFeedback wakes it).

export type Cue = "tick" | "detent" | "tap" | "flick" | "success" | "error" | "ask";

/** Vibration per cue, in ms: one pulse, or on, off, on. Short, so a fast drag ratchets rather than buzzes. */
export const VIBRATION: Record<Cue, number | number[]> = {
  tick: 6,
  detent: 14,
  tap: 8,
  flick: 10,
  ask: 12,
  success: [10, 60, 18],
  error: [24, 60, 24],
};

/** How many system ticks an iPhone gives for each cue (iOS 17.4 to 26.4), 90 ms apart. */
export const IOS_TICKS: Record<Cue, number> = { tick: 1, detent: 1, tap: 1, flick: 1, ask: 1, success: 2, error: 2 };

/** The shortest gap between two of the same cue: a flick across 70 levels plays a quick ratchet, not a buzz. */
export const MIN_GAP_MS: Partial<Record<Cue, number>> = { tick: 28, detent: 28, flick: 60 };

/** One tone of a cue: an oscillator gliding from `from` to `to` Hz, starting `at` s in, fading out over `dur` s. */
export interface Tone {
  type: OscillatorType;
  from: number;
  to?: number;
  at: number;
  dur: number;
  gain: number;
}

/**
 * The cue's sound. `pitch` (0 to 1) raises a tick or detent by up to an octave, so the level slider sounds higher
 * towards level 70 and the ear follows the knob.
 */
export function tones(cue: Cue, pitch = 0.5): Tone[] {
  const up = 2 ** Math.min(1, Math.max(0, pitch));
  switch (cue) {
    case "tick":
      return [{ type: "triangle", from: 1300 * up, at: 0, dur: 0.028, gain: 0.12 }];
    case "detent":
      return [
        { type: "sine", from: 660 * up, to: 480 * up, at: 0, dur: 0.07, gain: 0.16 },
        { type: "triangle", from: 1300 * up, at: 0, dur: 0.028, gain: 0.1 },
      ];
    case "tap":
      return [{ type: "sine", from: 560, to: 380, at: 0, dur: 0.06, gain: 0.14 }];
    case "flick":
      return [{ type: "sine", from: 420, to: 1150, at: 0, dur: 0.09, gain: 0.08 }];
    case "ask":
      return [
        { type: "triangle", from: 620, at: 0, dur: 0.06, gain: 0.1 },
        { type: "triangle", from: 620, at: 0.09, dur: 0.06, gain: 0.1 },
      ];
    case "success":
      return [
        { type: "sine", from: 784, at: 0, dur: 0.14, gain: 0.12 },
        { type: "sine", from: 1175, at: 0.07, dur: 0.22, gain: 0.12 },
      ];
    case "error":
      return [
        { type: "triangle", from: 311, at: 0, dur: 0.12, gain: 0.12 },
        { type: "triangle", from: 233, at: 0.1, dur: 0.18, gain: 0.12 },
      ];
  }
}

export const FEEDBACK_KEY = "probuilds.feedback";

/** Every cue's loudness: 37.5 % of the first pass. Chime, 4 Dec, on the Goated Striker's level slider: "reduce it …
 * by 25%" (to 0.75), then "It's still too loud. Make it 50% quieter" (half of that). One master level, so the cues keep
 * their balance with each other. */
export const VOLUME = 0.375;

/** What the cues reach: the browser's parts, or stand-ins in tests. */
export interface Device {
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null;
  now: () => number;
  /** navigator.vibrate, where the browser has it. */
  vibrate: ((pattern: number | number[]) => boolean) | null;
  /** One system tick on an iPhone (the hidden switch), or null elsewhere. */
  iosTick: (() => void) | null;
  /** Plays the tones now, or null without Web Audio. */
  play: ((tones: Tone[]) => void) | null;
  later: (run: () => void, ms: number) => void;
}

export function createFeedback(device: Device) {
  let on: boolean | null = null;
  const last = new Map<Cue, number>();
  const listeners = new Set<(on: boolean) => void>();

  const enabled = () => {
    if (on === null) {
      try {
        on = device.storage?.getItem(FEEDBACK_KEY) !== "off";
      } catch {
        on = true;
      }
    }
    return on;
  };

  const set = (next: boolean) => {
    on = next;
    try {
      if (next) device.storage?.removeItem(FEEDBACK_KEY);
      else device.storage?.setItem(FEEDBACK_KEY, "off");
    } catch {
      // Not remembered; this page still follows the choice.
    }
    for (const l of listeners) l(next);
  };

  /** Plays a cue: its sound and its vibration, unless turned off or the same cue played a moment ago. */
  const cue = (kind: Cue, pitch?: number) => {
    if (!enabled()) return;
    const t = device.now();
    const gap = MIN_GAP_MS[kind];
    if (gap !== undefined && t - (last.get(kind) ?? -Infinity) < gap) return;
    last.set(kind, t);
    try {
      device.play?.(tones(kind, pitch));
    } catch {
      // No sound this time; the vibration still runs.
    }
    try {
      if (device.vibrate) device.vibrate(VIBRATION[kind]);
      else if (device.iosTick) {
        device.iosTick();
        for (let i = 1; i < IOS_TICKS[kind]; i++) device.later(device.iosTick, 90 * i);
      }
    } catch {
      // Refused (no tap yet, or blocked): the sound and the motion are the feedback.
    }
  };

  const subscribe = (l: (on: boolean) => void) => {
    listeners.add(l);
    return () => void listeners.delete(l);
  };

  return { cue, enabled, set, subscribe };
}

// The browser's side: created on first use, never on the server.

type AudioParts = { ctx: AudioContext; out: GainNode };
let audio: AudioParts | null = null;

function audioParts(): AudioParts | null {
  if (audio) return audio;
  const AC = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    // Mix with the visitor's music and follow the silent switch (Safari 17+); other browsers have no audioSession.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "ambient";
  } catch {
    // Left to the browser.
  }
  const ctx = new AC({ latencyHint: "interactive" });
  const out = ctx.createGain();
  out.gain.value = VOLUME;
  out.connect(ctx.destination);
  audio = { ctx, out };
  return audio;
}

/** Wakes the audio inside a tap or key press, the only time browsers allow it. */
function wake() {
  if (!feedback.enabled()) return;
  const a = audioParts();
  if (a && a.ctx.state !== "running") a.ctx.resume().catch(() => {});
}

function play(list: Tone[]) {
  const a = audioParts();
  if (!a) return;
  // Asleep (no tap yet, or an iPhone call took the audio): ask to wake, and the tones play when it does if still due.
  if (a.ctx.state !== "running") a.ctx.resume().catch(() => {});
  const t0 = a.ctx.currentTime + 0.005;
  for (const tone of list) {
    const t = t0 + tone.at;
    const osc = a.ctx.createOscillator();
    const amp = a.ctx.createGain();
    osc.type = tone.type;
    osc.frequency.setValueAtTime(tone.from, t);
    if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, t + tone.dur);
    // A 2 ms rise and an exponential fall: a click without a pop.
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(tone.gain, t + 0.002);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + tone.dur);
    osc.connect(amp).connect(a.out);
    osc.start(t);
    osc.stop(t + tone.dur + 0.02);
    osc.onended = () => amp.disconnect();
  }
}

/** iOS 17.4 to 26.4: toggling a switch input ticks the Taptic Engine. Made, clicked and removed each time. */
function iosTick() {
  const label = document.createElement("label");
  label.setAttribute("aria-hidden", "true");
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  input.tabIndex = -1;
  label.append(input);
  // The click must not reach the page: a sheet that closes on a click elsewhere would close under a tick.
  label.addEventListener("click", (e) => e.stopPropagation());
  document.body.append(label);
  label.click();
  label.remove();
}

function browserDevice(): Device {
  const ok = typeof window !== "undefined";
  let storage: Device["storage"] = null;
  try {
    storage = ok ? window.localStorage : null;
  } catch {
    storage = null;
  }
  const vibrate = ok && typeof navigator.vibrate === "function" ? (p: number | number[]) => navigator.vibrate(p) : null;
  // Only a touch device with the switch input and no vibration API: an iPhone or iPad.
  const ios = ok && !vibrate && "switch" in HTMLInputElement.prototype && window.matchMedia?.("(pointer: coarse)").matches;
  return {
    storage,
    now: () => (ok ? performance.now() : 0),
    vibrate,
    iosTick: ios ? iosTick : null,
    play: ok ? play : null,
    later: (run, ms) => void setTimeout(run, ms),
  };
}

let made: ReturnType<typeof createFeedback> | null = null;
/** The site's feedback, made on first use in the browser. */
const feedback = {
  get: () => (made ??= createFeedback(browserDevice())),
  enabled: () => feedback.get().enabled(),
};

/** Plays a cue (see `Cue`); does nothing on the server, when turned off, or where the browser can't. */
export function cue(kind: Cue, pitch?: number) {
  if (typeof window === "undefined") return;
  feedback.get().cue(kind, pitch);
}

export const feedbackEnabled = () => (typeof window === "undefined" ? true : feedback.enabled());
export const setFeedbackEnabled = (on: boolean) => {
  feedback.get().set(on);
  if (on) wake();
};
export const onFeedbackChange = (l: (on: boolean) => void) => feedback.get().subscribe(l);

/**
 * Wakes the audio on the visitor's first taps and key presses, so the first tick of a drag already sounds. Removes
 * itself once the audio runs. Returns the clean-up.
 */
export function armFeedback(): () => void {
  const events = ["pointerdown", "pointerup", "touchend", "keydown", "click"] as const;
  const done = new AbortController();
  const on = () => {
    wake();
    if (audio?.ctx.state === "running") done.abort();
  };
  for (const e of events) window.addEventListener(e, on, { capture: true, passive: true, signal: done.signal });
  return () => done.abort();
}
