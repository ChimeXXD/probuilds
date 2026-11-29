/** The files in public/icons, each a Figma export, drawn by src/components/shell/Icon.tsx. */
export type IconName =
  | "home" | "faces" | "builds" | "changelog" | "submit" | "search"
  | "chevron-up" | "chevron-down" | "chevron-left" | "chevron-right" | "copy" | "external" | "check-circle" | "play" | "history"
  | "plus" | "close" | "share" | "warning" | "arrow-right" | "download" | "error" | "spinner" | "info"
  | "rotate-360" | "check" | "sun" | "moon" | "minus" | "arrow-left" | "star";

/**
 * The icons the top bar and bottom nav draw on every page. The page carries its own copy of these (ShellSymbols), so
 * they paint with the text instead of waiting for the sprite file, which on Slow 3G came 8 s after it (audit #7).
 */
export const SHELL_ICONS: readonly IconName[] = ["home", "faces", "builds", "changelog", "submit", "search", "sun", "moon"];
export const shellSymbolId = (name: IconName) => `shell-${name}`;
