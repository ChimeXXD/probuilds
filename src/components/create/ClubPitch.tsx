import Link from "next/link";
import { Emblem } from "@/components/builds/Emblem";

// The club's builds on a pitch (Chime, 3 Dec: "way generic"; Mobbin: MLS's roster pitch and FotMob's line-ups): each
// build stands on its first position, attacking upwards, as its archetype's emblem with the position and name under
// it; a tap opens the build. Builds on the same spot stand side by side. Our own drawing of a pitch's lines (no game
// art), in the border colour on the card surface, with faint mowing stripes.
export interface PitchSpot {
  index: number;
  position: string;
  archetype: string;
  title: string;
  href: string;
}

// Where each position's badge is centred, in % of the pitch's width and height (2:3, our goal at the bottom). Lines
// stand at least 13 % apart, so a badge's position and name (40 px under it) clear the next line's badge.
const SPOTS: Record<string, [number, number]> = {
  ST: [50, 8],
  LW: [17, 13],
  RW: [83, 13],
  CF: [50, 19],
  CAM: [50, 31],
  LM: [14, 37],
  RM: [86, 37],
  CM: [50, 44],
  CDM: [50, 56],
  LWB: [14, 54],
  RWB: [86, 54],
  LB: [16, 68],
  RB: [84, 68],
  CB: [50, 71],
  GK: [50, 86],
};

/** Each build's place: its first position's spot, spread 24 % apart when several builds share it. */
export function placeSpots(spots: readonly PitchSpot[]): (PitchSpot & { x: number; y: number })[] {
  const groups = new Map<string, PitchSpot[]>();
  for (const s of spots) groups.set(s.position in SPOTS ? s.position : "CM", [...(groups.get(s.position in SPOTS ? s.position : "CM") ?? []), s]);
  return [...groups.entries()].flatMap(([pos, group]) => {
    const [x, y] = SPOTS[pos]!;
    const gap = Math.min(26, 70 / group.length);
    return group.map((s, i) => ({ ...s, x: Math.max(10, Math.min(90, x + (i - (group.length - 1) / 2) * gap)), y }));
  });
}

export function ClubPitch({ spots }: { spots: readonly PitchSpot[] }) {
  return (
    <figure data-testid="club-pitch" aria-label="The builds on a pitch" className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-border-subtle bg-bg-surface">
      <svg aria-hidden="true" viewBox="0 0 300 450" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x="0" y={i * 50} width="300" height="25" className="fill-border-subtle" opacity="0.22" />
        ))}
        <g fill="none" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="stroke-border-strong" opacity="0.7">
          <rect x="14" y="14" width="272" height="422" rx="4" />
          <line x1="14" y1="225" x2="286" y2="225" />
          <circle cx="150" cy="225" r="38" />
          <rect x="76" y="14" width="148" height="62" />
          <rect x="118" y="14" width="64" height="24" />
          <path d="M122 76 A34 34 0 0 0 178 76" />
          <rect x="76" y="374" width="148" height="62" />
          <rect x="118" y="412" width="64" height="24" />
          <path d="M122 374 A34 34 0 0 1 178 374" />
        </g>
        <circle cx="150" cy="225" r="2.5" className="fill-border-strong" />
      </svg>
      <ul className="absolute inset-0">
        {placeSpots(spots).map((s) => (
          // Anchored at the badge's centre (18 px + the link's 4 px padding), so the labels hang below the spot.
          <li key={s.index} className="absolute w-20 -translate-x-1/2 -translate-y-[22px] desktop:w-24" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <Link
              href={s.href}
              prefetch={false}
              data-testid="pitch-spot"
              className="group flex flex-col items-center gap-0.5 rounded-md p-1 text-center outline-offset-2"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-bg-page ring-[1.5px] ring-border-strong transition-[scale,box-shadow] duration-(--dur-fast) ease-(--ease-out) group-hover:ring-text-primary group-active:scale-95 motion-reduce:group-active:scale-100">
                <Emblem id={s.archetype} className="size-6" />
              </span>
              <span className="type-caption rounded-xs bg-bg-page px-1.5 text-text-primary ring-1 ring-border-subtle">{s.position}</span>
              <span className="type-caption w-full truncate leading-tight text-text-secondary">{s.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </figure>
  );
}
