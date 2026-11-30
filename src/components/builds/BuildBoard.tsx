"use client";

import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import { Icon } from "@/components/shell/Icon";
import { DraftTag } from "@/components/ui/DraftTag";
import type { BuildCardView } from "@/lib/archetype-page";
import { PlayStyleButton } from "./PlayStyleInfo";

// The archetype page's builds (Chime, 30 Nov: "too basic… change it to something better"), in the landing's language:
// the page head split in two, the archetype on the left and the landing's six-sided stat chart on the right, then the
// builds as one ruled list instead of a grid of cards. The chart draws the build you point at or focus (the first by
// default), over a dashed outline of the listed builds' average, so the list reads as a comparison. A row of positions
// narrows the list, and the stats sort it (the column heads on desktop, a menu on phone and tablet).
// Each row is still the build's card (test ids, the link laid over it, its h2, the picture and the name shared with the
// build page's View Transition, the PlayStyle+ buttons above the link), so opening a build moves as it did.
const CODES = ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"] as const;
type Sort = "top" | (typeof CODES)[number];

const num = (v: string | null) => {
  const n = v === null ? Number.NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};
const statsOf = (card: BuildCardView) => CODES.map((c) => num(card.keyStats.find((s) => s.code === c)?.value ?? null));

export function BuildBoard({ cards, head }: { cards: BuildCardView[]; head: ReactNode }) {
  const positions = useMemo(() => [...new Set(cards.flatMap((c) => c.positions))], [cards]);
  const [pos, setPos] = useState<string>("all");
  const [sort, setSort] = useState<Sort>("top");
  const shown = useMemo(() => {
    const list = cards.filter((c) => pos === "all" || c.positions.includes(pos as BuildCardView["positions"][number]));
    if (sort === "top") return list;
    const i = CODES.indexOf(sort);
    return [...list].sort((a, b) => (statsOf(b)[i] ?? -1) - (statsOf(a)[i] ?? -1));
  }, [cards, pos, sort]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = shown.find((c) => c.id === activeId) ?? shown[0] ?? null;
  // The dashed outline: the average of the listed builds that have all six values.
  const average = useMemo(() => {
    const full = shown.map(statsOf).filter((s): s is number[] => s.every((v) => v !== null));
    return full.length ? { stats: CODES.map((_, i) => full.reduce((a, s) => a + s[i]!, 0) / full.length), count: full.length } : null;
  }, [shown]);

  return (
    <>
      <section className="grid border-b border-border-subtle desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max) desktop:grid-cols-2">
        {head}
        {cards.length > 0 && <StatChart card={active} average={average} />}
      </section>

      {cards.length > 0 && (
        <section aria-label="Builds" className="desktop:mx-auto desktop:w-full desktop:max-w-(--layout-content-max)">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-border-subtle px-5 pt-6 tablet:px-10 desktop:px-0">
            {positions.length > 1 ? (
              <div role="group" aria-label="Position" className="flex flex-wrap gap-x-6">
                {["all", ...positions].map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={pos === p}
                    onClick={() => setPos(p)}
                    className="type-overline relative h-11 shrink-0 text-text-muted transition-colors duration-(--dur-fast) ease-(--ease-out) hover:text-text-primary aria-pressed:text-text-primary aria-pressed:after:absolute aria-pressed:after:inset-x-0 aria-pressed:after:-bottom-px aria-pressed:after:h-0.5 aria-pressed:after:bg-text-primary"
                  >
                    {p === "all" ? "All positions" : p}
                  </button>
                ))}
              </div>
            ) : (
              <p className="type-overline flex h-11 items-center text-text-muted">{`${cards.length} ${cards.length === 1 ? "build" : "builds"}`}</p>
            )}
            {/* Phone and tablet sort with a menu; desktop sorts by the column heads below. */}
            <label className="type-overline flex h-11 items-center gap-2 text-text-muted desktop:hidden">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                className="type-label h-9 rounded-sm border border-border-subtle bg-bg-page px-2 text-text-primary normal-case tracking-normal"
              >
                <option value="top">Top picks</option>
                {CODES.map((c) => (
                  <option key={c} value={c}>{`${c}, highest first`}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Desktop: the column heads, each one sorts the list (top picks again on a second press). */}
          <div className="hidden border-b border-border-subtle desktop:grid desktop:grid-cols-[48px_minmax(0,1fr)_repeat(6,60px)_212px_24px] desktop:items-center desktop:gap-x-4 desktop:py-2">
            <span className="type-overline text-text-muted">#</span>
            <span className="type-overline text-text-muted">Build</span>
            {CODES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={sort === c}
                aria-label={`Sort by ${c}`}
                onClick={() => setSort(sort === c ? "top" : c)}
                className="type-overline flex h-9 items-center justify-center gap-1 rounded-xs text-text-muted transition-colors duration-(--dur-fast) ease-(--ease-out) hover:text-text-primary aria-pressed:text-text-primary"
              >
                {c}
                <span aria-hidden="true" className={sort === c ? "opacity-100" : "opacity-0"}>
                  <Icon name="chevron-down" size={14} />
                </span>
              </button>
            ))}
            <span className="type-overline text-text-muted">PlayStyles+</span>
            <span />
          </div>

          <ul data-testid="build-list" className="flex flex-col">
            {shown.map((card, i) => (
              <BuildRow key={card.id} card={card} rank={i + 1} active={active?.id === card.id} onShow={() => setActiveId(card.id)} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** One build as a ruled row: stacked on phone, three columns on tablet, one line on desktop. */
function BuildRow({ card, rank, active, onShow }: { card: BuildCardView; rank: number; active: boolean; onShow: () => void }) {
  const draft = card.draft && !card.sample;
  const stats = statsOf(card);
  return (
    <li onPointerEnter={onShow} onFocus={onShow} className="border-b border-border-subtle">
      <div
        data-testid={`build-card-${card.id}`}
        data-active={active || undefined}
        className="group relative grid grid-cols-[56px_minmax(0,1fr)] gap-x-3.5 gap-y-3 px-5 py-5 transition-[background-color] duration-(--dur-fast) ease-(--ease-out) [grid-template-areas:'pic_build'_'._meta'_'stats_stats'_'plus_plus'] hover:bg-action-hovered tablet:grid-cols-[56px_minmax(0,1fr)_336px] tablet:px-10 tablet:[grid-template-areas:'pic_build_stats'_'._meta_stats'_'._plus_stats'] desktop:grid-cols-[48px_minmax(0,1fr)_repeat(6,60px)_212px_24px] desktop:items-center desktop:gap-x-4 desktop:px-0 desktop:gap-y-1 desktop:[grid-template-areas:'rank_build_s1_s2_s3_s4_s5_s6_plus_go'_'._meta_s1_s2_s3_s4_s5_s6_plus_go'] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-text-primary before:opacity-0 before:transition-opacity before:duration-(--dur-base) data-active:before:opacity-100 desktop:before:-left-4"
      >
        <Link href={card.href} aria-labelledby={`build-card-title-${card.id}`} className="absolute inset-0 z-1" />
        <span className="type-number-md hidden text-text-muted [grid-area:rank] desktop:block">{String(rank).padStart(2, "0")}</span>

        <div className="flex min-w-0 items-center gap-3.5 [grid-area:build] max-desktop:contents">
          <ViewTransition name={`build-${card.id}-picture`} share="build-expand" default="none">
            <div className="size-14 shrink-0 overflow-hidden rounded-sm [grid-area:pic]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export; an SVG or a sized WebP */}
              <img src={card.picture?.src ?? "/art/probuilds-face.svg"} alt={card.picture?.alt ?? ""} width={56} height={56} className="size-full object-cover" />
            </div>
          </ViewTransition>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 [grid-area:build]">
            {(card.badge || draft) && (
              <div className="flex flex-wrap gap-1.5">
                {card.badge === "Meta pick" && (
                  <span className="type-caption pill bg-accent-fill py-0.5 [--pill-h:24px] [--pill-x:10px] text-accent-on-fill light:ring-1 light:ring-accent-on-fill light:ring-inset">Meta pick</span>
                )}
                {card.badge === "Recommended" && (
                  <span className="type-caption pill border border-border-strong py-0.5 [--pill-h:24px] [--pill-x:10px] text-text-primary">Recommended</span>
                )}
                {draft && <DraftTag />}
              </div>
            )}
            <h2 id={`build-card-title-${card.id}`} className="type-h3 max-w-full break-words text-text-primary uppercase">
              <ViewTransition name={`build-${card.id}-title`} share="build-expand" default="none">
                <span className="inline-block max-w-full">{card.title}</span>
              </ViewTransition>
            </h2>
            <div className="flex w-full flex-wrap items-center gap-1.5">
              {card.positions.map((p) => (
                <span key={p} className="type-caption rounded-xs bg-bg-raised px-1.5 py-px text-text-primary ring-1 ring-border-subtle ring-inset">
                  {p}
                </span>
              ))}
              <span className="type-caption text-text-secondary">{card.body}</span>
            </div>
          </div>
        </div>

        {/* The six key stats: labelled in each row on phone and tablet; on desktop the column heads name them. */}
        <dl className="grid grid-cols-6 [grid-area:stats] desktop:contents desktop:[&_dt]:sr-only">
          {CODES.map((code, i) => (
            <div key={code} className="flex flex-col items-center gap-1 desktop:[grid-area:var(--a)]" style={{ "--a": `s${i + 1}` } as CSSProperties}>
              <dt className="type-caption text-text-secondary">{code}</dt>
              <dd className="type-number-md text-text-primary tabular-nums">{card.keyStats[i]?.value ?? "–"}</dd>
              <span aria-hidden="true" className="h-0.5 w-9 overflow-hidden rounded-full bg-border-subtle">
                <span className="block h-full bg-text-primary transition-[width] duration-(--dur-base) ease-(--ease-out)" style={{ width: `${stats[i] ?? 0}%` }} />
              </span>
            </div>
          ))}
        </dl>

        <ul className="flex flex-wrap gap-x-4 gap-y-2 [grid-area:plus] desktop:flex-col desktop:gap-y-1.5">
          {card.playStylesPlus.map((p) => (
            <li key={p.name} className="flex">
              <PlayStyleButton name={p.name} tier="plus" on="page" className="relative z-2 -m-2.5 flex items-center gap-1.5 p-2.5">
                {p.icon && (
                  // eslint-disable-next-line @next/next/no-img-element -- static export, files already sized (2x)
                  <img src={p.icon} alt="" width={24} height={24} className="size-6 shrink-0" />
                )}
                <span className="type-caption text-text-primary">{p.name}</span>
              </PlayStyleButton>
            </li>
          ))}
        </ul>

        {/* The version tag and credit every card carries (rule 4, audit #22), under the name. Last in the row's
            source, as on the old card, so a card's header and stats are read first. */}
        <p className="type-caption text-text-muted [grid-area:meta] desktop:pl-[70px]">
          {card.versionTag}
          {card.olderSeason && <span className="block text-status-warning">{card.olderSeason}</span>}
          {!card.sample && card.credit && <span className="block">{card.credit}</span>}
        </p>

        <span aria-hidden="true" className="hidden text-text-muted transition-[color,translate] duration-(--dur-base) ease-(--ease-out) [grid-area:go] group-hover:translate-x-1 group-hover:text-text-primary desktop:flex">
          <Icon name="arrow-right" size={20} />
        </span>
      </div>
    </li>
  );
}

// ---------- The stat chart: the landing's six-sided chart, drawn for the build in view ----------
const CX = 300;
const CY = 262;
const R = 176;
const angle = (i: number) => ((-90 + i * 60) * Math.PI) / 180;
const at = (i: number, r: number) => [CX + r * Math.cos(angle(i)), CY + r * Math.sin(angle(i))] as const;
const points = (vals: number[]) => vals.map((v, i) => at(i, (R * Math.max(0, Math.min(100, v))) / 100).map((n) => n.toFixed(1)).join(",")).join(" ");

function StatChart({ card, average }: { card: BuildCardView | null; average: { stats: number[]; count: number } | null }) {
  const target = card ? statsOf(card).map((v) => v ?? 0) : [0, 0, 0, 0, 0, 0];
  // The first build is drawn from the start (and without script); later builds morph from the shape on screen.
  const [drawn, setDrawn] = useState<number[]>(target);
  const from = useRef(drawn);
  const key = target.join(",");
  // Morph from the shape on screen to the new build's, unless motion is off.
  useEffect(() => {
    const to = key.split(",").map(Number);
    // Reduced motion: the new shape in the next frame, without the morph.
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = instant ? 1 : Math.min(1, (t - t0) / 460);
      const e = 1 - Math.pow(1 - k, 3);
      const now = start.map((s, i) => s + (to[i]! - s) * e);
      from.current = now;
      setDrawn(now);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [key]);

  const label = card ? `${card.title}: ${CODES.map((c, i) => `${c} ${card.keyStats[i]?.value ?? "not recorded"}`).join(", ")}` : "No build";
  return (
    <figure className="flex flex-col justify-center px-5 pb-6 tablet:px-10 desktop:border-l desktop:border-border-subtle desktop:px-10 desktop:pt-10">
      <svg viewBox="0 0 600 540" role="img" aria-label={label} className="mx-auto w-full max-w-[520px] overflow-visible">
        <defs>
          <pattern id="stat-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
            <line x1="0" y1="0" x2="0" y2="7" className="stroke-text-muted" strokeWidth="1.2" opacity="0.7" />
          </pattern>
        </defs>
        <g className="fill-none stroke-border-subtle" strokeWidth="1.2">
          {[20, 40, 60, 80, 100].map((s) => (
            <polygon key={s} points={points(Array(6).fill(s))} className={s === 100 ? "stroke-border-strong" : ""} />
          ))}
          {CODES.map((c, i) => {
            const [x, y] = at(i, R);
            return <line key={c} x1={CX} y1={CY} x2={x} y2={y} />;
          })}
        </g>
        {average && <polygon points={points(average.stats)} className="fill-none stroke-text-muted" strokeWidth="1.4" strokeDasharray="5 6" />}
        <polygon points={points(drawn)} fill="url(#stat-hatch)" />
        <polygon points={points(drawn)} className="fill-none stroke-text-primary" strokeWidth="2" strokeLinejoin="round" />
        {drawn.map((v, i) => {
          const [x, y] = at(i, (R * v) / 100);
          return <circle key={i} cx={x} cy={y} r="5" className="fill-text-primary stroke-bg-page" strokeWidth="2.5" />;
        })}
        {CODES.map((c, i) => {
          const [x, y] = at(i, R + 46);
          return (
            <g key={c} className="font-display" textAnchor="middle">
              <text x={x} y={y - 8} className="fill-text-muted" fontSize="19" fontWeight="800" letterSpacing="2">
                {c}
              </text>
              <text x={x} y={y + 24} className="fill-text-primary" fontSize="34" fontWeight="800">
                {card?.keyStats[i]?.value ?? "–"}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="type-overline mt-6 flex flex-col gap-1.5 border-t border-border-subtle pt-3.5 text-text-muted tablet:flex-row tablet:justify-between">
        <span className="text-text-secondary">{card ? `${card.title} · ${card.positions.join(" ")} · ${card.body}` : ""}</span>
        {average && <span>{`Dashed: average of ${average.count} ${average.count === 1 ? "build" : "builds"}`}</span>}
      </figcaption>
    </figure>
  );
}
