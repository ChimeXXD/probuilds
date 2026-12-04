"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { SmallChip } from "@/components/ui/SmallChip";
import type { ArchetypeFile, PositionGroup } from "@/lib/content/types";
import { addBuildToClub } from "@/lib/create/club-owner";
import type { Demo } from "@/lib/create/demo";
import { writeSaved } from "@/lib/create/local";
import type { OwnedClub } from "@/lib/create/owned";
import { duplicateSaved, newSavedId, removeSaved, type SavedBuild } from "@/lib/create/saved";
import { byLine, draftDocument, today } from "@/lib/create/views";
import { LoadDemo } from "./LoadDemo";
import { RowList } from "./BuildRow";
import { SavedBuildView } from "./SavedBuildView";
import { type SavedActions, SavedRow } from "./SavedRow";
import { useClubOptions } from "./useClubOptions";
import { useOwnedClubs, useSavedBuilds } from "./useCreateStore";
import { useToast } from "./useToast";

// Create → My builds (D-146, D-147; redesigned 3 Dec, Chime: "You did not do the My Builds section well"): the builds
// saved from the builder, in this browser only (no sign-up), newest first. A count, line chips (All, Forwards…) once
// there are builds in two lines, and the builds as one list of squad rows (SavedRow: share icon and More on each;
// Mobbin: NYT's Saved, Rodeo's My Saves). Tapping a build opens it (?b=<id>, SavedBuildView) with Share build.
// With none yet, how it works and New build.
// TODO(Chime): Figma has no My builds frame; built from the site's tokens, type, chips and buttons.
const STEPS = [
  { title: "Build it", text: "Pick the archetype, attributes and PlayStyles in New build." },
  { title: "Save it", text: "Tap Save to My builds on the last step. It stays on this device." },
  { title: "Use it", text: "Share its link, or put it on your club's page." },
];

export function MyBuilds({ file, preview, demo = null }: { file: ArchetypeFile; preview: boolean; demo?: Demo | null }) {
  const router = useRouter();
  const saved = useSavedBuilds();
  const clubs = useOwnedClubs() ?? [];
  const options = useClubOptions(preview);
  const { say, toast } = useToast();
  const [line, setLine] = useState<PositionGroup | "all">("all");
  const write = (list: SavedBuild[], message: string) => (writeSaved(list) ? say(message) : say("This browser didn't let us save. Private browsing can block it.", "danger"));

  const addToClub = async (b: SavedBuild, club: OwnedClub) => {
    const { document, ok } = draftDocument(b.draft, file, today());
    if (!ok) return say("Open this build and check it first.", "danger");
    if (!options) return;
    try {
      const result = await addBuildToClub(club, document, b.id, options);
      if (result.ok) return router.push(`/c/${result.page.slug}?added=1`);
      say(result.reason === "full" ? `${club.name}'s page is full: 20 builds.` : `${club.name}'s page didn't load.`, "danger");
    } catch (error) {
      console.warn("Build wasn't added to the club page", error);
      say("That didn't go through. Check your connection and try again.", "danger");
    }
  };

  const actionsFor = (b: SavedBuild, leave = false): SavedActions => ({
    onDuplicate: () => {
      if (!saved) return;
      const d = duplicateSaved(saved, b.id, { now: new Date().toISOString(), newId: newSavedId });
      if (d.ok) write(d.list, "Copy saved to My builds.");
      else say("My builds is full. Delete a build to make a copy.", "danger");
    },
    onDelete: () => {
      if (!saved) return;
      write(removeSaved(saved, b.id), "Build deleted.");
      if (leave) router.push("/create/builds");
    },
    onAddToClub: (club) => addToClub(b, club),
  });

  const open = useSearchParams().get("b");
  const opened = open && saved ? saved.find((b) => b.id === open) : undefined;
  if (open && saved === null) return <main aria-busy="true" className="min-h-[60vh]" />;
  if (opened)
    return (
      <>
        <SavedBuildView saved={opened} file={file} preview={preview} clubs={clubs} actions={actionsFor(opened, true)} />
        {toast}
      </>
    );

  const lines = saved ? byLine(saved, (b) => b.draft.archetype, file) : [];
  const shown = saved && line !== "all" ? (lines.find((l) => l.group === line)?.items.map((i) => i.item) ?? saved) : saved;

  return (
    <main data-testid="my-builds" className="mx-auto flex w-full flex-col gap-8 px-5 pt-10 pb-16 tablet:px-10 tablet:pt-16 tablet:pb-30 desktop:max-w-(--layout-content-max) desktop:px-0">
      <header className="flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between tablet:gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="type-h1 flex items-baseline gap-3 text-text-primary">
            My builds
            {saved && saved.length > 0 && <span className="sr-only">, </span>}
            {saved && saved.length > 0 && <span data-testid="my-builds-count" className="type-number-md text-text-muted tabular-nums">{saved.length}</span>}
          </h1>
          <p className="type-body-lg text-text-secondary">Saved on this device only. Clearing your browser&apos;s data removes them.</p>
        </div>
        <Link href="/create" data-testid="new-build" className={buttonClass("primary", "w-full shrink-0 tablet:w-60")}>
          <ButtonLabel icon="plus" iconSide="left">
            New build
          </ButtonLabel>
        </Link>
      </header>
      {demo && !saved?.some((b) => demo.saved.some((d) => d.id === b.id)) && <LoadDemo demo={demo} stay onToast={say} />}
      {saved === null ? (
        <div aria-busy="true" className="min-h-40" />
      ) : saved.length === 0 ? (
        <section data-testid="my-builds-empty" aria-labelledby="how-builds" className="flex flex-col gap-5 rounded-xl border border-border-subtle bg-bg-surface p-5 tablet:p-8">
          <h2 id="how-builds" className="type-h3 text-text-primary">
            No saved builds yet
          </h2>
          <ol className="grid grid-cols-1 gap-4 tablet:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3 tablet:flex-col">
                <span className="type-number-md flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-fill text-accent-on-fill">{i + 1}</span>
                <span className="flex flex-col gap-0.5">
                  <span className="type-label text-text-primary">{s.title}</span>
                  <span className="type-body text-text-secondary">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <div className="flex flex-col gap-5">
          {lines.length > 1 && (
            <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
              <SmallChip testId="my-builds-line" label={`All ${saved.length}`} pressed={line === "all"} onPress={() => setLine("all")} />
              {lines.map((l) => (
                <SmallChip key={l.group} testId="my-builds-line" label={`${l.label} ${l.items.length}`} pressed={line === l.group} onPress={() => setLine(l.group)} />
              ))}
            </div>
          )}
          {/* The rows' titles are h3s: the list's heading, for screen readers only (combined audit, 4 Dec: h1 to h3). */}
          <h2 className="sr-only">Saved builds</h2>
          <RowList label="Saved builds" testId="saved-list">
            {(shown ?? []).map((b) => (
              <SavedRow key={b.id} saved={b} file={file} preview={preview} clubs={clubs} actions={actionsFor(b)} />
            ))}
          </RowList>
        </div>
      )}
      {toast}
    </main>
  );
}
