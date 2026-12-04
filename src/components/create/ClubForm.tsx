"use client";

import { useRef, useState } from "react";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { useFor } from "@/components/ui/ActionIcon";
import { cue } from "@/lib/feedback";
import { NAME_MAX, NOTE_MAX } from "@/lib/create/clubs";
import { ClubCrest } from "./ClubCrest";
import { AREA, FIELD } from "./fields";
import { logoFromFile } from "./logoFile";
import type { Say } from "./useToast";

// The club's details (D-147): crest with Upload logo and Remove, the page's name and the note for members. Making a
// page (Create → Club pages) and the owner's Edit page (on the club page) both use it; the crest shows the result as
// it changes, initials until there's a logo. From tablet up the crest stands above its buttons, and they are as wide as
// it (tablet:w-32, the large crest's tablet:size-32; Chime, 3 Dec: "the same width as the profile square").
export interface ClubDetails {
  name: string;
  note: string;
  logo: string;
}

export function ClubForm({
  initial,
  title,
  submit,
  busy,
  onSubmit,
  onCancel,
  onToast,
  testId,
}: {
  initial: ClubDetails;
  title: string;
  submit: string;
  busy: boolean;
  onSubmit: (details: ClubDetails) => void;
  onCancel?: () => void;
  onToast: Say;
  testId: string;
}) {
  const [name, setName] = useState(initial.name);
  const [note, setNote] = useState(initial.note);
  const [logo, setLogo] = useState(initial.logo);
  const [reading, setReading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const changed = name !== initial.name || note !== initial.note || logo !== initial.logo;

  return (
    <form
      data-testid={testId}
      className="flex flex-col gap-6 rounded-xl border border-border-subtle bg-bg-surface p-5 tablet:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ name, note, logo });
      }}
    >
      <h2 className="type-h3 text-text-primary">{title}</h2>
      <div className="flex flex-col gap-6 tablet:flex-row tablet:gap-8">
        <div className="flex items-center gap-4 tablet:flex-col tablet:items-start">
          <ClubCrest name={name || "?"} logo={logo} size="large" />
          <div className="flex flex-col gap-2">
            <input
              ref={input}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              data-testid="club-logo-input"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setReading(true);
                const result = await logoFromFile(file);
                setReading(false);
                if (result.ok) setLogo(result.logo);
                else onToast(result.message, "danger");
              }}
            />
            <button type="button" data-testid="club-logo-upload" disabled={reading} aria-busy={reading || undefined} className={buttonClass("secondary", "w-full tablet:w-32", "small", "surface")} onClick={() => input.current?.click()}>
              {logo ? "Change logo" : "Upload logo"}
            </button>
            {logo ? (
              <button type="button" data-testid="club-logo-remove" className={buttonClass("secondary", "w-full border-transparent tablet:w-32", "small", "surface")} onClick={() => setLogo("")}>
                Remove logo
              </button>
            ) : (
              <p className="type-caption text-text-muted">Optional. PNG, JPG or WebP.</p>
            )}
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="type-label text-text-primary">Club name</span>
            <input data-testid="club-name" className={FIELD} maxLength={NAME_MAX} value={name} placeholder="Your club's name" onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </label>
          <label className="flex flex-col gap-2">
            <span className="type-label text-text-primary">Note for your members</span>
            <textarea data-testid="club-note" className={AREA} maxLength={NOTE_MAX} value={note} placeholder="Optional, such as when to use these builds" onChange={(e) => setNote(e.target.value)} />
          </label>
        </div>
      </div>
      <div className="flex flex-col gap-3 tablet:flex-row tablet:justify-end">
        {onCancel && (
          <button type="button" data-testid="club-form-cancel" className={buttonClass("secondary", "w-full tablet:w-40", "large", "surface")} onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" data-testid="club-form-save" disabled={busy || reading || (Boolean(onCancel) && !changed)} aria-busy={busy || undefined} className={buttonClass("primary", "w-full tablet:w-60 disabled:opacity-50")}>
          <ButtonLabel icon="check" iconSide="left">
            {submit}
          </ButtonLabel>
        </button>
      </div>
    </form>
  );
}

/** A button that asks once more before it acts: the second tap within 3 s does it. The ask plays the "ask" cue (D-156). */
export function AskButton({ label, ask, onConfirm, disabled, testId, className = "" }: { label: string; ask: string; onConfirm: () => void; disabled?: boolean; testId: string; className?: string }) {
  const [askAt, setAskAt] = useState(0);
  const asking = useFor(askAt, 3000);
  return (
    <button
      type="button"
      data-testid={testId}
      disabled={disabled}
      className={buttonClass("secondary", `${className} ${asking ? "border-status-danger text-status-danger" : ""}`, "small", "surface")}
      onClick={() => {
        if (!asking) {
          cue("ask");
          return setAskAt(Date.now());
        }
        setAskAt(0);
        onConfirm();
      }}
    >
      {asking ? ask : label}
    </button>
  );
}
