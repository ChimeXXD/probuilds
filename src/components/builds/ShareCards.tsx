import type { ReactNode } from "react";
import { CardLogo } from "@/components/shell/CardLogo";
import type { ShareCardsView } from "@/lib/share-cards";
import { Emblem } from "./Emblem";
import { PlayStyleArt } from "./PlayStyleArt";

// The two story cards (Figma 316:888 "Overview" and 316:973 "Attributes", D-64), drawn at their own 360 × 640;
// FlipCard scales them into the share sheet as the two sides of one card (D-117, D-118).
// TODO(Chime): the cards' type isn't on text styles in Figma; built as drawn (sizes below). Label tracking is 6 %.
const CONDENSED = "font-display font-extrabold uppercase";
// Lime chips get a 1 px inside ring in accent/on-fill in light mode, as on the page (D-37, D-102 (5); 489:10199).
const LIME_RING = "light:ring-1 light:ring-accent-on-fill light:ring-inset";
const LABEL = "font-text text-[12px] leading-4 font-semibold tracking-[0.06em] text-text-muted uppercase";

type Overview = ShareCardsView["overview"];
type Attributes = ShareCardsView["attributes"];

// `page` is null on Submit a build's "Your card" (Figma 411:3019): no "1 / 2", so the logo row is the logo's 14 px.
function Card({ page, children }: { page: string | null; children: ReactNode }) {
  return (
    // data-share-card: the node "Save images" turns into a PNG (saveShareImages.ts), at its own 360 × 640.
    <div data-share-card className="flex h-160 w-90 flex-col bg-bg-page px-6 pt-5.5 pb-5 text-left">
      <div className={`flex items-center justify-between ${page ? "h-4.5" : "h-3.5"}`}>
        <CardLogo />
        <span className="font-text text-[13px] leading-4.5 font-semibold text-text-muted">{page}</span>
      </div>
      {children}
    </div>
  );
}

function Footer({ link, footer }: { link: string; footer: string }) {
  return (
    <div className="flex flex-col gap-1 border-t border-border-subtle pt-3">
      <p className="font-text text-[13px] leading-4.5 font-semibold text-accent-text">{link}</p>
      <p className="font-text text-[11px] leading-[15px] font-medium text-text-muted">{footer}</p>
    </div>
  );
}

function Heading({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-center justify-between border-b border-border-subtle pb-1.5">
      <p className={`${CONDENSED} text-[16px] leading-5 text-text-primary`}>{title}</p>
      <p className="font-display text-[16px] leading-5 font-extrabold text-accent-text">{count}</p>
    </div>
  );
}

function Badges({ items, plus, compact = false, more = 0 }: { items: Overview["plus"]; plus: boolean; compact?: boolean; more?: number }) {
  const icon = compact ? "size-4.5" : "size-5.5";
  return (
    <ul className={`grid grid-cols-2 gap-x-4 ${compact ? "gap-y-1" : "gap-y-2.5"}`}>
      {items.map((p) => (
        <li key={p.name} className={`flex min-w-0 items-center gap-2 ${compact ? "h-5" : "h-6"}`}>
          {!p.icon ? (
            <span aria-hidden="true" className={`${icon} shrink-0`} />
          ) : plus ? (
            // eslint-disable-next-line @next/next/no-img-element -- static export, files already sized
            <img src={p.icon} alt="" width={22} height={22} className={`${icon} shrink-0`} />
          ) : (
            <PlayStyleArt src={p.icon} className={icon} />
          )}
          <span
            className={`truncate font-text ${compact ? "text-[13px] leading-4.5" : "text-[14px] leading-5"} ${plus ? "font-semibold text-text-primary" : "font-medium text-text-secondary"}`}
          >
            {p.name}
          </span>
        </li>
      ))}
      {more > 0 && (
        <li className={`flex items-center font-text font-semibold text-accent-text ${compact ? "h-5 text-[13px] leading-4.5" : "h-6 text-[14px] leading-5"}`}>{`+${more} more`}</li>
      )}
    </ul>
  );
}

// The card is a fixed 360 × 640 picture: up to 6 PlayStyles in the usual rows, 7 or 8 in tighter ones, and past 8 the
// first 7 and "+N more", so the link and credit at the foot always fit (a 12-PlayStyle build pushed them off the card).
const ROOMY = 6;
const FITS = 8;
const MAX_POSITIONS = 6;

/** Card 1 of 2: the face, name, archetype, positions, level, height and weight, version tag and PlayStyles. */
export function OverviewCard({ card, page = "1 / 2" }: { card: Overview; page?: string | null }) {
  // Level, Height and Weight are equal columns sized for the longest values ("100", "205 cm", "115 kg", D-145): the
  // number in the display face, its unit smaller beside it, all on one baseline.
  const fact = (label: string, value: string) => {
    const [number, unit] = value.split(" ");
    return (
      <div className="flex min-w-0 flex-1 basis-0 flex-col gap-1.5 border-l border-border-subtle pl-2.5">
        <p className={LABEL}>{label}</p>
        <p className="flex items-baseline gap-0.5 whitespace-nowrap text-text-primary">
          <span className="font-display text-[20px] leading-5 font-extrabold tabular-nums">{number}</span>
          {unit && <span className="font-text text-[12px] leading-4 font-semibold text-text-secondary">{unit}</span>}
        </p>
      </div>
    );
  };
  // Positions: three equal chips to a row, two rows (D-145). Past six, the first five and "+N".
  const positions = card.positions.length > MAX_POSITIONS ? card.positions.slice(0, MAX_POSITIONS - 1) : card.positions;
  const morePositions = card.positions.length - positions.length;
  const chip = `flex h-5 items-center justify-center rounded-xs font-text text-[12px] leading-4 font-semibold ${LIME_RING}`;
  const compact = card.regular.length > ROOMY;
  const shown = card.regular.length > FITS ? card.regular.slice(0, FITS - 1) : card.regular;
  return (
    <Card page={page}>
      <div className="flex items-center gap-4 pt-5.5">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export; the player's own picture (Submit a build, D-89), else the ProBuilds face */}
        <img src={card.picture ?? "/art/probuilds-face.svg"} alt="" width={104} height={104} className="size-26 shrink-0 rounded-lg object-cover" />
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          {card.badge === "Meta pick" && (
            <span className={`pill bg-accent-fill font-text [--pill-h:22px] [--pill-x:9px] text-[13px] leading-5.5 font-semibold text-accent-on-fill ${LIME_RING}`}>Meta pick</span>
          )}
          {/* A long name (Submit takes 40 letters) steps down a size past 18 and stops at two lines, breaking a long word,
              so it never runs off the card or pushes the rows below it out (audit #29). */}
          <p
            className={`${CONDENSED} line-clamp-2 max-w-full [overflow-wrap:anywhere] text-text-primary ${
              card.title.length > 18 ? "text-[26px] leading-6.5" : "text-[34px] leading-8"
            }`}
          >
            {card.title}
          </p>
          <div className="flex items-center gap-1.5">
            <Emblem id={card.archetype.id} className="size-4.5" mask />
            <span className="font-text text-[14px] leading-5 font-medium text-text-secondary">{card.archetypeLine}</span>
          </div>
        </div>
      </div>
      <div className="mt-5.5 flex border-y border-border-subtle py-3">
        <div className="flex w-[118px] shrink-0 flex-col gap-1.5 pr-2.5">
          <p className={LABEL}>{card.positions.length === 1 ? "Position" : "Positions"}</p>
          <div data-testid="card-positions" className="grid grid-cols-3 gap-1">
            {positions.map((p) => (
              <span key={p} className={`${chip} bg-accent-fill text-accent-on-fill`}>
                {p}
              </span>
            ))}
            {morePositions > 0 && <span className={`${chip} bg-bg-raised text-accent-text`}>{`+${morePositions}`}</span>}
          </div>
        </div>
        {fact("Level", card.level)}
        {fact("Height", card.height)}
        {fact("Weight", card.weight)}
      </div>
      <p className="pt-2.5 font-text text-[13px] leading-4.5 font-semibold text-accent-text">{card.versionTag}</p>
      <div className={`flex flex-col gap-2.5 ${compact ? "pt-4" : "pt-6.5"}`}>
        <Heading title="PlayStyles+" count={card.plus.length} />
        <Badges items={card.plus} plus compact={compact} />
      </div>
      <div className={`flex flex-col gap-2.5 ${compact ? "pt-4" : "pt-5.5"}`}>
        <Heading title="PlayStyles" count={card.regular.length} />
        <Badges items={shown} plus={false} compact={compact} more={card.regular.length - shown.length} />
      </div>
      <div className="flex-1" />
      <Footer link={card.link} footer={card.footer} />
    </Card>
  );
}

/** Card 2 of 2: every attribute by group, each group with its key stat; Mastery attributes marked (+2, +4). */
export function AttributesCard({ card, link, footer }: { card: Attributes; link: string; footer: string }) {
  return (
    <Card page="2 / 2">
      <div className="flex flex-col gap-0.5 pt-5">
        <p className={`${CONDENSED} text-[30px] leading-7.5 text-text-primary`}>Attributes</p>
        <p className="font-text text-[14px] leading-5 font-medium text-text-secondary">{card.subtitle}</p>
      </div>
      {card.masteryNote && <p className="pt-2 font-text text-[12px] leading-4 font-medium text-text-muted">{card.masteryNote}</p>}
      {card.bodyNote && (
        // Submit a build (413:3113, D-90 (3)): "±" in lime, then what height and weight add.
        <p className="pt-2 font-text text-[12px] leading-4 font-medium text-text-muted">
          <span className="text-accent-text">±</span> {card.bodyNote}
        </p>
      )}
      <div className="flex gap-5 pt-4">
        {card.columns.map((column, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col gap-3">
            {column.map((g) => (
              <div key={g.code} className="flex flex-col">
                <div className="flex items-center justify-between border-b border-border-subtle pb-1">
                  <p className={`${CONDENSED} text-[15px] leading-5 text-text-primary`}>{g.name}</p>
                  {g.value !== null && (
                    <span className="rounded-xs bg-bg-surface px-1.5 font-display text-[15px] leading-5 font-extrabold text-accent-text">{g.value}</span>
                  )}
                </div>
                <ul className="flex flex-col pt-1">
                  {g.attributes.map((a) => (
                    // One line per row: a long name shortens rather than wrapping into the row below; the Mastery and
                    // body figures and the value keep their width, so the shortening never hides them.
                    <li key={a.name} className="flex h-4.5 items-center justify-between gap-1">
                      <span className={`flex min-w-0 font-text text-[13px] leading-4.5 font-medium ${card.strongNames ? "text-text-primary" : "text-text-secondary"}`}>
                        <span className="truncate">{a.name}</span>
                        {a.mastery !== null && <span className="shrink-0 whitespace-pre text-accent-text">{` +${a.mastery}`}</span>}
                        {a.body !== undefined && (
                          <span className={`shrink-0 whitespace-pre ${a.body < 0 ? "text-status-danger" : "text-accent-text"}`}>{` ${a.body < 0 ? "−" : "+"}${Math.abs(a.body)}`}</span>
                        )}
                      </span>
                      <span className="shrink-0 font-display text-[15px] leading-4.5 font-extrabold text-text-primary tabular-nums">{a.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="flex-1" />
      <Footer link={link} footer={footer} />
    </Card>
  );
}
