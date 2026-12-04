"use client";

import { useEffect, useSyncExternalStore } from "react";
import { armFeedback, cue, feedbackEnabled, onFeedbackChange, setFeedbackEnabled } from "@/lib/feedback";

// The footer's "Sound and vibration" switch (D-156): on by default, the choice kept in this browser (lib/feedback.ts).
// It is a real <input type="checkbox" switch>, drawn over: on an iPhone a finger on a real switch still gives the
// system's tick where script no longer can (iOS 26.5 and later). Turning it on plays a tap, so the visitor hears and
// feels what they turned on. It also wakes the page's audio on the first tap anywhere, so the first tick of a drag
// already sounds (browsers keep audio asleep until a tap).
// TODO(Chime): not drawn in Figma; a 40 × 24 track in the slider's colours (bg/surface, lime when on) is a proposal.
export function FeedbackSwitch() {
  const on = useSyncExternalStore(onFeedbackChange, feedbackEnabled, () => true);
  useEffect(() => armFeedback(), []);
  return (
    <label className="type-label tap-target flex w-max cursor-pointer items-center gap-3 text-text-secondary">
      <input
        type="checkbox"
        role="switch"
        data-testid="feedback-switch"
        checked={on}
        onChange={(e) => {
          setFeedbackEnabled(e.target.checked);
          if (e.target.checked) cue("tap");
        }}
        {...{ switch: "" }}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-6 w-10 shrink-0 rounded-full bg-bg-surface transition-colors duration-(--dur-fast) ease-(--ease-out) light:bg-border-subtle peer-checked:bg-accent-fill peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring"
      >
        <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-text-secondary transition-transform duration-(--dur-fast) ease-(--ease-out) motion-reduce:transition-none [.peer:checked~*_&]:translate-x-4 [.peer:checked~*_&]:bg-accent-on-fill" />
      </span>
      Sound and vibration
    </label>
  );
}
