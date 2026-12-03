// A club's crest (D-147): its logo on a raised tile, or, with no logo, its initials in the display face on the
// accent ("Protégé FC" → "PF"). Square with soft corners, like the archetype emblems' tiles; three sizes.
const SIZES = {
  small: "size-12 rounded-md type-h4",
  medium: "size-20 rounded-lg type-h3",
  large: "size-24 rounded-xl type-h2 tablet:size-32",
} as const;

/** "Protégé FC" → "PF"; "Lagos" → "LA"; up to two letters. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return (words[0]![0]! + words[1]![0]!).toUpperCase();
}

export function ClubCrest({ name, logo, size = "medium" }: { name: string; logo: string; size?: keyof typeof SIZES }) {
  return (
    <span
      data-testid="club-crest"
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden ${SIZES[size]} ${logo ? "bg-bg-raised p-1.5 ring-1 ring-border-subtle ring-inset" : "bg-accent-fill text-accent-on-fill"}`}
    >
      {logo ? (
        // A data: URL drawn by the browser (logoFile.ts); next/image adds nothing for it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="size-full object-contain" />
      ) : (
        <span className="leading-none">{initials(name)}</span>
      )}
    </span>
  );
}
