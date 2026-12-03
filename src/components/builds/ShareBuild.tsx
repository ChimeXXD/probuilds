"use client";

import { useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { LevelsView } from "@/lib/build-level";
import { type ShareCardsView, shareCardsAtLevel } from "@/lib/share-cards";
import { useChosenLevel } from "./ChosenLevel";
import { ShareSheet, type ShareSheetHandle } from "./ShareSheet";
import { useLevelValues } from "./useLevelValues";

// The Build page's lime "Share build" button (Figma 298:3653) and its sheet (ShareSheet.tsx). The story cards show
// the level picked with the level switch (D-114 (3)), with the level guide's values there (D-153), so the saved
// images do too.
export function ShareBuild({ title, share, levels = null }: { title: string; share: ShareCardsView; levels?: LevelsView | null }) {
  const sheet = useRef<ShareSheetHandle>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const { level } = useChosenLevel();
  const figures = useLevelValues(levels);
  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="dialog" className={buttonClass("primary", "w-full")} onClick={(e) => sheet.current?.open(trigger.current, e.detail === 0)}>
        Share build
      </button>
      <ShareSheet ref={sheet} title={title} share={shareCardsAtLevel(share, level, figures.guided ? figures : undefined)} />
    </>
  );
}
