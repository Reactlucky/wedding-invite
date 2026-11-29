/* Original flat illustrations for the Train v2 template. Colours come from the
 * palette CSS variables: --c-secondary = coach livery, --c-accent = sign yellow,
 * --c-accent-light = LED amber, --c-deep = dark boards, --c-base = page. */

import type { CSSProperties, ReactNode } from "react";
import type { Passenger } from "@/lib/types";
import { Led } from "../shared/primitives";

const WINDOW = "#26313c";
const ROOF = "#9b9a97";
const UNDER = "#3a3836";
/** Wheel size in the 400×120 car artwork (the opening uses this to roll them at the right speed). */
export const WHEEL_R = 12.5;
const WHEEL_CY = 107;

const wheelStyle: CSSProperties = { transform: "rotate(var(--wheel, 0deg))", transformBox: "fill-box", transformOrigin: "center" };

function Wheel({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g style={wheelStyle}>
      <circle cx={cx} cy={cy} r={r} fill="#2b2a29" />
      <circle cx={cx} cy={cy} r={r * 0.72} fill="none" stroke="#6d6a66" strokeWidth="1.4" />
      <path d={`M${cx - r * 0.7} ${cy}H${cx + r * 0.7}M${cx} ${cy - r * 0.7}V${cy + r * 0.7}`} stroke="#8a8681" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r={r * 0.22} fill="#b9b4ad" />
    </g>
  );
}

function Bogie({ x, wheels }: { x: number; wheels: number }) {
  const gap = 27;
  const xs = Array.from({ length: wheels }, (_, i) => x + (i - (wheels - 1) / 2) * gap);
  return (
    <g>
      <rect x={xs[0] - 16} y="95" width={xs[xs.length - 1] - xs[0] + 32} height="8" rx="2" fill={UNDER} />
      {xs.map((wx) => (
        <Wheel key={wx} cx={wx} cy={WHEEL_CY} r={WHEEL_R} />
      ))}
    </g>
  );
}

/** Electric locomotive, nose facing left (direction of travel). */
export function Locomotive({ label, number = "1402", className, style }: { label: string; number?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 400 120" className={className} style={style} aria-hidden overflow="visible">
      {/* pantograph */}
      <path d="M232 15 L256 3 L280 15 M244 3 H292" stroke="#5c5a57" strokeWidth="2" fill="none" />
      <rect x="226" y="13" width="60" height="3" fill="#5c5a57" />
      <rect x="26" y="14" width="370" height="7" rx="3" fill={ROOF} />
      {/* body */}
      <path d="M4 94 V48 Q6 26 30 21 H398 V94 Z" fill="#f2ecdf" stroke="#d7cdb9" strokeWidth="1" />
      {/* windscreen + cab windows */}
      <path d="M12 50 Q15 33 31 30 H58 V54 H12 Z" fill={WINDOW} />
      <path d="M20 34 L30 52" stroke="#fff" strokeOpacity=".25" strokeWidth="3" />
      <rect x="68" y="30" width="24" height="22" rx="3" fill={WINDOW} />
      <rect x="102" y="28" width="22" height="62" rx="2" fill="none" stroke="#c9bfab" strokeWidth="1.5" />
      <rect x="108" y="34" width="10" height="14" rx="1.5" fill={WINDOW} />
      {/* livery stripes */}
      <rect x="4" y="60" width="394" height="7" fill="var(--c-secondary)" />
      <rect x="4" y="67" width="394" height="4" fill="#e98b2a" />
      {/* vents */}
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={318 + i * 9} y="28" width="5" height="22" rx="1" fill="#d8cfbd" />
      ))}
      <text x="220" y="50" textAnchor="middle" fontSize="12.5" fontWeight="700" letterSpacing="1.2" fill="#3a2a22" style={{ fontFamily: "var(--font-outfit)" }}>
        {label}
      </text>
      <rect x="20" y="76" width="26" height="9" rx="1.5" fill="#fff" stroke="#c9bfab" />
      <text x="33" y="83" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#3a2a22" style={{ fontFamily: "var(--font-outfit)" }}>
        {number}
      </text>
      {/* headlight */}
      <circle cx="9" cy="78" r="9" fill="#fff4c2" opacity=".35" />
      <circle cx="9" cy="78" r="4" fill="#fffbe6" />
      <rect x="0" y="86" width="10" height="6" fill={UNDER} />
      <rect x="4" y="94" width="394" height="6" fill={UNDER} />
      <Bogie x={78} wheels={3} />
      <Bogie x={322} wheels={3} />
    </svg>
  );
}

const WINDOWS = [50, 112, 174, 236, 298];
const CHALK = { fill: "none", stroke: "#fff", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const chalkFont: CSSProperties = { fontFamily: "var(--font-chalk), cursive" };

/** doodle scale: big enough to read on a phone-sized train */
const D = 1.45;

function heart(cx: number, cy: number, size: number) {
  const s = size * D;
  return `M${cx} ${cy + s * 0.9}C${cx - s * 1.6} ${cy - s * 0.2} ${cx - s * 0.6} ${cy - s * 1.3} ${cx} ${cy - s * 0.35}C${cx + s * 0.6} ${cy - s * 1.3} ${cx + s * 1.6} ${cy - s * 0.2} ${cx} ${cy + s * 0.9}Z`;
}

function star(cx: number, cy: number, size: number) {
  const r = size * D;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
}

function Smiley({ cx, cy, r: size }: { cx: number; cy: number; r: number }) {
  const r = size * D;
  return (
    <g {...CHALK}>
      <circle cx={cx} cy={cy} r={r} />
      <path d={`M${cx - r * 0.35} ${cy - r * 0.25}v.1M${cx + r * 0.35} ${cy - r * 0.25}v.1`} strokeWidth="1.6" />
      <path d={`M${cx - r * 0.5} ${cy + r * 0.2}Q${cx} ${cy + r * 0.75} ${cx + r * 0.5} ${cy + r * 0.2}`} />
    </g>
  );
}

function StickKid({ x, y }: { x: number; y: number }) {
  return (
    <g {...CHALK} transform={`translate(${x} ${y}) scale(${D}) translate(${-x} ${-y})`}>
      <circle cx={x} cy={y} r="2.4" />
      <path d={`M${x} ${y + 2.4}v5.5M${x - 3.5} ${y + 3.5}l3.5 1.8 3.5-3.4M${x} ${y + 7.9}l-2.6 4M${x} ${y + 7.9}l2.6 4`} />
    </g>
  );
}

/**
 * Chalk doodles kids scribbled on the coach: hearts, stars, smileys, and on one coach the couple's names.
 * `variant` picks a layout so neighbouring coaches don't look stamped.
 */
function CoachDoodles({ variant, chalk, plane }: { variant: number; chalk?: string; plane?: boolean }) {
  const v = chalk ? -1 : variant % 3;
  return (
    <g opacity=".85" aria-hidden>
      {v === 0 && (
        <>
          <path d={heart(70, 72, 3)} {...CHALK} />
          <path d={star(112, 86, 3.6)} {...CHALK} />
          <Smiley cx={150} cy={72} r={3.6} />
          <StickKid x={244} y={70} />
          <path d={star(300, 73, 3)} {...CHALK} />
          <path d={heart(340, 86, 2.6)} {...CHALK} />
        </>
      )}
      {v === 1 && (
        <>
          <path d={star(62, 86, 3.4)} {...CHALK} />
          <Smiley cx={128} cy={86} r={3.8} />
          <path d={heart(168, 72, 2.8)} {...CHALK} />
          <path d="M226 72c3-4 7 0 4 3s-7-1-3-6 10-2 9 5" {...CHALK} />
          <path d={star(268, 85, 3.4)} {...CHALK} />
          <Smiley cx={318} cy={73} r={3.4} />
        </>
      )}
      {v === 2 && (
        <>
          <path d={heart(64, 73, 2.8)} {...CHALK} />
          <path d="M96 84c3-4 7 0 4 3s-7-1-3-6 10-2 9 5" {...CHALK} />
          <path d={star(156, 72, 3.2)} {...CHALK} />
          <path d={heart(236, 86, 3)} {...CHALK} />
          <StickKid x={282} y={70} />
          <path d={star(330, 86, 2.6)} {...CHALK} />
        </>
      )}
      {chalk && (
        <>
          <path d={heart(66, 73, 2.8)} {...CHALK} />
          <path d={star(150, 86, 3)} {...CHALK} />
          <path d="M96 84c3-4 7 0 4 3s-7-1-3-6 10-2 9 5" {...CHALK} />
          <path d={star(246, 72, 2.4)} {...CHALK} />
          <text x="270" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" transform="rotate(-4 270 88)" style={chalkFont}>
            {chalk}
          </text>
          <path d={heart(334, 76, 2.4)} {...CHALK} />
        </>
      )}
      {plane && (
        <g {...CHALK}>
          <path d="M120 2c18-14 40 6 62-4s30-12 46-4" strokeDasharray="2.2 3" />
          <path d="M228 -6l16 -5-6 12-3-5z M235 -4l3 4" />
          <path d={star(98, -4, 2.4)} />
        </g>
      )}
    </g>
  );
}

/**
 * A child leaning out of a window: head and hands over the frame, body behind the sill.
 * Under the destination board (`tucked`) they stay inside the frame so the board stays readable.
 */
function WindowKid({ x, kid, uid, delay, tucked }: { x: number; kid: Passenger; uid: string; delay: number; tucked: boolean }) {
  return (
    <g>
      <defs>
        <clipPath id={uid}>
          <rect x={x + 1} y="34" width="50" height="30" rx="6" />
          {!tucked && <rect x={x - 4} y="15" width="60" height="23" />}
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid})`}>
        <g className="v2-kid" style={{ animationDelay: `${-delay}s` }}>
          {tucked ? (
            <image href={kid.src} x={x} y="33" width="52" height="33" preserveAspectRatio="xMidYMax meet" />
          ) : (
            <image href={kid.src} x={x - 6} y="16" width="64" height="50" preserveAspectRatio="xMidYMax meet" />
          )}
        </g>
      </g>
      {/* sill in front of the child */}
      <path d={`M${x} 50V57Q${x} 64 ${x + 7} 64H${x + 45}Q${x + 52} 64 ${x + 52} 57V50`} fill="none" stroke="#e9e2d2" strokeWidth="2" />
      <rect x={x - 2} y="62.5" width="56" height="3.5" rx="1.5" fill="#e9e2d2" />
    </g>
  );
}

/** Chalk sign written on the glass of a window, e.g. "HELP!". */
function WindowSign({ x, text }: { x: number; text: string }) {
  return (
    <g aria-hidden>
      <text x={x + 26} y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" transform={`rotate(-7 ${x + 26} 50)`} style={chalkFont}>
        {text}
      </text>
      <path d={`M${x + 6} 58c10 2 30 2 40-1`} {...CHALK} strokeWidth="0.9" opacity=".8" />
    </g>
  );
}

/** Passenger coach. `door` adds the openable glowing door on the left end. */
export function Coach({
  number,
  board,
  door = false,
  className,
  style,
  uid = "c",
  kids = [],
  doodles,
  chalk,
  plane = false,
}: {
  number: string;
  board: string;
  door?: boolean;
  className?: string;
  style?: CSSProperties;
  uid?: string;
  /** kids waving from this coach's windows */
  kids?: Passenger[];
  /** chalk doodle layout (none when omitted) */
  doodles?: number;
  /** handwritten line among the doodles, e.g. "Tofik weds Sana" */
  chalk?: string;
  /** paper plane flying over the roof */
  plane?: boolean;
}) {
  const dark = "color-mix(in oklab, var(--c-secondary) 78%, black)";
  const seated = new Map(kids.map((k) => [k.window, k]));
  const signs = new Map(kids.filter((k) => k.sign && !seated.has(k.window + 1)).map((k) => [k.window + 1, k.sign!]));
  return (
    <svg viewBox="0 0 400 120" className={className} style={style} aria-hidden overflow="visible">
      <defs>
        <radialGradient id={`${uid}-glow`} cx=".5" cy=".55" r=".6">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset=".5" stopColor="#ffe7a6" />
          <stop offset="1" stopColor="var(--c-accent-light)" />
        </radialGradient>
        <clipPath id={`${uid}-doorclip`}>
          <rect x="10" y="26" width="26" height="64" />
        </clipPath>
      </defs>
      {/* gangway connector to the next car */}
      <rect x="-6" y="34" width="10" height="52" fill="#4a4846" />
      <path d="M4 22 Q6 11 20 10 H380 Q394 11 396 22 Z" fill={ROOF} />
      <rect x="20" y="12" width="360" height="2" fill="#fff" opacity=".35" />
      <rect x="2" y="21" width="396" height="73" rx="4" fill="var(--c-secondary)" />
      <rect x="2" y="78" width="396" height="2" fill="#fff" opacity=".35" />
      {/* doors */}
      {[10, 364].map((x) => (
        <g key={x}>
          {x === 10 && door && <rect className="v2-door-glow" x="10" y="26" width="26" height="64" fill={`url(#${uid}-glow)`} opacity="0" />}
          <g clipPath={x === 10 && door ? `url(#${uid}-doorclip)` : undefined}>
            <g className={x === 10 && door ? "v2-door-leaf" : undefined}>
              <rect x={x} y="26" width="26" height="64" rx="1.5" fill={dark} />
              <rect x={x + 5} y="32" width="16" height="20" rx="2" fill={WINDOW} />
              <rect x={x + 19} y="60" width="2" height="12" rx="1" fill="#e9e2d2" />
            </g>
          </g>
          <rect x={x} y="26" width="26" height="64" rx="1.5" fill="none" stroke={dark} strokeWidth="1.5" />
        </g>
      ))}
      {doodles != null && <CoachDoodles variant={doodles} chalk={chalk} plane={plane} />}
      {/* windows with bars */}
      {WINDOWS.map((x, i) => {
        const kid = seated.get(i);
        return (
          <g key={x}>
            <rect x={x} y="34" width="52" height="30" rx="7" fill={WINDOW} stroke="#e9e2d2" strokeWidth="2" />
            {!kid &&
              [41, 47, 53, 59].map((y) => <line key={y} x1={x + 4} x2={x + 48} y1={y} y2={y} stroke="#cfd5da" strokeWidth="1.3" opacity=".75" />)}
            {!kid && <path d={`M${x + 8} 36 L${x + 20} 62`} stroke="#fff" strokeOpacity=".12" strokeWidth="5" />}
            {signs.has(i) && <WindowSign x={x} text={signs.get(i)!} />}
          </g>
        );
      })}
      {WINDOWS.map((x, i) => {
        const kid = seated.get(i);
        return kid ? (
          <WindowKid key={x} x={x} kid={kid} uid={`${uid}-kid${i}`} tucked={x >= 226 - 40} delay={(i * 0.37 + number.charCodeAt(1) * 0.21) % 1.6} />
        ) : null;
      })}
      {/* number + destination board */}
      <rect x="340" y="23" width="20" height="9" rx="1.5" fill="#fff" />
      <text x="350" y="30" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#2b2a29" style={{ fontFamily: "var(--font-outfit)" }}>
        {number}
      </text>
      <rect x="226" y="23" width="106" height="9" rx="1.5" fill="var(--c-accent)" />
      <text x="279" y="30" textAnchor="middle" fontSize="5.6" fontWeight="700" letterSpacing=".6" fill="#3a2a22" style={{ fontFamily: "var(--font-outfit)" }}>
        {board}
      </text>
      <circle cx="200" cy="86" r="4" fill="#fff" />
      <circle cx="200" cy="86" r="2" fill="var(--c-secondary)" />
      <rect x="2" y="94" width="396" height="6" fill={UNDER} />
      <Bogie x={70} wheels={2} />
      <Bogie x={330} wheels={2} />
    </svg>
  );
}

/* ------------------------------------------------------------- station */

export function StationLedBoard({ trainNo, name, marquee, manual = false }: { trainNo: string; name: string; marquee: string; manual?: boolean }) {
  return (
    <div className="relative mx-auto w-[min(92vw,520px)]">
      <div className="absolute -top-[clamp(14px,3.6vh,36px)] left-[18%] h-[clamp(14px,3.6vh,36px)] w-[3px] bg-[#3b2a24]" />
      <div className="absolute -top-[clamp(14px,3.6vh,36px)] right-[18%] h-[clamp(14px,3.6vh,36px)] w-[3px] bg-[#3b2a24]" />
      <div className="led-panel overflow-hidden rounded-lg border-[3px] border-[#2a201c] px-3 py-2 shadow-[0_10px_25px_-10px_rgba(0,0,0,.6)] [@media(max-height:680px)]:px-2.5 [@media(max-height:680px)]:py-1 [@media(max-height:440px)]:px-2 [@media(max-height:440px)]:py-0.5">
        <div className="flex items-baseline justify-between gap-3 text-[clamp(11px,2.8vw,16px)] leading-none [@media(max-height:680px)]:text-[12px] [@media(max-height:440px)]:text-[11px]">
          <Led text={trainNo} />
          <Led text={name} className="min-w-0 truncate text-center" />
          <Led text="PF 1" className="shrink-0" />
        </div>
        <div className="mt-0.5 text-[clamp(10px,2.4vw,14px)] leading-none [@media(max-height:680px)]:text-[11px] [@media(max-height:440px)]:mt-0 [@media(max-height:440px)]:text-[10px]">
          {manual ? (
            <span className="relative block overflow-hidden whitespace-nowrap">
              <span className="v2-marquee led inline-block">
                <span className="pr-8">{marquee}</span>
                <span className="pr-8">{marquee}</span>
              </span>
            </span>
          ) : (
            <Led text={marquee} marquee />
          )}
        </div>
      </div>
    </div>
  );
}

/** The platform scene minus the train. `trainSlot` renders between pillars and the platform edge. */
export function StationScene({
  city,
  board,
  announcement,
  trainSlot,
  overlay,
}: {
  city: string;
  board: ReactNode;
  announcement: ReactNode;
  trainSlot?: ReactNode;
  overlay?: ReactNode;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: "linear-gradient(to bottom, #f7efe2 0%, #f6e2c8 55%, #f3d6b4 68%)" }}>
      {/* warm light on the back wall */}
      <div className="st-sunglow absolute left-[70%] top-[52%] h-[40vmax] w-[40vmax] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,226,170,.85), transparent 65%)" }} />
      {/* roof */}
      <div className="absolute inset-x-0 top-0 h-[7%]" style={{ background: "repeating-linear-gradient(90deg, #3b2620 0 14px, #33201b 14px 16px)" }} />
      <div className="absolute inset-x-0 top-[7%] h-[6px] bg-[#2a1914]" />

      <div className="absolute inset-x-0 top-[calc(7%+0.85rem)] z-10 flex flex-col items-center px-3 [@media(max-height:680px)]:top-[calc(7%+0.4rem)]">
        {board}
        <div className="mt-[clamp(0.25rem,1.4vh,0.9rem)] w-full max-w-[46rem] px-2 text-center [@media(max-height:680px)]:mt-1 [@media(max-height:440px)]:mt-0.5">{announcement}</div>
      </div>

      {/* pillars drop from the nameboard to the platform, behind the train */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{ height: "calc(32% + min(20dvh, 50vw) + 18px + 4.5rem)" }}
        aria-hidden
      >
        {[6, 34, 66, 94].map((x) => (
          <div key={x} className="absolute top-0 h-full w-[1.6%] min-w-[6px] -translate-x-1/2 bg-[#4a3029]" style={{ left: `${x}%` }} />
        ))}
      </div>

      {/* nameboard hangs just above the train, so it clears both the announcement and the coaches */}
      <div className="absolute inset-x-0 z-20" style={{ bottom: "calc(32% + min(20dvh, 50vw) + 18px)" }}>
        <div className="h-2 w-full bg-[#3b2620] [@media(max-height:560px)]:h-1.5" />
        <div className="flex flex-col items-center">
          <div className="flex w-max max-w-[90vw] justify-between gap-[clamp(40px,14vw,120px)]">
            <span className="h-[clamp(8px,1.4vh,14px)] w-[3px] bg-[#3b2a24]" />
            <span className="h-[clamp(8px,1.4vh,14px)] w-[3px] bg-[#3b2a24]" />
          </div>
          <div
            className="max-w-[90vw] rounded-md border-2 border-[#3a2a22] px-[clamp(12px,4vw,28px)] py-1 text-center shadow-[0_6px_14px_-6px_rgba(0,0,0,.5)] [@media(max-height:560px)]:py-0.5"
            style={{ background: "var(--c-accent)" }}
          >
            <p className="font-v2-sans text-[clamp(8px,2vw,11px)] font-semibold tracking-[0.16em] text-[#3a2a22] uppercase sm:tracking-[0.25em] [@media(max-height:440px)]:text-[8px]">Welcome to</p>
            <p className="font-v2-sans max-w-[84vw] text-[clamp(13px,3.6vw,22px)] leading-tight font-bold tracking-[0.06em] text-[#2b1f1a] uppercase [@media(max-height:440px)]:text-[13px]">{city} Jn.</p>
          </div>
        </div>
      </div>

      {trainSlot}

      {/* platform */}
      <div className="absolute inset-x-0 bottom-0 h-[32%]">
        <div className="h-[12%] bg-gradient-to-b from-[#8c9096] to-[#6c7076]" />
        <div className="h-[5%]" style={{ background: "radial-gradient(circle, #b8930c 1.2px, transparent 1.6px) 0 0/7px 7px, var(--c-accent)" }} />
        <div className="h-[83%] bg-gradient-to-b from-[#dcd9d3] to-[#bcb8b1]" />
      </div>
      {overlay}
    </div>
  );
}

/* ----------------------------------------------------------------- hero */

export function YellowSign({ top, main, className = "" }: { top: string; main: ReactNode; className?: string }) {
  return (
    <div className={`relative mx-auto w-max max-w-[92vw] ${className}`}>
      <div
        className="relative z-10 rounded-md border-[3px] border-[#3a2a22] px-[clamp(16px,6vw,40px)] py-2 text-center shadow-[0_14px_30px_-12px_rgba(0,0,0,.55)]"
        style={{ background: "linear-gradient(180deg, color-mix(in oklab, var(--c-accent) 85%, white), var(--c-accent))" }}
      >
        <p className="font-v2-sans text-[clamp(10px,2.8vw,13px)] font-semibold tracking-[0.3em] text-[#3a2a22] uppercase">{top}</p>
        <p className="font-v2-sans text-[clamp(20px,6.4vw,38px)] leading-tight font-bold tracking-[0.04em] text-[#2b1f1a] uppercase">{main}</p>
      </div>
      <div className="mx-[14%] flex justify-between">
        <span className="h-[clamp(28px,6vh,56px)] w-[6px] bg-[#3a2a22]" />
        <span className="h-[clamp(28px,6vh,56px)] w-[6px] bg-[#3a2a22]" />
      </div>
    </div>
  );
}

/** Background for the hero: sunset haze, hills, overhead wires, track. */
export function HeroLandscape({ children }: { children?: ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: "linear-gradient(to bottom, var(--c-base) 0%, color-mix(in oklab, var(--c-base) 75%, #f2c79a) 60%, color-mix(in oklab, var(--c-base) 55%, #e9b383) 78%)" }}>
      <div className="absolute left-1/2 top-[66%] h-[30vmin] w-[30vmin] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle, rgba(255,236,200,.9), rgba(255,210,150,.4) 50%, transparent 70%)" }} />
      <svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-[13%] h-[32%] w-full" aria-hidden>
        <path d="M0 230 Q120 150 240 200 T480 180 T740 190 T1000 170 V300 H0Z" fill="#d9b393" opacity=".55" />
        <path d="M0 255 Q160 205 330 240 T660 225 T1000 235 V300 H0Z" fill="#c99a78" opacity=".6" />
        {/* overhead wires */}
        {[80, 330, 580, 830].map((x) => (
          <g key={x} stroke="#5a4036" strokeWidth="3">
            <line x1={x} y1="120" x2={x} y2="300" />
            <line x1={x - 30} y1="132" x2={x + 30} y2="132" />
          </g>
        ))}
        <path d="M0 140 Q205 155 415 140 T830 140 T1000 140" stroke="#5a4036" strokeWidth="1.4" fill="none" />
        <path d="M0 148 Q205 165 415 148 T830 148 T1000 148" stroke="#5a4036" strokeWidth="1" fill="none" opacity=".7" />
      </svg>
      {/* track bed */}
      <div className="absolute inset-x-0 bottom-0 h-[13%] bg-[#8d847b]" />
      <div className="absolute inset-x-0 bottom-[11%] h-[2.2%]" style={{ background: "repeating-linear-gradient(90deg, #5b4a3d 0 10px, transparent 10px 26px)" }} />
      <div className="absolute inset-x-0 bottom-[12.4%] h-[3px] bg-[#c8c3bc]" />
      {children}
    </div>
  );
}
