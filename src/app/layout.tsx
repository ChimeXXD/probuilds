import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/shell/BottomNav";
import { PageBoundary } from "@/components/shell/PageBoundary";
import { PageMotion } from "@/components/shell/PageMotion";
import { PreviewBar } from "@/components/shell/PreviewBar";
import { ShellSymbols } from "@/components/shell/ShellSymbols";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { TopBar } from "@/components/shell/TopBar";
import { PageGround } from "@/components/ui/PageGround";
import { GOATCOUNTER_CODE, goatcounterScript } from "@/lib/analytics";
import { SHOW_DRAFTS } from "@/lib/drafts";
import { siteOrigin } from "@/lib/link-preview";
import { tokenColour } from "@/lib/og/tokens";
import { pageMeta, SITE_DESCRIPTION } from "@/lib/page-meta";
import { THEME_SCRIPT } from "@/lib/theme";
import { barlow, barlowCondensed } from "./fonts";
import "@/styles/globals.css";

// Every page has a description and a link preview (audit #4); a page sets its own with pageMeta. metadataBase makes
// the images' addresses absolute, which chat apps need. The tab and home screen icons are drawn at build time
// (app/icon.png, app/apple-icon.png; audit #5).
export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin(process.env)),
  ...pageMeta(null, SITE_DESCRIPTION),
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "64x64" }],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
  // The preview site (drafts) stays out of search results.
  ...(SHOW_DRAFTS ? { robots: { index: false, follow: false } } : {}),
};

// viewport-fit=cover lets the bottom nav sit above the iPhone's home indicator (env(safe-area-inset-bottom)).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // The browser's bar matches the page, dark by default (D-112).
  themeColor: tokenColour("bg-page"),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The inline script sets data-theme="light" before paint when the user picked light (D-112, D-114), so React's
    // render of <html> can differ from what it finds: suppressHydrationWarning covers that one attribute.
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable}`} suppressHydrationWarning>
      <head>
        {/* Our own constant, no user input. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Visitor counting (D-27), only once the site has a GoatCounter code; see src/lib/analytics.ts. */}
        {GOATCOUNTER_CODE && (
          <script data-goatcounter={goatcounterScript(GOATCOUNTER_CODE).endpoint} async src={goatcounterScript(GOATCOUNTER_CODE).src} />
        )}
      </head>
      <body className="flex min-h-dvh flex-col bg-bg-page text-text-primary">
        <ShellSymbols />
        {/* Skip link (audit #28): the first tab stop, shown when focused, past the top bar's eight to the page. */}
        <a
          href="#content"
          className="type-label sr-only z-50 rounded-sm bg-bg-raised px-4 py-3 text-text-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Skip to content
        </a>
        <PageGround />
        <TopBar drafts={SHOW_DRAFTS} />
        <PreviewBar />
        {/* PageMotion slides each new page in (a plain animation of this box, not a View Transition: Safari froze on
            those, 1 Dec). PageBoundary wakes only for a build card opening its build, so its picture and name can travel. */}
        <PageBoundary>
          <div id="content" tabIndex={-1} data-testid="page" className="flex-1 overflow-x-clip outline-none">
            {children}
          </div>
        </PageBoundary>
        <PageMotion />
        <SiteFooter drafts={SHOW_DRAFTS} />
        <BottomNav drafts={SHOW_DRAFTS} />
      </body>
    </html>
  );
}
