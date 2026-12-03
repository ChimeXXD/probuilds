"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { Demo } from "@/lib/create/demo";
import { seedDemo } from "@/lib/create/demo-seed";
import type { Say } from "./useToast";

// The preview's demo (D-148): a strip that loads Protégé FC's page (eleven builds) and two builds into My builds, and
// opens the page, or stays (`stay`, on My builds). ?demo=1 in the address loads it at once, for a link to present with.
export function LoadDemo({ demo, stay = false, onToast }: { demo: Demo; stay?: boolean; onToast: Say }) {
  const router = useRouter();
  const load = () => {
    if (!seedDemo(demo, window.localStorage)) return onToast("This browser didn't let us save. Private browsing can block it.", "danger");
    if (stay) onToast("Demo loaded: two builds here, and Protégé FC's page in Club pages.");
    else router.push(`/c/${demo.page.slug}`);
  };
  const once = useRef(load);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("demo")) return;
    window.history.replaceState(window.history.state, "", window.location.pathname);
    once.current();
  }, []);
  return (
    <div data-testid="load-demo" className="flex flex-col gap-3 rounded-lg border border-dashed border-border-strong p-4 tablet:flex-row tablet:items-center">
      <p className="type-body min-w-0 flex-1 text-text-secondary">
        <span className="type-label text-text-primary">Preview demo.</span> Protégé FC&apos;s page with eleven example builds, and two in My builds.
      </p>
      <button type="button" data-testid="load-demo-button" className={buttonClass("secondary", "w-full shrink-0 tablet:w-auto", "small")} onClick={load}>
        Load the demo
      </button>
    </div>
  );
}
