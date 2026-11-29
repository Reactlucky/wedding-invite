/* Nikah Arch: painted card invitation.
 * --c-base = page, --c-card = card surface, --c-secondary = names & headings,
 * --c-accent = gold trim, --c-ink = text, --c-drape = curtain fabric. */

import { Fragment, useId, type CSSProperties } from "react";
import { formatDayMonth } from "@/lib/format";
import type { InvitationData } from "@/lib/types";

export type ArchVariant = "maroon" | "blush";

interface ArtSet {
  couple: { src: string; ratio: number };
  flora: string;
  cap: "round" | "cusped";
  lanterns: boolean;
  bars: boolean;
  /** drapes stay gathered at the sides after opening */
  drapesStay: boolean;
}

export const ARCH_ART: Record<ArchVariant, ArtSet> = {
  maroon: {
    couple: { src: "/arch/couple-maroon.webp", ratio: 706 / 869 },
    flora: "/arch/foliage-maroon.webp",
    cap: "round",
    lanterns: true,
    bars: true,
    drapesStay: false,
  },
  blush: {
    couple: { src: "/arch/couple-blush.webp", ratio: 538 / 896 },
    flora: "/arch/blossom-blush.webp",
    cap: "cusped",
    lanterns: false,
    bars: false,
    drapesStay: true,
  },
};

export const LANTERNS = { src: "/arch/lanterns.webp", ratio: 410 / 908 };
/** Sepia pencil sketch on white; shown with mix-blend-multiply so it only works on light sections. */
export const HANDS = { src: "/arch/hands-sketch.webp", ratio: 1152 / 864 };

/** Screens wide enough to show the side scenery around the card (matches `.arch-wide` in globals.css). */
export const ARCH_WIDE = "(min-aspect-ratio: 4/5)";

export function archArt(data: InvitationData): ArtSet {
  return ARCH_ART[(data.theme.arch.variant as ArchVariant) ?? "maroon"] ?? ARCH_ART.maroon;
}

/** Lines split on "\n". */
export function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </>
  );
}

const CAPS: Record<ArtSet["cap"], { fill: string; stroke: string }> = {
  round: { fill: "M0 50 A50 50 0 0 1 100 50 Z", stroke: "M0 50 A50 50 0 0 1 100 50" },
  cusped: {
    fill: "M0 50 V30 C0 24 4 21 8 21 C8 15 13 11 19 12 C22 6 30 4 36 6 C42 6 47 3 50 0 C53 3 58 6 64 6 C70 4 78 6 81 12 C87 11 92 15 92 21 C96 21 100 24 100 30 V50 Z",
    stroke:
      "M0 50 V30 C0 24 4 21 8 21 C8 15 13 11 19 12 C22 6 30 4 36 6 C42 6 47 3 50 0 C53 3 58 6 64 6 C70 4 78 6 81 12 C87 11 92 15 92 21 C96 21 100 24 100 30 V50",
  },
};

/**
 * Arch-topped panel: a fixed-ratio cap (so the curve never stretches) over a body
 * that fills the remaining height. Pass `fill` for the card, `stroke` for a frame.
 */
export function ArchShape({
  cap,
  fill,
  stroke,
  className = "",
  style,
}: {
  cap: ArtSet["cap"];
  fill?: string;
  stroke?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const line = stroke ? `1.5px solid ${stroke}` : undefined;
  return (
    <div className={`flex flex-col ${className}`} style={style} aria-hidden>
      <svg viewBox="0 0 100 50" className="-mb-px block w-full shrink-0" overflow="visible">
        <path d={fill ? CAPS[cap].fill : CAPS[cap].stroke} fill={fill ?? "none"} stroke={stroke} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex-1" style={{ background: fill, borderLeft: line, borderRight: line, borderBottom: line, borderRadius: "0 0 2px 2px" }} />
    </div>
  );
}

/** Gold screen of vertical bars inside a round arch (sits behind the card). */
export function GoldBars({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 100 130" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id={`gold-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="color-mix(in oklab, var(--c-accent) 75%, black)" />
          <stop offset=".35" stopColor="var(--c-accent-light)" />
          <stop offset=".6" stopColor="var(--c-accent)" />
          <stop offset="1" stopColor="color-mix(in oklab, var(--c-accent-light) 70%, white)" />
        </linearGradient>
        <clipPath id={`inner-${id}`}>
          <path d="M10 130 V52 A40 40 0 0 1 90 52 V130 Z" />
        </clipPath>
      </defs>
      <path d="M3 130 V50 A47 47 0 0 1 97 50 V130" fill="none" stroke={`url(#gold-${id})`} strokeWidth="5" />
      <path d="M10 130 V52 A40 40 0 0 1 90 52 V130" fill="none" stroke={`url(#gold-${id})`} strokeWidth="2" />
      <g clipPath={`url(#inner-${id})`}>
        {Array.from({ length: 11 }, (_, i) => (
          <rect key={i} x={14 + i * 7} y="0" width="2.6" height="130" fill={`url(#gold-${id})`} />
        ))}
      </g>
    </svg>
  );
}

/** ── ♥ ── */
export function HeartRule({ className = "", width = "55%" }: { className?: string; width?: string }) {
  return (
    <div className={`mx-auto flex items-center gap-[0.6em] ${className}`} style={{ width, color: "var(--c-secondary)" }} aria-hidden>
      <span className="h-px flex-1" style={{ background: "var(--c-accent)" }} />
      <svg viewBox="0 0 20 18" className="h-[0.8em] w-[0.9em]">
        <path d="M10 17 C4 12 0 9 0 5 A5 5 0 0 1 10 3 A5 5 0 0 1 20 5 C20 9 16 12 10 17Z" fill="currentColor" />
      </svg>
      <span className="h-px flex-1" style={{ background: "var(--c-accent)" }} />
    </div>
  );
}

/** SUNDAY | 10 | JANUARY with — 2027 — beneath, as on the printed card. Size it with font-size. */
export function DateRow({ date, className = "", showYear = true }: { date: Date; className?: string; showYear?: boolean }) {
  const d = formatDayMonth(date);
  const side = "border-y py-[0.35em] font-display tracking-[0.08em] uppercase";
  const rule = { borderColor: "var(--c-accent)" };
  return (
    <div className={`text-center [font-variant-numeric:lining-nums] ${className}`} style={{ color: "var(--c-secondary)" }}>
      <div className="flex items-center justify-center gap-[0.7em]">
        <span className={`${side} d-side w-[7.2em] text-[1em]`} style={rule}>
          {d.weekday}
        </span>
        <span className="d-day font-serif text-[2.6em] font-semibold leading-none">{d.day}</span>
        <span className={`${side} d-side w-[7.2em] text-[1em]`} style={rule}>
          {d.month}
        </span>
      </div>
      {showYear && (
        <div className="d-year mt-[0.4em] flex items-center justify-center gap-[0.6em] font-serif text-[1.35em] font-medium tracking-[0.12em]">
          <span className="h-px w-[1.6em]" style={{ background: "var(--c-accent)" }} />
          {d.year}
          <span className="h-px w-[1.6em]" style={{ background: "var(--c-accent)" }} />
        </div>
      )}
    </div>
  );
}

/** Two silk curtain panels; `.drape-l` / `.drape-r` are animated by the opening. */
export function Drapes({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {(["l", "r"] as const).map((s) => (
        <div
          key={s}
          className={`drape-${s} arch-drape absolute inset-y-0 w-[52%] shadow-[0_0_40px_rgba(0,0,0,.35)] ${s === "l" ? "left-0" : "right-0"}`}
          style={{ transformOrigin: s === "l" ? "0% 50%" : "100% 50%" }}
        >
          <span className={`absolute inset-y-0 w-[3px] ${s === "l" ? "right-0" : "left-0"}`} style={{ background: "var(--c-accent)" }} />
        </div>
      ))}
    </div>
  );
}
