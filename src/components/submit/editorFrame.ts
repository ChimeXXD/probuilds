import type { SubmitDraft } from "@/lib/submit/editor";

// The builder's frame around each step (D-85 to D-90): page gutters and the space above and below each step. Inside a
// club page (D-148) the page already has its gutters, so the builder keeps only its steps' own spacing.
export type Step = 1 | 2 | 3 | 4 | "sent";
const GUTTERS = "px-5 tablet:px-10 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0";

export function stepFrame(step: Step, embedded: boolean): string {
  if (embedded) return step === 4 || step === "sent" ? "pt-6 pb-8" : "pt-6 pb-8 tablet:pb-0";
  const wide = step === 2 || step === 3;
  const space =
    step === "sent"
      ? "pt-14 pb-12 tablet:pt-18 tablet:pb-30"
      : wide
        ? `pb-6 tablet:pt-16 ${step === 3 ? "tablet:pb-6 desktop:pb-0" : "tablet:pb-0"}`
        : step === 4
          ? "pt-10 pb-8 tablet:pt-16 tablet:pb-30"
          : "pt-10 pb-8 tablet:pt-16 tablet:pb-0";
  return `${GUTTERS} ${space}`;
}

/** The actions bar's wrapper: sticky on a phone (a child of the whole step, so it can stick), static from tablet up. */
export const barFrame = (embedded: boolean) =>
  embedded ? "sticky bottom-0 z-10 tablet:static tablet:pb-10" : "sticky bottom-0 z-10 tablet:static tablet:px-10 tablet:pb-30 desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:px-0";

/** A builder inside a club page (D-148): the club's name, and what Add to <club> does with the finished draft. */
export interface EmbeddedClub {
  name: string;
  /** Resolves true when the build is on the page (the club page then closes the builder). */
  onAdd: (draft: SubmitDraft) => Promise<boolean>;
}
