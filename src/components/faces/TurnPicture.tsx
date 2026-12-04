"use client";

import { useEffect, useRef } from "react";
import { cue } from "@/lib/feedback";
import { reducedMotion, VelocityTracker } from "@/lib/motion";
import { flingAt, flingTarget, pxPerFrame, SETTLE_MS, turnAt } from "@/lib/turn";

// The turntable (D-35, A-16): numbered frames cut from an in-game turn clip, 01.webp … NN.webp in the face's turn
// folder. The front picture shows first; a drag sideways turns the head, a full turn per 288 px, and keeps turning
// past the last frame.
//
// Smooth (Chime, 29 Nov: "as smooth as possible… premium"):
// - The frames are decoded ahead and drawn on a canvas over the picture, so a step is a redraw from memory, never a
//   new file for the <img> to fetch and decode mid-drag.
// - The head's place is fractional: between two frames the next one is drawn over the last at the fraction's
//   strength, so the head moves with the finger instead of stepping 5° or 10° at a time.
// - They load when the picture comes on screen and the browser is idle, so the first drag doesn't wait; with Save-Data
//   on, only at the first touch. Until they are decoded the <img> shows the nearest whole frame, as before.
//
// Scrubber (motion-bookmarks #18; the gestures and apple-design skills): while the finger is down the head follows it
// 1:1, from where it was grabbed. Let go moving and it keeps turning at the finger's speed, slowing to a stop on a whole
// frame (src/lib/turn.ts); let go slowly and it eases onto the nearest whole frame in 140 ms, so no blend of two frames
// stays on screen. Touching it again catches a turn mid-flight. Frames are written straight to the canvas, never
// through React state, so a fast drag re-renders nothing. Reduced motion keeps the drag (the player makes that motion),
// drops the flick and lands on the nearest frame at once.
// Sound and vibration (D-156): while a finger or a flick turns the head, a tick every eighth of a turn and a firmer
// detent each time it faces front again, like a dial's clicks; a turn nobody is making (loading, resizing) is quiet.
const NOTCHES = 8;
const DECODE_BATCH = 4;
const SAFARI_WAIT_MS = 1500;

export function TurnPicture({ turn, alt, poster }: { turn: { folder: string; frames: number }; alt: string; poster: string }) {
  const n = turn.frames;
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const decoded = useRef<HTMLImageElement[] | null>(null);
  const loading = useRef<Promise<void> | null>(null);
  const at = useRef(0);
  const drag = useRef<{ id: number; x: number; from: number; speed: VelocityTracker } | null>(null);
  const flight = useRef(0);
  const notch = useRef<number | null>(null);
  const src = (k: number) => `/${turn.folder}/${String(k + 1).padStart(2, "0")}.webp`;

  // The picture as it stands at `p` frames: two frames blended on the canvas once decoded, else the nearest frame.
  const draw = (p: number) => {
    at.current = p;
    const k = Math.floor((((p % n) + n) % n) / (n / NOTCHES));
    if ((drag.current || flight.current) && notch.current !== null && k !== notch.current) cue(k === 0 ? "detent" : "tick", k / NOTCHES);
    notch.current = k;
    const frames = decoded.current;
    const c = canvas.current;
    if (!frames || !c) return rest(Math.round(p) % n);
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }
    const a = Math.floor(p) % n;
    const t = p - Math.floor(p);
    const here = frames[a];
    const next = frames[(a + 1) % n];
    if (!here || !next) return;
    ctx.globalAlpha = 1;
    cover(ctx, here, w, h);
    if (t > 0.002) {
      ctx.globalAlpha = t;
      cover(ctx, next, w, h);
    }
    c.style.opacity = "1";
  };
  // A whole frame at rest: the <img> shows it too, so the page reads the same without the canvas.
  const rest = (k: number) => {
    const el = img.current;
    if (!el || el.dataset.frame === String(k)) return;
    el.dataset.frame = String(k);
    el.src = src(k);
  };
  const settle = (k: number) => {
    draw(k % n);
    rest(k % n);
  };
  const stop = () => cancelAnimationFrame(flight.current);

  // A few frames at a time, not all at once (Chime, 1 Dec: the site lagged on phones): 36 downloads and decodes in
  // one go held an iPhone's decoder and network while the page was still sliding in and being scrolled.
  const load = () => {
    loading.current ??= (async () => {
      const frames: HTMLImageElement[] = [];
      for (let k = 0; k < n; k += DECODE_BATCH) {
        const batch = Array.from({ length: Math.min(DECODE_BATCH, n - k) }, (_, i) => {
          const im = new Image();
          im.decoding = "async";
          im.src = src(k + i);
          return im.decode().then(() => im);
        });
        frames.push(...(await Promise.all(batch)));
      }
      return frames;
    })()
      .then((frames) => {
        decoded.current = frames;
        if (!drag.current && !flight.current) draw(at.current);
      })
      .catch(() => {
        loading.current = null; // a frame failed: the <img> keeps stepping, and the next touch tries again
      });
    return loading.current;
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Load once the picture is on screen and the browser is free, unless the visitor asked to save data.
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let idle = 0;
    let wait = 0;
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      if (saveData) return;
      // Safari has no requestIdleCallback: a wait stands in, long enough for the page change to finish and the first
      // scroll to start, so the frames don't load under either. A touch on the picture loads them at once.
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => void load(), { timeout: 3000 });
      else wait = window.setTimeout(() => void load(), SAFARI_WAIT_MS);
    });
    seen.observe(el);
    // A resized picture redraws at its new size.
    const resized = new ResizeObserver(() => decoded.current && draw(at.current));
    if (canvas.current) resized.observe(canvas.current);
    return () => {
      seen.disconnect();
      resized.disconnect();
      // Separate ids: an idle-callback id passed to clearTimeout could cancel someone else's timer.
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(wait);
      stop();
    };
    // Mounted once per face page; load and draw read refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={box}
      className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={(e) => {
        // One finger turns it; a second touch while it is held changes nothing.
        if (drag.current) return;
        stop();
        flight.current = 0;
        void load();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, x: e.clientX, from: at.current, speed: new VelocityTracker() };
        drag.current.speed.add(e.clientX, e.timeStamp);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d?.id !== e.pointerId) return;
        d.speed.add(e.clientX, e.timeStamp);
        draw(turnAt(d.from, e.clientX - d.x, n));
      }}
      onPointerUp={(e) => {
        const d = drag.current;
        if (d?.id !== e.pointerId) return;
        drag.current = null;
        const from = e.clientX - d.x;
        const nearest = Math.round(turnAt(d.from, from, n));
        if (reducedMotion()) return settle(nearest);
        // A finger that rested 50 ms before letting go stopped the head (the turntable's own limit, before the shared tracker).
        // Grabbed mid-turn, the drag began between frames: shift the flick's landing so it ends on a whole frame of the
        // turn, not half a frame off and then snapped.
        const off = (d.from - Math.round(d.from)) * pxPerFrame(n);
        const flung = flingTarget(from + off, d.speed.velocity(e.timeStamp, 50) * 1000, n);
        const to = flung === from + off ? from : flung - off;
        const start = performance.now();
        if (to === from) {
          // A slow release: ease onto the nearest whole frame (ease-out), so the blend never stays.
          const p0 = at.current;
          const delta = ((nearest - p0 + n / 2) % n + n) % n - n / 2;
          const ease = (now: number) => {
            // A frame's timestamp can be a little before `start` (it is the frame's start): never run time backwards.
            const k = Math.min(1, Math.max(0, now - start) / SETTLE_MS);
            if (k >= 1) {
              flight.current = 0;
              return settle(nearest);
            }
            draw(((p0 + delta * (1 - (1 - k) ** 3)) % n + n) % n);
            flight.current = requestAnimationFrame(ease);
          };
          flight.current = requestAnimationFrame(ease);
          return;
        }
        const fly = (now: number) => {
          const dx = flingAt(from, to, Math.max(0, now - start));
          if (dx === to) {
            flight.current = 0;
            return settle(Math.round(turnAt(d.from, to, n)));
          }
          draw(turnAt(d.from, dx, n));
          flight.current = requestAnimationFrame(fly);
        };
        flight.current = requestAnimationFrame(fly);
      }}
      onPointerCancel={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        drag.current = null;
        settle(Math.round(at.current));
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static export; the poster, then the frame at rest */}
      <img ref={img} src={poster} alt={alt} width={468} height={576} draggable={false} className="absolute inset-0 size-full object-cover" />
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full opacity-0" />
    </div>
  );
}

/** Draws `im` to fill a w × h canvas, cropped like object-fit: cover. */
function cover(ctx: CanvasRenderingContext2D, im: HTMLImageElement, w: number, h: number) {
  const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
  const dw = im.naturalWidth * s;
  const dh = im.naturalHeight * s;
  ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

