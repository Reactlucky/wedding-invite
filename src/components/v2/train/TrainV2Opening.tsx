"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { TRAIN2_CUES as C } from "@/lib/cues";
import { orderedNames } from "@/lib/defaults";
import { gsap } from "@/lib/gsap";
import { clamp } from "@/lib/random";
import type { InvitationData } from "@/lib/types";
import { useCinematicTimeline, type OpeningProps } from "../../shared/useCinematicTimeline";
import { ConfettiField } from "../shared/confetti";
import { Coach, Locomotive, StationLedBoard, StationScene, WHEEL_R } from "./art";
import { TrainV2Hero } from "./TrainV2Hero";

const CAR_RATIO = 400 / 120;
const COACHES = ["S1", "S2", "S3", "S4", "S5", "B1", "B2", "B3"];
const DOOR_CAR = 6; // loco, S1–S5, [B1] ← this coach's door opens
const DOOR_X = 23 / 400; // door centre within a car

declare global {
  interface Window {
    /** export only: slide the stopped train so the video can visit each kid */
    __trainPan?: { set: (px: number) => void; kidStops: () => number[] };
  }
}

export function stationTexts(data: InvitationData) {
  const [a, b] = orderedNames(data);
  const name = `${a.slice(0, 6).trim()}-${b.slice(0, 6).trim()} EXP`.toUpperCase();
  const marquee = `ARRIVING ON PLATFORM 1  ·  ${a.toUpperCase()} & ${b.toUpperCase()}  ·  ON TIME  ·  ${data.city.toUpperCase()} JN.  ·`;
  return { a, b, name, marquee };
}

export function Announcement({ a, b }: { a: string; b: string }) {
  return (
    <div className="st-ann" style={{ color: "#3a2a22" }}>
      <p className="font-v2-hindi text-[clamp(15px,3.2vw,24px)] leading-tight font-semibold [@media(max-height:680px)]:text-[15px] [@media(max-height:440px)]:text-[13px]">यात्रीगण कृपया ध्यान दें</p>
      <p className="font-v2-sans mx-auto mt-1 max-w-[92vw] text-[clamp(12px,2.1vw,15px)] leading-snug opacity-75 [@media(max-height:680px)]:mt-0.5 [@media(max-height:680px)]:text-[12.5px] [@media(max-height:680px)]:leading-tight [@media(max-height:440px)]:mt-0 [@media(max-height:440px)]:text-[11px]">
        Kind attention please. The {a} &amp; {b} Wedding Express will shortly arrive on platform 1.
      </p>
    </div>
  );
}

export function TrainV2Opening({ data, exportMode, started, onComplete, holdAt, continueAt, holdReleased, onHold }: OpeningProps<InvitationData>) {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const marquee = useRef<HTMLSpanElement | null>(null);
  const confettiCanvas = useRef<HTMLCanvasElement>(null);
  const confetti = useRef<ConfettiField | null>(null);
  const fx = useRef({ confetti: 0 });
  const geo = useRef({ vw: 390, vh: 844, H: 180 });
  const [size, setSize] = useState("");
  const { a, b, name, marquee: marqueeText } = stationTexts(data);
  const palette = data.theme.train2.palette;

  // Once stopped, guests can swipe the train back and forth to see the kids in the windows.
  const pan = useRef({ x: 0 });
  const drag = useRef<{ id: number; x0: number; p0: number; moved: boolean; lastX: number; lastT: number; v: number } | null>(null);
  const dragged = useRef(false);
  const [held, setHeld] = useState(false);
  const [swiped, setSwiped] = useState(false);
  const canSwipe = held && !holdReleased && !exportMode;

  const handleHold = useCallback(() => {
    setHeld(true);
    onHold?.();
  }, [onHold]);

  useEffect(() => {
    if (!holdReleased) return;
    gsap.to(pan.current, { x: 0, duration: 0.35, ease: "power2.out", overwrite: true });
  }, [holdReleased]);

  const kidsRef = useRef(data.kids);
  useEffect(() => {
    kidsRef.current = data.kids;
  });
  useEffect(() => {
    if (!exportMode) return;
    window.__trainPan = {
      set: (px) => {
        pan.current.x = px;
      },
      // pan that centres each kid's window, front of the train first
      kidStops: () => {
        const { vw, H: Hpx } = geo.current;
        const W = Hpx * CAR_RATIO;
        const xStop = vw / 2 - (DOOR_CAR * W + DOOR_X * W);
        return kidsRef.current
          .map((k) => {
            const car = COACHES.indexOf(k.coach) + 1;
            const cx = car * W + ((50 + k.window * 62 + 26) / 400) * W;
            return vw / 2 - xStop - cx;
          })
          .sort((p, q) => q - p);
      },
    };
    return () => {
      delete window.__trainPan;
    };
  }, [exportMode]);

  const panLimits = () => {
    const { vw, H: Hpx } = geo.current;
    const W = Hpx * CAR_RATIO;
    const xStop = vw / 2 - (DOOR_CAR * W + DOOR_X * W);
    const total = (COACHES.length + 1) * W;
    return { min: Math.min(0, vw * 0.96 - total - xStop), max: Math.max(0, vw * 0.04 - xStop) };
  };
  const rubber = (p: number) => {
    const { min, max } = panLimits();
    if (p > max) return max + (p - max) * 0.3;
    if (p < min) return min + (p - min) * 0.3;
    return p;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canSwipe || !e.isPrimary) return;
    gsap.killTweensOf(pan.current);
    drag.current = { id: e.pointerId, x0: e.clientX, p0: pan.current.x, moved: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = (e.clientX - d.lastX) / dt;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    pan.current.x = rubber(d.p0 + dx);
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    dragged.current = true;
    setSwiped(true);
    const { min, max } = panLimits();
    const target = clamp(pan.current.x + d.v * 280, min, max);
    gsap.to(pan.current, { x: target, duration: 0.7, ease: "power3.out", overwrite: true });
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize(`${Math.round(e.contentRect.width)}x${Math.round(e.contentRect.height)}`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layoutReady = size.split("x").every((n) => Number(n) > 0);

  useCinematicTimeline(root, {
    duration: C.duration,
    exportMode,
    started: started && layoutReady,
    onComplete,
    holdAt,
    continueAt,
    holdReleased,
    onHold: handleHold,
    deps: [size, a, b, data.date, data.city, palette.secondary, palette.accent],
    build: (tl) => {
      if (!size || !root.current) return;
      const vw = root.current.clientWidth;
      const vh = root.current.clientHeight;
      const Hpx = Math.min(vh * 0.2, vw * 0.5);
      geo.current = { vw, vh, H: Hpx };
      marquee.current = root.current.querySelector<HTMLSpanElement>(".v2-marquee");
      if (confettiCanvas.current) {
        confetti.current = new ConfettiField(confettiCanvas.current, [palette.secondary, palette.accent, "#ff8c1a", "#ffd166", "#f4a6b8", "#ffffff"], vw < 640 ? 130 : 200, 21);
      }
      fx.current = { confetti: 0 };

      // door position on screen once the train stops (horizontally centred by design)
      const doorY = vh * 0.68 - Hpx + Hpx * (58 / 120);
      gsap.set(".st-layer", { transformOrigin: `${vw / 2}px ${doorY}px`, scale: 1, autoAlpha: 1 });
      gsap.set(".flood", { left: vw / 2, top: doorY, xPercent: -50, yPercent: -50, opacity: 0, scale: 0.1 });
      gsap.set(".hero-layer", { autoAlpha: 0 });
      gsap.set(".v2-door-glow", { opacity: 0 });
      gsap.set(".v2-door-leaf", { x: 0 });
      gsap.set([".h-emblem", ".h-eyebrow", ".h-request"], { opacity: 0, y: 16 });
      gsap.set(".h-sign", { yPercent: -180, rotation: -5 });
      gsap.set(".h-date", { opacity: 0, scale: 0.7 });
      gsap.set(".h-train", { xPercent: 130 });
      gsap.set(".h-cue", { opacity: 0, y: 10 });

      tl.to(".st-ann", { scale: 1.05, duration: 0.22, yoyo: true, repeat: 1, ease: "power1.inOut" }, C.announce)
        // door slides open with warm light behind it; camera pushes in
        .to(".v2-door-glow", { opacity: 1, duration: 0.4 }, C.doorOpen)
        .to(".v2-door-leaf", { x: 25, duration: 0.7, ease: "power2.inOut" }, C.doorOpen + 0.1)
        .to(".st-layer", { scale: 1.5, duration: 1.4, ease: "power2.in" }, C.doorOpen + 0.15)
        .to(".flood", { opacity: 1, scale: 1, duration: 0.9, ease: "power2.in" }, C.flood)
        .set(".st-layer", { autoAlpha: 0 }, C.hero - 0.02)
        .set(".hero-layer", { autoAlpha: 1 }, C.hero - 0.02)
        .to(".flood", { opacity: 0, duration: 1.1, ease: "power2.out" }, C.hero)
        .to(fx.current, { confetti: 1, duration: 0.01 }, C.hero)
        // hero assembles
        .to(".h-sign", { yPercent: 0, rotation: 0, duration: 1, ease: "bounce.out" }, C.sign)
        .to([".h-emblem", ".h-eyebrow"], { opacity: 0.85, y: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" }, C.hero + 0.15)
        .to(".h-train", { xPercent: 0, duration: 2, ease: "power3.out" }, C.hero + 0.5)
        .to(".h-request", { opacity: 0.85, y: 0, duration: 0.8, ease: "power2.out" }, C.date - 0.5)
        .to(".h-date", { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" }, C.date)
        .to(".h-cue", { opacity: 1, y: 0, duration: 0.6 }, C.date + 0.9);
    },
    render: (t) => {
      const { vw, H: Hpx } = geo.current;
      const W = Hpx * CAR_RATIO;
      const x0 = vw + Hpx * 0.6;
      const xStop = vw / 2 - (DOOR_CAR * W + DOOR_X * W);
      const p = clamp((t - C.enter) / (C.stop - C.enter));
      const e = 1 - Math.pow(1 - p, 2.4);
      const x = x0 + (xStop - x0) * e + pan.current.x;
      const speed = p < 1 ? Math.pow(1 - p, 1.4) : 0;
      const bob = Math.sin(t * 19) * 0.9 * speed;
      if (strip.current) {
        strip.current.style.transform = `translate3d(${x.toFixed(2)}px, ${bob.toFixed(2)}px, 0)`;
        const r = (WHEEL_R / 120) * Hpx;
        strip.current.style.setProperty("--wheel", `${(-((x0 - x) / r) * 57.2958) % 360}deg`);
      }
      // LED marquee scrolls at a fixed rate
      if (marquee.current) {
        const half = marquee.current.scrollWidth / 2 || 1;
        marquee.current.style.transform = `translateX(${-((t * 55) % half)}px)`;
      }
      confetti.current?.draw(t - C.hero, false, fx.current.confetti);
    },
  });

  return (
    <div
      ref={root}
      className={`absolute inset-0 overflow-hidden bg-[#f7efe2] ${canSwipe ? "cursor-grab select-none active:cursor-grabbing" : ""}`}
      style={{ contain: "strict", touchAction: canSwipe ? "pan-y" : undefined }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={(e) => {
        // a swipe is not a tap: don't board the train
        if (!dragged.current) return;
        dragged.current = false;
        e.stopPropagation();
      }}
    >
      <div className="st-layer absolute inset-0 will-change-transform">
        <StationScene
          city={data.city || "Shaadi"}
          board={<StationLedBoard trainNo="1402" name={name} marquee={marqueeText} manual />}
          announcement={<Announcement a={a} b={b} />}
          trainSlot={
            <div className="absolute bottom-[32%] left-0" style={{ height: "min(20dvh, 50vw)" }}>
              <div ref={strip} className="flex h-full will-change-transform" style={{ transform: "translate3d(200vw,0,0)" }}>
                {/* headlight spill ahead of the engine */}
                <div className="pointer-events-none absolute -left-[14%] top-[40%] h-[60%] w-[30%]" style={{ background: "radial-gradient(closest-side, rgba(255,246,205,.9), rgba(255,236,170,.35) 55%, transparent)" }} />
                <Locomotive label={`${a} & ${b}`.toUpperCase()} className="h-full w-auto shrink-0" style={{ aspectRatio: "400 / 120" }} />
                {COACHES.map((n, i) => {
                  const kids = data.kids.filter((k) => k.coach === n);
                  const near = i >= DOOR_CAR - 3 && i <= DOOR_CAR - 1;
                  return (
                    <Coach
                      key={n}
                      number={n}
                      board={`${a} ♥ ${b}`.toUpperCase()}
                      door={i === DOOR_CAR - 1}
                      uid={`op-${n}`}
                      kids={kids}
                      doodles={kids.length || near ? i : undefined}
                      chalk={i === DOOR_CAR - 1 ? `${a} weds ${b}` : undefined}
                      plane={i === DOOR_CAR - 2}
                      className="h-full w-auto shrink-0"
                      style={{ aspectRatio: "400 / 120" }}
                    />
                  );
                })}
              </div>
            </div>
          }
        />
      </div>

      {canSwipe && !swiped && data.kids.length > 0 && (
        <div className="swipe-hint font-v2-sans pointer-events-none absolute left-1/2 z-10 whitespace-nowrap rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-medium text-white" style={{ bottom: "max(17%, calc(env(safe-area-inset-bottom) + 8rem))" }}>
          ← Swipe the train to see the kids →
          <style>{`@keyframes swipe-hint{0%,100%{transform:translateX(-50%)}50%{transform:translateX(calc(-50% + 6px))}}.swipe-hint{animation:swipe-hint 1.4s ease-in-out infinite}`}</style>
        </div>
      )}

      <div className="hero-layer invisible absolute inset-0">
        <TrainV2Hero
          data={data}
          cue={
            <div className="h-cue font-v2-sans absolute bottom-[3.5%] left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-1.5 text-xs font-medium shadow-md" style={{ color: "var(--c-ink)" }}>
              Scroll to board ↓
            </div>
          }
        />
        <canvas ref={confettiCanvas} className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>

      <div
        className="flood pointer-events-none absolute h-[260vmax] w-[260vmax] rounded-full"
        style={{ background: "radial-gradient(circle, #fffef6 0%, #fff4d6 30%, #ffe2a8 55%, rgba(255,214,150,0) 70%)" }}
      />
    </div>
  );
}
