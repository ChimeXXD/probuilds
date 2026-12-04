// A club's crest (D-147): its logo filling a square tile with soft corners, or, with no logo, its initials in the
// display face on the accent ("Protégé FC" → "PF"). The logo is drawn edge to edge (Chime, 3 Dec: the Protégé crest
// "is not aligned properly to the frame"): a square picture with its own background, like an Instagram profile
// picture, is the tile itself, with no second frame or gap around it. Uploads are made square (logoFile.ts), so
// `cover` crops nothing; a transparent logo shows the raised surface through it. Four sizes.
const SIZES = {
  small: "size-12 rounded-md type-h4",
  medium: "size-20 rounded-lg type-h3",
  large: "size-24 rounded-xl type-h2 tablet:size-32",
  hero: "size-18 rounded-lg type-h2 tablet:size-24 tablet:rounded-xl tablet:type-h1 desktop:size-28",
} as const;

/** "Protégé FC" → "PF"; "Lagos" → "LA"; up to two letters. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return (words[0]![0]! + words[1]![0]!).toUpperCase();
}

export function ClubCrest({ name, logo, size = "medium", className = "" }: { name: string; logo: string; size?: keyof typeof SIZES; className?: string }) {
  return (
    <span
      data-testid="club-crest"
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${SIZES[size]} ${logo ? "bg-bg-raised" : "bg-accent-fill text-accent-on-fill"} ${className}`}
    >
      {logo ? (
        // A data: URL drawn by the browser (logoFile.ts); next/image adds nothing for it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="size-full object-cover" />
      ) : initials(name) ? (
        <span className="leading-none">{initials(name)}</span>
      ) : (
        // No name yet: a plain crest outline, not a "?" (combined audit, 4 Dec).
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" className="size-1/2 opacity-70">
          <path d="M12 3 4.5 5.5v6c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5v-6L12 3Z" />
        </svg>
      )}
      {/* The edge sits on top of the picture, so a dark logo still has a visible rim on a dark page. */}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-border-subtle ring-inset" />
    </span>
  );
}
