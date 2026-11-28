import type { IconName } from "@/lib/icons";

export type { IconName };

/**
 * A Figma icon, drawn in the current text colour. Decorative: the control carries the label. It is a <use> of the
 * icon sprite (scripts/build-sprites.mjs), not a CSS mask: iPhone browsers left masked icons blank for the whole page
 * change, top bar and nav included (Chime's recording, 28 Nov, D-128), and an inline SVG paints like text.
 */
export function Icon({ name, size }: { name: IconName; size: 14 | 16 | 18 | 20 | 22 | 24 | 28 | 32 | 40 | 56 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} className="icon inline-block shrink-0">
      <use href={`/icons/sprite.svg#${name}`} />
    </svg>
  );
}
