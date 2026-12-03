"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shell/Icon";
import { ButtonLabel, buttonClass } from "@/components/ui/Button";
import { checkFields, createClub, fetchOwnedClub, setClubLogo } from "@/lib/create/clubs";
import type { Demo } from "@/lib/create/demo";
import { readOwned, writeOwned } from "@/lib/create/local";
import { parseEditHash, upsertOwned } from "@/lib/create/owned";
import { ClubCrest } from "./ClubCrest";
import { ClubForm, type ClubDetails } from "./ClubForm";
import { LoadDemo } from "./LoadDemo";
import { useClubOptions } from "./useClubOptions";
import { useOwnedClubs } from "./useCreateStore";
import { useToast } from "./useToast";

// Create → Club pages (D-146, D-147): the club pages this device owns, each a card with its crest that opens the page
// itself (/c/<slug>), where the owner adds builds and edits it. New club page asks for the crest, name and note, makes
// the page and opens it. An edit link (/create/clubs#edit=<id>.<key>) opened on another device adds the page here and
// opens it. With none yet, the three steps of how it works.
// TODO(Chime): Figma has no Club pages frame; it uses the site's cards, surfaces and type.
const STEPS = [
  { title: "Make the page", text: "Your club's name, a note, and your logo if you like." },
  { title: "Add builds", text: "Make new ones for the club, or add builds you saved." },
  { title: "Send the link", text: "Only people with the members' link can open the page." },
];

export function ClubPages({ preview, demo = null }: { preview: boolean; demo?: Demo | null }) {
  const router = useRouter();
  const options = useClubOptions(preview);
  const owned = useOwnedClubs();
  const { say, toast } = useToast();
  const sayRef = useRef(say);
  const [making, setMaking] = useState(false);
  const [busy, setBusy] = useState(false);

  // An edit link opened on this device: check it with the database, keep the page here and open it. Also when it's
  // pasted into this tab's address bar (only the hash changes, so the page doesn't reload).
  useEffect(() => {
    if (!options) return;
    const take = () => {
      const link = parseEditHash(window.location.hash);
      if (!link) return;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      void fetchOwnedClub(link.id, link.key, options)
        .then((page) => {
          if (!page) return sayRef.current("That edit link doesn't work. The page may have been deleted.", "danger");
          const known = readOwned().find((c) => c.id === link.id);
          writeOwned(upsertOwned(readOwned(), { id: link.id, key: link.key, slug: page.slug, name: page.name, logo: page.logo, count: page.builds.length, addedAt: new Date().toISOString(), sources: known?.sources ?? [] }));
          router.push(`/c/${page.slug}`);
        })
        .catch(() => sayRef.current("That edit link didn't load. Check your connection and try again.", "danger"));
    };
    take();
    window.addEventListener("hashchange", take);
    return () => window.removeEventListener("hashchange", take);
  }, [options, router]);

  const make = async (d: ClubDetails) => {
    if (!options) return;
    const problem = checkFields({ ...d, builds: [] });
    if (problem) return say(problem, "danger");
    setBusy(true);
    try {
      const made = await createClub({ name: d.name, note: d.note, builds: [] }, options);
      writeOwned(upsertOwned(readOwned(), { ...made, name: d.name.trim(), logo: "", count: 0, addedAt: new Date().toISOString(), sources: [] }));
      if (d.logo) {
        try {
          await setClubLogo(made.id, made.key, d.logo, options);
        } catch (error) {
          console.warn("Logo didn't save", error);
        }
      }
      router.push(`/c/${made.slug}?made=1`);
    } catch (error) {
      console.warn("Club page wasn't made", error);
      say("Couldn't make the page. Check your connection and try again.", "danger");
      setBusy(false);
    }
  };

  return (
    <main data-testid="club-pages" className="mx-auto flex w-full flex-col gap-8 px-5 pt-10 pb-16 tablet:px-10 tablet:pt-16 tablet:pb-30 desktop:max-w-(--layout-content-max) desktop:px-0">
      <header className="flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between tablet:gap-8">
        <div className="flex max-w-160 flex-col gap-2">
          <h1 className="type-h1 text-text-primary">Club pages</h1>
          <p className="type-body-lg text-text-secondary">A private page of builds for your club, with your crest. Only members with the link can open it.</p>
        </div>
        {!making && (
          <button type="button" data-testid="new-club" disabled={!options} className={buttonClass("primary", "w-full shrink-0 tablet:w-60")} onClick={() => setMaking(true)}>
            <ButtonLabel icon="plus" iconSide="left">
              New club page
            </ButtonLabel>
          </button>
        )}
      </header>

      {demo && !making && !owned?.some((c) => c.id === demo.id) && <LoadDemo demo={demo} onToast={say} />}

      {making && <ClubForm testId="new-club-form" title="New club page" submit="Make the page" initial={{ name: "", note: "", logo: "" }} busy={busy} onSubmit={make} onCancel={() => setMaking(false)} onToast={say} />}

      {owned === null || !options ? (
        <div aria-busy="true" className="min-h-40" />
      ) : owned.length === 0 ? (
        !making && (
          <section data-testid="club-pages-empty" aria-labelledby="how-clubs" className="flex flex-col gap-5 rounded-xl border border-border-subtle bg-bg-surface p-5 tablet:p-8">
            <h2 id="how-clubs" className="type-h3 text-text-primary">
              How it works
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
        )
      ) : (
        <section aria-labelledby="your-clubs" className="flex flex-col gap-3">
          <h2 id="your-clubs" className="type-h4 text-text-primary">
            Your pages <span className="type-caption text-text-muted tabular-nums">{owned.length}</span>
          </h2>
          <ul className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3">
            {owned.map((club) => (
              <li key={club.id}>
                <Link href={`/c/${club.slug}`} data-testid="owned-club" className="group flex items-center gap-4 rounded-lg border border-border-subtle bg-bg-surface p-4 transition-colors hover:border-border-strong">
                  <ClubCrest name={club.name} logo={club.logo ?? ""} size="medium" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="type-h4 truncate text-text-primary uppercase">{club.name}</span>
                    <span className="type-caption text-text-secondary">{club.count === undefined ? "Open to see its builds" : `${club.count} ${club.count === 1 ? "build" : "builds"}`}</span>
                  </span>
                  <span className="flex text-text-secondary transition-transform group-hover:translate-x-0.5">
                    <Icon name="chevron-right" size={20} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {toast}
    </main>
  );
}
