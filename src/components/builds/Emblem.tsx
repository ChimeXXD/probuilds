import type { CSSProperties } from "react";

// An archetype's emblem (D-106), the Figma emblem art in public/art/archetypes, in the current text colour: cream on
// the dark page, ink in light mode. On the page it is a <use> of the emblem sprite, like <Icon> (D-128: masks blinked
// on iPhones during a page change). The share cards keep the mask (`mask`): "Save images" copies the card into a
// picture, and a mask's file is carried into it where a sprite reference is not.
export function Emblem({ id, className = "", style, mask = false }: { id: string; className?: string; style?: CSSProperties; mask?: boolean }) {
  if (mask) {
    return (
      <span
        aria-hidden="true"
        className={`icon-mask text-text-primary ${className}`}
        style={{ "--icon": `url(/art/archetypes/${id}.svg)`, ...style } as CSSProperties}
      />
    );
  }
  return (
    <svg aria-hidden="true" focusable="false" className={`icon inline-block shrink-0 text-text-primary ${className}`} style={style}>
      <use href={`/art/archetypes/sprite.svg#${id}`} />
    </svg>
  );
}
