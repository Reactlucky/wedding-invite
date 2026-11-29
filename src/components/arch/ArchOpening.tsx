"use client";

import { useRef } from "react";
import { archCopy } from "@/lib/copy";
import { ARCH_CUES as C } from "@/lib/cues";
import { gsap } from "@/lib/gsap";
import type { InvitationData } from "@/lib/types";
import { useCinematicTimeline, type OpeningProps } from "../shared/useCinematicTimeline";
import { ARCH_WIDE, archArt } from "./art";
import { ArchHero } from "./ArchHero";

const NAME_HIDDEN = "inset(-30% 100% -30% -10%)";
const NAME_SHOWN = "inset(-30% -10% -30% -10%)";

export function ArchOpening({ data, exportMode, started, onComplete }: OpeningProps<InvitationData>) {
  const root = useRef<HTMLDivElement>(null);
  const art = archArt(data);
  const t = archCopy(data);

  useCinematicTimeline(root, {
    duration: C.duration,
    exportMode,
    started,
    onComplete,
    deps: [data.bride, data.groom, data.nameOrder, data.date, data.theme.arch.variant],
    build: (tl) => {
      gsap.set(".a-drapes", { zIndex: 30 });
      // GSAP reads the CSS translateX(±102%) resting pose as a pixel x, so clear it too or the drapes start off-screen
      gsap.set([".drape-l", ".drape-r"], { x: 0, xPercent: 0, scaleX: 1 });
      gsap.set(".a-card", { opacity: 0, y: 40 });
      gsap.set(".a-frame", { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(".a-bars", { opacity: 0, y: -24 });
      gsap.set([".a-flora-t", ".a-flora-b"], { opacity: 0, scale: 0.75 });
      gsap.set([".a-callig", ".a-bless", ".a-closing"], { opacity: 0, y: 10 });
      gsap.set([".a-name1", ".a-name2"], { clipPath: NAME_HIDDEN });
      gsap.set(".a-amp", { opacity: 0, scale: 0.6 });
      gsap.set(".a-date", { opacity: 0 });
      gsap.set(".a-date .d-day", { scale: 0.6 });
      gsap.set(".a-heart", { opacity: 0, scaleX: 0.3 });
      gsap.set(".a-couple", { opacity: 0, x: 40 });
      gsap.set(".a-cue", { opacity: 0, y: 8 });

      gsap.set(".a-wide-art", { opacity: 0, scale: 0.85 });

      const open = C.drapesEnd - C.drapes;
      if (art.drapesStay || window.matchMedia(ARCH_WIDE).matches) {
        tl.to([".drape-l", ".drape-r"], { scaleX: 0.12, duration: open, ease: "power2.inOut" }, C.drapes).set(".a-drapes", { zIndex: 5 }, C.drapesEnd);
      } else {
        tl.to(".drape-l", { xPercent: -102, duration: open, ease: "power2.inOut" }, C.drapes).to(".drape-r", { xPercent: 102, duration: open, ease: "power2.inOut" }, C.drapes);
      }
      tl.to(".a-card", { opacity: 1, y: 0, duration: 1.3, ease: "power3.out" }, C.card)
        .to(".a-bars", { opacity: 1, y: 0, duration: 1.5, ease: "power3.out" }, C.card)
        .to(".a-frame", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power2.inOut" }, C.card + 0.4)
        .to([".a-flora-t", ".a-flora-b"], { opacity: 1, scale: 1, duration: 1.8, ease: "power3.out", stagger: 0.25 }, C.flora)
        .to(".a-wide-art", { opacity: 1, scale: 1, duration: 2, ease: "power3.out", stagger: 0.2 }, C.drapesEnd - 0.4)
        .to(".a-callig", { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, C.calligraphy)
        .to(".a-bless", { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, C.blessing)
        .to(".a-name1", { clipPath: NAME_SHOWN, duration: 1.3, ease: "power1.inOut" }, C.name1)
        .to(".a-amp", { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2)" }, C.name1 + 1.05)
        .to(".a-name2", { clipPath: NAME_SHOWN, duration: 1.3, ease: "power1.inOut" }, C.name2)
        .to(".a-date", { opacity: 1, duration: 0.8 }, C.date)
        .to(".a-date .d-day", { scale: 1, duration: 0.8, ease: "back.out(2)" }, C.date)
        .to(".a-closing", { opacity: 1, y: 0, duration: 0.9, ease: "power2.out" }, C.closing)
        .to(".a-heart", { opacity: 1, scaleX: 1, duration: 0.9, ease: "power2.out" }, C.closing + 0.35)
        .to(".a-couple", { opacity: 1, x: 0, duration: 1.5, ease: "power3.out" }, C.couple)
        .to(".a-cue", { opacity: 1, y: 0, duration: 0.6 }, C.cue);
    },
    render: (time) => {
      root.current?.querySelectorAll<HTMLElement>(".a-lanterns").forEach((el) => {
        el.style.transform = `rotate(${(1.6 * Math.sin(time * 1.3)).toFixed(2)}deg)`;
      });
    },
  });

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden" style={{ contain: "strict" }}>
      <ArchHero data={data} cue={<ScrollCue label={t("scrollCue")} />} />
    </div>
  );
}

export function ScrollCue({ label, href }: { label: string; href?: string }) {
  const cls =
    "a-cue font-serif pointer-events-auto absolute bottom-[3.5%] left-[30%] -translate-x-1/2 rounded-full px-4 py-1.5 text-[14px] font-medium shadow-[0_6px_18px_-8px_rgba(0,0,0,.4)]";
  const style = { background: "var(--c-card)", color: "var(--c-secondary)" };
  return href ? (
    <a href={href} className={cls} style={style}>
      {label} ↓
    </a>
  ) : (
    <span className={cls} style={style}>
      {label} ↓
    </span>
  );
}
