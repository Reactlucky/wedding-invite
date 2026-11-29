import type { CSSProperties, ReactNode } from "react";
import { archCopy } from "@/lib/copy";
import { orderedNames } from "@/lib/defaults";
import { parseLocal } from "@/lib/format";
import type { InvitationData } from "@/lib/types";
import { ArchShape, DateRow, Drapes, GoldBars, HeartRule, LANTERNS, Lines, archArt } from "./art";

const STAGE_RATIO = 0.46;

/**
 * Centred box with a fixed phone-card ratio; everything inside is placed in % of it,
 * so the art never drifts over the text on wider or shorter screens.
 */
export function StageBox({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${className}`}
      style={{ width: `min(100%, ${STAGE_RATIO * 100}dvh)`, aspectRatio: STAGE_RATIO }}
    >
      {children}
    </div>
  );
}

const u = (n: number) => `calc(var(--u) * ${n})`;

/** GSAP owns the wrapper's transform, so the pose lives on the inner image. */
function Flora({
  src,
  className,
  origin,
  rotate = 0,
  flip = false,
  style,
}: {
  src: string;
  className: string;
  origin: string;
  rotate?: number;
  flip?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className={`pointer-events-none absolute ${className}`} style={{ transformOrigin: origin, ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="block w-full" style={{ transform: `rotate(${rotate}deg)${flip ? " scaleX(-1)" : ""}` }} />
    </div>
  );
}

/** Half the width left beside the card on each side. */
const SIDE = `(50% - ${STAGE_RATIO * 50}dvh)`;

/** Corner sprays and side lanterns that fill the space around the card on wide screens. */
function WideScenery({ data }: { data: InvitationData }) {
  const art = archArt(data);
  const spray = { width: "46dvh", maxWidth: `calc(${SIDE} - 6dvh)` };
  return (
    <div className="arch-wide pointer-events-none absolute inset-0 z-[6]" aria-hidden>
      <Flora src={art.flora} className="a-wide-art" origin="0% 100%" rotate={28} style={{ ...spray, left: "7dvh", bottom: "-12dvh" }} />
      <Flora src={art.flora} className="a-wide-art" origin="100% 100%" rotate={-28} flip style={{ ...spray, right: "7dvh", bottom: "-12dvh" }} />
      {art.lanterns ? (
        (["left", "right"] as const).map((side) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={side}
            src={LANTERNS.src}
            alt=""
            className="a-wide-art absolute top-[-4dvh] w-[16dvh]"
            style={{ [side]: `calc(${SIDE} / 2 - 8dvh)`, transformOrigin: "50% 0%" }}
          />
        ))
      ) : (
        <>
          <Flora src={art.flora} className="a-wide-art" origin="0% 0%" flip style={{ ...spray, left: "4dvh", top: "-6dvh" }} />
          <Flora src={art.flora} className="a-wide-art" origin="100% 0%" style={{ ...spray, right: "4dvh", top: "-6dvh" }} />
        </>
      )}
    </div>
  );
}

/**
 * The printed card, as on the reference. The opening animates the a-* classes;
 * the invitation shows it as is.
 */
export function ArchHero({ data, cue }: { data: InvitationData; cue?: ReactNode }) {
  const t = archCopy(data);
  const art = archArt(data);
  const [a, b] = orderedNames(data);
  const date = parseLocal(data.date);
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: "radial-gradient(ellipse at 50% 35%, color-mix(in oklab, var(--c-base) 70%, white), var(--c-base) 70%)", color: "var(--c-ink)" }}
    >
      {/* gathered drapes sit behind the card; the opening starts with them closed in front */}
      <Drapes className={`a-drapes z-[5] ${art.drapesStay ? "a-drapes-gathered" : "a-drapes-away"}`} />
      <WideScenery data={data} />

      <StageBox className="arch-stage arch-u z-10">
        {art.bars && <GoldBars className="a-bars absolute right-[-16%] top-[2.5%] w-[82%]" />}

        <div className="a-card absolute bottom-[4.5%] left-[5%] right-[5%] top-[15%] drop-shadow-[0_18px_30px_rgba(60,20,20,.18)]">
          <ArchShape cap={art.cap} fill="var(--c-card)" className="absolute inset-0" />
          <div className="a-frame absolute" style={{ inset: u(2.2) }}>
            <ArchShape cap={art.cap} stroke="color-mix(in oklab, var(--c-accent) 75%, transparent)" className="absolute inset-0" />
          </div>
        </div>

        {art.cap === "cusped" ? (
          <>
            <Flora src={art.flora} className="a-flora-t left-[-14%] top-[-1%] w-[62%]" origin="0% 0%" flip />
            <Flora src={art.flora} className="a-flora-t right-[-14%] top-[-1%] w-[62%]" origin="100% 0%" />
          </>
        ) : (
          <Flora src={art.flora} className="a-flora-t left-[36%] top-[-8%] w-[74%]" origin="50% 0%" rotate={-4} flip />
        )}
        <Flora src={art.flora} className="a-flora-b arch-narrow bottom-[-5%] left-[-17%] w-[66%]" origin="0% 100%" rotate={22} />

        <div className="absolute inset-x-[11%] bottom-[30%] top-[24.5%] flex flex-col items-center justify-center text-center">
          <p className="a-callig font-arch-callig leading-[1.5]" style={{ fontSize: u(7.6), color: "var(--c-secondary)" }} dir="rtl" lang="ar">
            {t("calligraphy")}
          </p>
          <p className="a-bless font-serif font-medium leading-[1.45]" style={{ fontSize: u(4.4), marginTop: u(3), letterSpacing: "0.03em" }}>
            <Lines text={t("blessing")} />
          </p>
          <h1 className="font-arch-script leading-[1.05]" style={{ color: "var(--c-secondary)", marginTop: u(3) }}>
            <span className="a-name1 block px-[6%]" style={{ fontSize: u(13.5) }}>
              {a}
            </span>
            <span className="a-amp block font-serif italic" style={{ fontSize: u(9) }}>
              &amp;
            </span>
            <span className="a-name2 block px-[6%]" style={{ fontSize: u(13.5) }}>
              {b}
            </span>
          </h1>
          <div className="a-date" style={{ fontSize: u(3.6), marginTop: u(3) }}>
            <DateRow date={date} />
          </div>
          <p className="a-closing font-display uppercase leading-[1.6]" style={{ fontSize: u(3.3), marginTop: u(3), color: "var(--c-secondary)", letterSpacing: "0.06em" }}>
            <Lines text={t("closing")} />
          </p>
          <div className="a-heart w-full" style={{ fontSize: u(3), marginTop: u(2) }}>
            <HeartRule width="42%" />
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={art.couple.src}
          alt={`${a} and ${b}`}
          className="a-couple pointer-events-none absolute bottom-0 right-[-2%] h-[33%] object-contain object-bottom"
          style={{ aspectRatio: `${art.couple.ratio}` }}
        />
      </StageBox>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[16%]"
        style={{ background: "linear-gradient(to bottom, transparent, color-mix(in oklab, var(--c-base) 70%, transparent) 55%, var(--c-base))" }}
        aria-hidden
      />

      <StageBox className="pointer-events-none z-30">
        {art.lanterns && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={LANTERNS.src} alt="" className="a-lanterns absolute left-[2%] top-[-2%] w-[24%]" style={{ transformOrigin: "50% 0%" }} />
        )}
        {cue}
      </StageBox>
    </div>
  );
}