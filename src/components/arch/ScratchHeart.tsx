"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";

/** Heart in a 100 × 90 box; the canvas and the card underneath share it. */
const HEART =
  "M50 88C20 66 2 50 2 28 2 13 14 2 28 2c10 0 18 6 22 14C54 8 62 2 72 2c14 0 26 11 26 26 0 22-18 38-48 60Z";
const VIEW_W = 100;
const VIEW_H = 90;
const BRUSH = 13;
const REVEAL_AT = 0.5;
const SAMPLE = 12;

/**
 * Gold-foil heart the guest scratches away with a finger or mouse to uncover
 * `children`. Past half scratched, the rest dissolves and a few hearts burst out.
 */
export function ScratchHeart({
  children,
  hint,
  doneText,
  label,
}: {
  children: ReactNode;
  hint: string;
  doneText: string;
  label: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const revealRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = wrap.current;
    const c = canvas.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!el || !c || !ctx) return;

    let done = false;
    let full = 0;
    let moves = 0;
    let last: { x: number; y: number } | null = null;
    const heart = new Path2D(HEART);

    const opaque = () => {
      const { data } = ctx.getImageData(0, 0, c.width, c.height);
      let n = 0;
      for (let i = 3; i < data.length; i += 4 * SAMPLE) if (data[i] > 40) n++;
      return n;
    };

    const paint = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth;
      c.width = Math.round(w * dpr);
      c.height = Math.round(((w * VIEW_H) / VIEW_W) * dpr);
      const s = c.width / VIEW_W;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      const css = getComputedStyle(el);
      const gold = css.getPropertyValue("--c-accent").trim() || "#c4a05a";
      const light = css.getPropertyValue("--c-accent-light").trim() || "#e6cf98";
      const g = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
      [gold, light, gold, light, gold].forEach((col, i) => g.addColorStop(i / 4, col));
      ctx.fillStyle = g;
      ctx.fill(heart);

      ctx.save();
      ctx.clip(heart);
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = `rgba(255,255,255,${(Math.random() * 0.14).toFixed(3)})`;
        ctx.fillRect(Math.random() * VIEW_W, Math.random() * VIEW_H, 4 + Math.random() * 14, 0.22);
      }
      const sheen = ctx.createLinearGradient(20, 0, 70, 90);
      sheen.addColorStop(0.35, "rgba(255,255,255,0)");
      sheen.addColorStop(0.5, "rgba(255,255,255,.35)");
      sheen.addColorStop(0.65, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.restore();

      ctx.lineWidth = BRUSH;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      full = opaque();
    };

    const reveal = () => {
      if (done) return;
      done = true;
      setRevealed(true);
      gsap.to(c, { opacity: 0, duration: 0.7, ease: "power2.out" });
      const hearts = burst.current?.children;
      if (hearts) {
        gsap.fromTo(
          hearts,
          { x: 0, y: 0, scale: 0.4, opacity: 1 },
          {
            x: () => gsap.utils.random(-130, 130),
            y: () => gsap.utils.random(-120, 40),
            scale: () => gsap.utils.random(0.7, 1.4),
            opacity: 0,
            duration: 1.4,
            ease: "power2.out",
            stagger: 0.02,
          },
        );
      }
    };
    revealRef.current = reveal;

    const point = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * VIEW_W, y: ((e.clientY - r.top) / r.height) * VIEW_H };
    };
    const scratch = (p: { x: number; y: number }) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.moveTo((last ?? p).x, (last ?? p).y);
      ctx.lineTo(p.x + 0.01, p.y);
      ctx.stroke();
      last = p;
      if (++moves % 6 === 0 && full && 1 - opaque() / full >= REVEAL_AT) reveal();
    };
    let drawing = false;
    const down = (e: PointerEvent) => {
      if (done) return;
      drawing = true;
      try {
        c.setPointerCapture(e.pointerId);
      } catch {}
      last = null;
      scratch(point(e));
    };
    const move = (e: PointerEvent) => {
      if (!done && drawing) scratch(point(e));
    };
    const up = () => {
      drawing = false;
      last = null;
    };

    paint();
    c.addEventListener("pointerdown", down);
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", up);
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (!done && el.clientWidth !== width) {
        width = el.clientWidth;
        paint();
      }
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerup", up);
      c.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="mx-auto w-[min(78%,300px)]">
      <div ref={wrap} className="relative [container-type:inline-size]" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="absolute inset-0 h-full w-full" aria-hidden>
          <path d={HEART} fill="color-mix(in oklab, var(--c-base) 55%, white)" />
          <path d={HEART} fill="none" stroke="var(--c-accent)" strokeWidth="0.6" transform="translate(50 45) scale(.93) translate(-50 -45)" />
        </svg>
        <div className="absolute inset-x-[18%] bottom-[24%] top-[14%] grid place-items-center text-center">{children}</div>
        <canvas
          ref={canvas}
          role="button"
          tabIndex={revealed ? -1 : 0}
          aria-label={label}
          aria-hidden={revealed}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              revealRef.current();
            }
          }}
          className={`absolute inset-0 h-full w-full touch-none ${revealed ? "pointer-events-none" : "cursor-grab active:cursor-grabbing"}`}
        />
        <div ref={burst} className="pointer-events-none absolute left-1/2 top-[42%]" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className="absolute -translate-x-1/2 -translate-y-1/2 text-[18px] opacity-0"
              style={{ color: i % 3 ? "var(--c-secondary)" : "var(--c-accent)" }}
            >
              ♥
            </span>
          ))}
        </div>
      </div>
      <p
        key={revealed ? "done" : "hint"}
        className="font-display mt-3 animate-[fade-in_.6s_ease-out] text-balance text-center text-[11px] uppercase tracking-[0.28em] opacity-75"
        style={{ color: "var(--c-secondary)" }}
      >
        {revealed ? doneText : hint}
      </p>
    </div>
  );
}
