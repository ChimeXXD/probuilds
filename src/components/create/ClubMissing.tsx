import Link from "next/link";
import { Icon } from "@/components/shell/Icon";
import { buttonClass } from "@/components/ui/Button";

// A club link that doesn't load (D-146): laid out as "This build link doesn't work" (SharedBuildMissing, Figma
// 440:8514), worded for a club page: it may have been deleted, or its owner made a new link.
export function ClubMissing() {
  return (
    <main
      data-testid="club-missing-page"
      className="mx-auto grid w-full gap-6 px-5 pt-10 pb-16 tablet:grid-cols-[minmax(0,1fr)_370px] tablet:items-center tablet:gap-14 tablet:px-10 tablet:pt-18 tablet:pb-12 desktop:max-w-(--layout-content-max) desktop:grid-cols-[minmax(0,1fr)_520px] desktop:px-0"
    >
      <div className="flex flex-col items-center gap-3.5 rounded-[20px] bg-bg-surface px-5 py-7 tablet:order-2">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export; the ProBuilds face, faded (opacity 55 %) */}
        <img src="/art/probuilds-face.svg" alt="" width={150} height={150} className="size-[150px] rounded-[20px] opacity-55 desktop:size-50" />
        <p className="flex items-center gap-2">
          <span className="flex text-text-muted">
            <Icon name="info" size={18} />
          </span>
          <span className="type-label text-text-secondary">Club page not found</span>
        </p>
      </div>
      <div className="tablet:order-1">
        <h1 className="type-h1 text-text-primary uppercase">This club link doesn&apos;t work</h1>
        <p className="type-body-lg mt-2.5 text-text-secondary">
          The page may have been deleted, or its owner made a new link. Ask your club for the latest one.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/builds" className={buttonClass("primary", "min-w-0 flex-1 whitespace-nowrap")}>
            Browse builds
          </Link>
          <Link href="/create" className={buttonClass("secondary", "min-w-0 flex-1 whitespace-nowrap")}>
            Make your own
          </Link>
        </div>
      </div>
    </main>
  );
}
