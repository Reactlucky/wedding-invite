"use client";

import { useRef } from "react";
import { archCopy } from "@/lib/copy";
import { orderedNames } from "@/lib/defaults";
import { parseLocal } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";
import type { GateProps } from "../shared/InvitationExperience";
import { ArchShape, DateRow, Drapes, LANTERNS, archArt } from "./art";
import { StageBox } from "./ArchHero";

/** "You're invited" card over the closed drapes. Its tap is what lets the browser play sound. */
export function ArchGate({ data, onOpen }: GateProps) {
  const root = useRef<HTMLDivElement>(null);
  const t = archCopy(data);
  const art = archArt(data);
  const [a, b] = orderedNames(data);
  useGSAP(
    () => {
      gsap.fromTo(".g-card", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, delay: 0.2, ease: "power3.out" });
      gsap.to(".g-lanterns", { rotation: 1.6, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="fixed inset-0 z-50 overflow-hidden" style={{ background: "var(--c-base)" }}>
      <Drapes />
      {art.lanterns && (
        <StageBox className="pointer-events-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LANTERNS.src} alt="" className="g-lanterns absolute left-[2%] top-[-2%] w-[24%]" style={{ transformOrigin: "50% 0%" }} />
        </StageBox>
      )}
      <div className="absolute inset-0 grid place-items-center px-6" style={{ background: "color-mix(in oklab, var(--c-deep) 35%, transparent)" }}>
        <div role="dialog" aria-modal="true" aria-labelledby="g-title" className="g-card relative w-full max-w-[340px] drop-shadow-[0_24px_40px_rgba(0,0,0,.35)]">
          <ArchShape cap={art.cap} fill="var(--c-card)" className="absolute inset-0" />
          <ArchShape cap={art.cap} stroke="color-mix(in oklab, var(--c-accent) 75%, transparent)" className="absolute inset-[9px]" />
          <div className="relative px-7 pb-8 pt-[30%] text-center" style={{ color: "var(--c-ink)" }}>
            <p className="font-arch-callig text-[24px] leading-normal" style={{ color: "var(--c-secondary)" }} dir="rtl" lang="ar">
              {t("calligraphy")}
            </p>
            <h1 id="g-title" className="font-arch-script mt-3 text-[46px] leading-none" style={{ color: "var(--c-secondary)" }}>
              {t("invitedTitle")}
            </h1>
            <p className="font-serif mt-3 text-[17px] italic">{t("invitedLine")}</p>
            <p className="font-arch-script mt-1 text-[34px] leading-tight" style={{ color: "var(--c-secondary)" }}>
              {a} &amp; {b}
            </p>
            <div className="mt-4 text-[12px]">
              <DateRow date={parseLocal(data.date)} />
            </div>
            <button
              type="button"
              onClick={onOpen}
              className="font-serif mt-7 w-full rounded-full px-6 py-3 text-[15px] font-semibold tracking-[0.12em] uppercase transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 active:scale-[.98]"
              style={{ background: "var(--c-secondary)", color: "var(--c-card)", outlineColor: "var(--c-secondary)" }}
            >
              {t("openButton")}
            </button>
            <p className="font-serif mt-3 text-[14px] opacity-70">{t("soundHint")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
