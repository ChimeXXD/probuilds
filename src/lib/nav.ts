// The site's sections, in the order the Figma bottom nav (282:521) and footer (205:434) show them.
// The tablet and desktop top bar shows the same sections without Home (the logo is the way home).

import type { IconName } from "./icons";

export interface Section {
  href: string;
  label: string;
  icon: IconName;
  /** Built on the preview only for now (a page.preview.tsx): probuilds.club leaves the link out (audit #2). */
  preview?: true;
}

export const SECTIONS: readonly Section[] = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/faces", label: "Faces", icon: "faces" },
  { href: "/builds", label: "Builds", icon: "builds" },
  { href: "/changelog", label: "Changelog", icon: "changelog" },
  { href: "/create", label: "Create", icon: "submit" },
];

export const FOOTER_LINKS: readonly { href: string; label: string; preview?: true }[] = [
  { href: "/about", label: "About" },
  { href: "/changelog", label: "Changelog" },
  { href: "/create", label: "Create" },
  { href: "/takedown", label: "Takedown" },
];

// What a build links to: the preview (drafts) has every page; probuilds.club only the ones it builds, so no link there
// leads to a 404 until the preview-only pages launch (audit #2, 29 Nov). Faces, Builds, Submit and Search launched with
// D-144; the `preview` flag stays for a section built on the preview first.
export const navSections = (drafts: boolean) => SECTIONS.filter((s) => drafts || !s.preview);
export const footerLinks = (drafts: boolean) => FOOTER_LINKS.filter((l) => drafts || !l.preview);

/** True when `pathname` is the section at `href` or a page under it. Home matches the home page only. */
export function isCurrent(href: string, pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}
