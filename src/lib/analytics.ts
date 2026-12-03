// Visitor counting with GoatCounter, hosted (D-27): page views, referrers and two events, with no cookies and no
// personal data. It is off until the site has a GoatCounter account: set NEXT_PUBLIC_GOATCOUNTER_CODE to the account's
// code (the "probuilds" in probuilds.goatcounter.com) on Cloudflare Pages, Production only, and rebuild. The preview and
// CI have no code, so they count nothing and load nothing from another site.

type Env = Record<string, string | undefined>;

declare global {
  interface Window {
    goatcounter?: { count?: (vars: { path: string; title: string; event: boolean }) => void };
  }
}

/** The account code, or null when counting is off. Only a plain code is taken, so the setting can't point elsewhere. */
export function goatcounterCode(env: Env = process.env): string | null {
  const code = env.NEXT_PUBLIC_GOATCOUNTER_CODE?.trim() ?? "";
  return /^[a-z0-9][a-z0-9-]{0,62}$/.test(code) ? code : null;
}

/** GoatCounter's own script, and where it sends counts. */
export function goatcounterScript(code: string): { src: string; endpoint: string } {
  return { src: "https://gc.zgo.at/count.js", endpoint: `https://${code}.goatcounter.com/count` };
}

/** Next inlines NEXT_PUBLIC_ settings at build time, so read it by its full name here. */
export const GOATCOUNTER_CODE = goatcounterCode({ NEXT_PUBLIC_GOATCOUNTER_CODE: process.env.NEXT_PUBLIC_GOATCOUNTER_CODE });

/**
 * Counts one event, e.g. "recipe-finished/<face>" or "face-to-build/<face>" (D-27's two). Does nothing when counting is
 * off, the script hasn't loaded yet, or a blocker stopped it.
 */
export function countEvent(name: string): void {
  if (typeof window === "undefined") return;
  window.goatcounter?.count?.({ path: name, title: name, event: true });
}
