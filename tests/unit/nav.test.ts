import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { FOOTER_LINKS, footerLinks, isCurrent, navSections, SECTIONS } from "@/lib/nav";

// The bottom nav (phone) and the top bar nav (tablet, desktop) mark one section as current (Figma 282:521, 205:407).
describe("nav", () => {
  it("lists the five bottom-nav sections in the design's order", () => {
    expect(SECTIONS.map((s) => s.label)).toEqual(["Home", "Faces", "Builds", "Changelog", "Submit"]);
  });

  it("lists the footer links in the design's order", () => {
    expect(FOOTER_LINKS.map((l) => l.label)).toEqual(["About", "Changelog", "Submit", "Takedown"]);
  });

  // Audit #2 (29 Nov): probuilds.club linked to Faces, Builds, Submit and Search, which are built on the preview only.
  it("links only to pages the live site builds, and to every section on the preview", () => {
    // Faces, Builds and Submit launched with D-144: the live site links to every section now.
    expect(navSections(false).map((s) => s.label)).toEqual(["Home", "Faces", "Builds", "Changelog", "Submit"]);
    expect(footerLinks(false).map((l) => l.label)).toEqual(["About", "Changelog", "Submit", "Takedown"]);
    expect(navSections(true)).toEqual(SECTIONS);
    expect(footerLinks(true)).toEqual(FOOTER_LINKS);
    // Each live link has a page.tsx (built everywhere), not only a page.preview.tsx.
    const app = join(process.cwd(), "src", "app");
    for (const { href } of [...navSections(false), ...footerLinks(false)]) {
      expect(existsSync(join(app, href, "page.tsx")), href).toBe(true);
    }
  });

  it("marks Home only on the home page", () => {
    expect(isCurrent("/", "/")).toBe(true);
    expect(isCurrent("/", "/faces")).toBe(false);
  });

  it("marks a section on its own page and the pages under it, with or without a trailing slash", () => {
    expect(isCurrent("/builds", "/builds")).toBe(true);
    expect(isCurrent("/builds", "/builds/")).toBe(true);
    expect(isCurrent("/builds", "/builds/finisher/meta-finisher")).toBe(true);
  });

  it("doesn't mark a section whose name merely starts the path", () => {
    expect(isCurrent("/faces", "/faces-requests")).toBe(false);
    expect(isCurrent("/faces", "/about")).toBe(false);
  });
});
