"use client";

import { type MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { COPIED, ShareSheet, type ShareSheetHandle } from "@/components/builds/ShareSheet";
import { Toast } from "@/components/ui/Toast";
import type { ArchetypeFile, PositionGroup } from "@/lib/content/types";
import { SITE_DOMAIN } from "@/lib/site";
import { submitShareCards, toSubmission } from "@/lib/submit/document";
import { type EditorPrices, pricesFor, type SubmitDraft, titleOf } from "@/lib/submit/editor";
import { makeShareLink, sendForListing, type StandIn, standInFrom } from "@/lib/submit/send";
import { reducedMotion } from "@/lib/motion";
import { SUPABASE } from "@/lib/supabase/client";
import { ActionsBar, FlowName, StepFrom } from "./controls";
import { barFrame, type EmbeddedClub, type Step, stepFrame } from "./editorFrame";
import { liftIntoSheet } from "./liftCard";
import { SentForListing } from "./SentForListing";
import { hasAttributeError, StepAttributes } from "./StepAttributes";
import { StepNameShare } from "./StepNameShare";
import { StepPlayStyles } from "./StepPlayStyles";
import { StepStart } from "./StepStart";
import { useClubTarget } from "./useClubTarget";
import { useSaveDraft } from "./useSaveDraft";
import { photoFromFile } from "./photoFile";

// Submit a build (D-85 to D-90, D-99, D-100): four steps and "Sent for listing", all on /submit. On a phone the bottom
// nav stays on every step (except on phones 700 px tall or less, D-134 (9)); steps 1 to 3 dock their actions bar just
// above it (D-125 (2), ActionsBar). On the preview,
// ?state= opens each state Figma draws (start, attributes, attributes-error, playstyles, name, share, sent,
// send-failed), and ?send=fail / ?share=fail make the stand-in fail (src/lib/submit/send.ts).
const FAILED = "Couldn't send. Check your connection and try again.";
const TOAST_MS = 4000;
// Loading to success (#19): after a send goes through, the button's check draws in (--dur-base) and holds a beat before
// "Sent for listing" replaces the step.
const SENT_HOLD_MS = 450;
const today = () => new Date().toISOString().slice(0, 10);

// `preview`: the build shows drafts (SHOW_DRAFTS is read on the server; the browser bundle doesn't have it).
// `club`: the builder inside a club page (D-148), whose last step adds the build to it.
export function SubmitEditor({
  file,
  prices,
  initial,
  preview,
  club,
}: {
  file: ArchetypeFile;
  /** Each archetype's attribute prices, starts and caps (prices-fc27.json), for the AP counter and the value limits. */
  prices?: EditorPrices;
  initial: SubmitDraft;
  preview: boolean;
  club?: EmbeddedClub;
}) {
  const [step, setStep] = useState<Step>(1);
  // The step left by the last move, for the step line's roll (#9); a move from the keyboard doesn't roll.
  const [from, setFrom] = useState<{ step: number; still: boolean } | null>(null);
  const [draft, setDraft] = useState(initial);
  const [group, setGroup] = useState<PositionGroup>(() => file.archetypes.find((a) => a.id === initial.archetype)?.positionGroup ?? "attacker");
  const [active, setActive] = useState("PAC");
  const [open, setOpen] = useState<0 | 1 | null>(null);
  const [link, setLink] = useState<{ key: string; id: string } | null>(null);
  const [send, setSend] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [toast, setToast] = useState<{ id: number; message: string; tone: "success" | "danger" } | null>(null);
  const standIn = useRef<{ send: StandIn | null; share: StandIn | null }>({ send: null, share: null });
  const sheet = useRef<ShareSheetHandle>(null);
  const main = useRef<HTMLElement>(null);
  // The short link being made for a version of the build, so a second tap doesn't store it twice.
  const making = useRef<{ key: string; promise: Promise<string> } | null>(null);
  // The hold between a send going through and "Sent for listing", cleared if the editor goes away first.
  const sentHold = useRef<ReturnType<typeof setTimeout> | null>(null);

  const archetype = file.archetypes.find((a) => a.id === draft.archetype) ?? file.archetypes[0]!;
  const own = useMemo(() => pricesFor(prices, archetype.id), [prices, archetype.id]);
  const submission = useMemo(() => toSubmission(draft, file, today()), [draft, file]);
  const key = useMemo(() => JSON.stringify(submission.document), [submission]);
  const shareId = link?.key === key ? link.id : null;
  // The build's photo (D-150): kept with the draft, so My builds and club pages show it; none is the mannequin.
  const picture = draft.photo ?? null;
  // Links and listing need the database (D-99); with none (the live site until Supabase is set up) they are left out
  // rather than failing, and the card prints the site's address. The preview has its stand-in.
  const stored = Boolean(SUPABASE) || preview;
  const cards = useMemo(() => submitShareCards(draft, file, { link: shareId, picture, stored }), [draft, file, shareId, picture, stored]);
  const change = (next: Partial<SubmitDraft> | ((d: SubmitDraft) => SubmitDraft)) =>
    setDraft((d) => (typeof next === "function" ? next(d) : { ...d, ...next }));
  // Save to My builds, and a build opened from it (D-146).
  const { editing, save, forget } = useSaveDraft({
    draft,
    onOpen: (saved) => {
      setDraft(saved);
      setGroup(file.archetypes.find((a) => a.id === saved.archetype)?.positionGroup ?? "attacker");
    },
    onToast: (message, tone) => setToast({ id: Date.now(), message, tone }),
  });
  // A new build for a club page (D-147, /create?club=<id>): Add to <club> on the last step.
  const target = useClubTarget({ draft, file, preview, editing, embedded: club, onToast: (message, tone) => setToast({ id: Date.now(), message, tone }) });

  /** One of Figma's states, opened from the address on the preview (?state=). */
  const openState = (state: string | null) => {
    if (state === "attributes" || state === "attributes-error") {
      setStep(2);
      setActive("SHO");
      if (state === "attributes-error") change((d) => ({ ...d, attributes: d.attributes.map((a) => (a.name === "Finishing" ? { ...a, value: 100 } : a)) }));
      else
        requestAnimationFrame(() => {
          // Figma 399:3121 draws Finishing being typed in: focused, the caret after "92".
          const input = document.getElementById("attr-finishing") as HTMLInputElement | null;
          input?.focus({ preventScroll: true });
          input?.setSelectionRange(input.value.length, input.value.length);
        });
    } else if (state === "playstyles") {
      setStep(3);
      setOpen(1);
    } else if (state === "name" || state === "share" || state === "send-failed") {
      setStep(4);
      if (state === "send-failed") setSend("failed");
      if (state === "share") requestAnimationFrame(() => sheet.current?.open(null));
    } else if (state === "sent") setStep("sent");
  };
  const openStateOnce = useRef(openState);

  // The preview's stand-in and its sample states, read once from the address.
  useEffect(() => {
    const where = { drafts: preview, config: SUPABASE, search: window.location.search };
    standIn.current = { send: standInFrom(where, "send"), share: standInFrom(where, "share") };
    if (preview) openStateOnce.current(new URLSearchParams(window.location.search).get("state"));
  }, [preview]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);

  // A new step starts at the top, with focus on its heading for screen readers. `e` is the tap or click that moved it
  // (none, or detail 0 for Enter and Space: the step line then changes without its roll).
  const go = (next: Step, e?: MouseEvent) => {
    setFrom(typeof step === "number" && typeof next === "number" ? { step, still: !e || e.detail === 0 } : null);
    setStep(next);
    setOpen(null);
    requestAnimationFrame(() => {
      if (club) main.current?.scrollIntoView({ block: "start" });
      else window.scrollTo(0, 0);
      main.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    });
  };

  /** The build's short link, made once per version of the build (D-99 (2)); throws when it can't be made. */
  const makeLink = async (): Promise<string> => {
    if (submission.problems.length > 0) throw new Error(submission.problems.map((p) => `${p.path}: ${p.message}`).join("; "));
    if (shareId) return `https://${SITE_DOMAIN}/b/${shareId}`;
    if (making.current?.key !== key) {
      const promise = makeShareLink(submission.document, { config: SUPABASE, standIn: standIn.current.share }).then((id) => {
        setLink({ key, id });
        return id;
      });
      // A failed try is forgotten, so the next tap tries again.
      promise.catch(() => {
        if (making.current?.promise === promise) making.current = null;
      });
      making.current = { key, promise };
    }
    return `https://${SITE_DOMAIN}/b/${await making.current.promise}`;
  };
  /** The same, for the page's Copy link: null, with the red toast, when it can't be made. */
  const resolveLink = async (): Promise<string | null> => {
    try {
      return await makeLink();
    } catch (error) {
      console.warn("Share link wasn't made", error);
      setToast({ id: Date.now(), message: FAILED, tone: "danger" });
      return null;
    }
  };
  // The link starts being made as the sheet opens; a failure shows only when the sheet asks for it (its own toast,
  // since a page toast sits under the open sheet).
  // From the keyboard (a click with detail 0) the sheet appears at once (D-120 (2)).
  const share = (from: HTMLElement | null, byKey = false) => {
    sheet.current?.open(from, byKey);
    if (stored) makeLink().catch((error) => console.warn("Share link wasn't made", error));
  };
  // Fan cards (#2): Your card opens the sheet like Share card, and a pointer's tap lifts the card into it.
  // The sheet's reset to the card's front (setCard(0)) is committed first, so the lift measures and copies that card.
  const lift = (button: HTMLElement, card: HTMLElement, e: MouseEvent) => {
    flushSync(() => share(button, e.detail === 0));
    if (e.detail !== 0 && !reducedMotion()) liftIntoSheet(card);
  };
  const copy = async (): Promise<boolean> => {
    const url = await resolveLink();
    if (!url) return false;
    try {
      await navigator.clipboard.writeText(url);
      setToast({ id: Date.now(), message: COPIED, tone: "success" });
      return true;
    } catch {
      // The clipboard was refused: nothing changes.
      return false;
    }
  };
  const sendIt = async (): Promise<boolean> => {
    if (send === "sending" || send === "sent") return true;
    setSend("sending");
    try {
      if (submission.problems.length > 0) throw new Error(submission.problems.map((p) => `${p.path}: ${p.message}`).join("; "));
      await sendForListing(submission.document, { config: SUPABASE, standIn: standIn.current.send });
      setSend("sent");
      sentHold.current = setTimeout(
        () => {
          sentHold.current = null;
          setSend("idle");
          go("sent");
        },
        reducedMotion() ? 150 : SENT_HOLD_MS,
      );
      return true;
    } catch (error) {
      console.warn("Send for listing didn't go through", error);
      setSend("failed");
      return false;
    }
  };
  // A picked picture is made small here and kept with the build; Remove goes back to the mannequin (File drop, #27).
  const setPictureFile = async (f: File | null) => {
    if (!f) return change({ photo: undefined });
    const made = await photoFromFile(f);
    if (made.ok) change({ photo: made.photo });
    else setToast({ id: Date.now(), message: made.message, tone: "danger" });
  };
  useEffect(
    () => () => {
      if (sentHold.current) clearTimeout(sentHold.current);
    },
    [],
  );
  const another = () => {
    setDraft(initial);
    setGroup(file.archetypes.find((a) => a.id === initial.archetype)?.positionGroup ?? "attacker");
    setLink(null);
    making.current = null;
    setSend("idle");
    forget();
    go(1);
  };

  const wide = step === 2 || step === 3;
  // Inside a club page the builder is a section of that page's main.
  const Root = club ? "section" : "main";
  // On a short phone the bottom nav steps aside while a step has Back (2 and 3; BottomNav, audit #16).
  useEffect(() => {
    const root = document.documentElement;
    if (wide) root.dataset.navAside = "";
    else delete root.dataset.navAside;
    return () => {
      delete root.dataset.navAside;
    };
  }, [wide]);
  return (
    <Root ref={main} data-testid="submit" data-step={step} className="flex scroll-mt-20 flex-col">
      <div className={`flex flex-col ${stepFrame(step, Boolean(club))}`}>
        <FlowName.Provider value={target.club && !club ? `For ${target.club.name}` : editing ? "Edit build" : "New build"}>
          <StepFrom.Provider value={from}>
            {step === 1 && <StepStart file={file} prices={prices} draft={draft} group={group} onGroup={setGroup} onChange={change} />}
            {step === 2 && <StepAttributes draft={draft} archetype={archetype} prices={own} active={active} onActive={setActive} onChange={change} />}
            {step === 3 && <StepPlayStyles draft={draft} archetype={archetype} open={open} onOpen={setOpen} onChange={change} />}
            {step === 4 && (
              <StepNameShare
                draft={draft}
                cards={cards}
                picture={picture}
                sending={send === "sending"}
                sent={send === "sent"}
                failed={send === "failed"}
                onChange={change}
                onPicture={setPictureFile}
                onShare={share}
                onLift={lift}
                onCopy={copy}
                onSend={sendIt}
                stored={stored}
                onSave={club ? undefined : save}
                editing={editing !== null}
                club={target.club && { name: target.club.name, adding: target.adding, onAdd: target.add }}
              />
            )}
            {step === "sent" && <SentForListing onShare={share} onAnother={another} />}
          </StepFrom.Provider>
        </FlowName.Provider>
      </div>
      {typeof step === "number" && step < 4 && (
        <div className={barFrame(Boolean(club))}>
          {step === 1 && <ActionsBar next={{ label: "Attributes", onPress: (e) => go(2, e) }} nextWidth="tablet:w-70 desktop:w-80" gap="tablet:pt-8 desktop:pt-10" />}
          {step === 2 && <ActionsBar back={(e) => go(1, e)} next={{ label: "PlayStyles", onPress: (e) => go(3, e), disabled: hasAttributeError(draft, own) }} />}
          {step === 3 && <ActionsBar back={(e) => go(2, e)} next={{ label: "Review", onPress: (e) => go(4, e) }} />}
        </div>
      )}
      {/* Step 4 can go back to change a value (combined audit, 4 Dec); not pinned, so the card and its buttons keep the screen. */}
      {step === 4 && (
        <div className={barFrame(Boolean(club)).replace("sticky bottom-0 z-10 ", "")}>
          <ActionsBar back={(e) => go(3, e)} gap="tablet:pt-8" />
        </div>
      )}
      <ShareSheet ref={sheet} title={titleOf(draft, archetype)} share={cards} linkUrl={stored ? makeLink : undefined} linkFailed={FAILED} noLink={!stored} />
      <Toast id={toast?.id} message={toast?.message ?? null} tone={toast?.tone} />
    </Root>
  );
}
