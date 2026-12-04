"use client";

import { forwardRef, useState } from "react";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { attributeError, nextAttribute, signed } from "@/lib/submit/editor";
import { RoundButton, useRollGate } from "./controls";
import { Slider } from "./Slider";

// Figma "Attribute row" (component 431:1050: default, typing, error; D-85 (2)): the name, − / the value / +, and a
// slider at value ÷ 99. Any of the three sets the value. Typing: the box rings lime and the line under the name
// says what comes next ("Typing · next: Shot Power"); after two digits focus jumps to the next attribute, as the tip
// says. Over 99 the box and number turn red with "Attributes go up to 99" (428:5513). An attribute height and
// weight change says so under its name: "−2 from height and weight · 86 in a match" (D-90 (2)). The value stays
// within the archetype's start and cap (prices-fc27.json; combined audit, 4 Dec): − stops at the start, + and the slider
// at the cap, a typed value over the cap is an error ("Up to 94 for a Finisher") and one under the start is raised to it
// when the box is left. The slider still draws value ÷ 99, as Figma does.
// Number stepper (motion-bookmarks.pdf #12): a tap on − / + (or on the slider) rolls the number in the box, up or
// down, 140 ms (RollingNumber, drawn over the box while it isn't being typed in; the input underneath keeps the
// value for typing, forms and screen readers). Typing, key presses and taps faster than the roll set it at once.
export const AttributeRow = forwardRef<
  HTMLInputElement,
  {
    name: string;
    value: number;
    body: number | undefined;
    /** The archetype's starting value and cap for this attribute (0 and 99 where no price is known). */
    min?: number;
    max?: number;
    /** The archetype's name, for the error over the cap. */
    archetype?: string;
    onChange: (value: number) => void;
    onFocus: () => void;
    onAdvance: () => void;
  }
>(function AttributeRow({ name, value, body, min = 0, max = 99, archetype = "", onChange, onFocus, onAdvance }, ref) {
  const [text, setText] = useState(String(value));
  const [typing, setTyping] = useState(false);
  const [still, gate] = useRollGate(value);
  // The box shows the value itself while it isn't being typed in, so it follows − / + and the slider in the same frame.
  // (It used to copy the value a frame later: a tap into the box right after + lost its selection to that late copy, and
  // the digits typed were added to the old number, "90" and "96" making "909"; combined audit, 4 Dec.)
  const error = attributeError(value, max, archetype);
  const next = nextAttribute(name);
  const note = error
    ? { text: error, tone: "text-status-danger" }
    : typing
      ? { text: value < min ? `Starts at ${min}${archetype ? ` for a ${archetype}` : ""}` : next ? `Typing · next: ${next}` : "Typing", tone: "text-accent-text" }
      : body !== undefined
        ? { text: `${signed(body)} from height and weight · ${value + body} in a match`, tone: body < 0 ? "text-status-danger" : "text-status-success" }
        : null;
  const set = (v: number, at: number, byKey: boolean) => {
    const next = Math.min(Math.max(v, min), max);
    gate(at, byKey, next);
    onChange(next);
  };
  const tone = error ? "text-status-danger" : "text-text-primary";
  const box = `${error ? "border-2 border-status-danger" : typing ? "border-2 border-input-border-focused" : "border border-input-border hover:border-input-border-hovered"} ${typing ? tone : "text-transparent"}`;
  const id = `attr-${name.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div data-testid="attribute-row" className="flex flex-col gap-1.5 border-b border-system-divider pt-2 pb-3">
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <label htmlFor={id} className="type-label text-text-primary">
            {name}
          </label>
          {note && (
            <p id={`${id}-note`} className={`type-caption ${note.tone}`}>
              {note.text}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-1">
          <RoundButton sign="minus" label={`${name} down`} size={44} surface="surface" disabled={value <= min} onPress={(e) => set(value - 1, e.timeStamp, e.detail === 0)} />
          <span className="relative flex">
            <input
              ref={ref}
              id={id}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={typing ? text : String(value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={note ? `${id}-note` : undefined}
              onFocus={(e) => {
                setText(String(value));
                setTyping(true);
                onFocus();
                e.currentTarget.select();
              }}
              onBlur={(e) => {
                // Read what is in the box, not `value`: after two digits focus jumps on before the parent re-renders,
                // so `value` can still be the first digit alone ("9" of "95"), which would be raised to the start.
                const digits = e.currentTarget.value.replace(/\D/g, "");
                const typed = digits === "" ? value : Number(digits);
                setTyping(false);
                if (typed < min) onChange(min);
              }}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 3);
                setText(digits);
                if (digits === "") return;
                const v = Number(digits);
                gate(e.timeStamp, true, v);
                onChange(v);
                // Two digits are a whole value, except "10", which may be the start of 100 (shown as an error).
                if (digits.length === 2 && v !== 10 && !attributeError(v, max, archetype)) onAdvance();
              }}
              className={`type-number-md h-11 w-15 rounded-[10px] bg-input-bg text-center outline-none ${box}`}
            />
            {!typing && (
              <span aria-hidden="true" data-testid="attribute-value" className={`type-number-md pointer-events-none absolute inset-0 flex items-center justify-center tabular-nums ${tone}`}>
                <RollingNumber value={String(value)} still={still} />
              </span>
            )}
          </span>
          <RoundButton sign="plus" label={`${name} up`} size={44} surface="surface" disabled={value >= max} onPress={(e) => set(value + 1, e.timeStamp, e.detail === 0)} />
        </div>
      </div>
      <Slider label={name} min={0} max={99} value={value} onChange={(v, { held, at }) => set(v, at, !held)} />
    </div>
  );
});
