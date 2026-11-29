"use client";

import { useRef, useState, type ReactNode } from "react";
import { archCopy } from "@/lib/copy";
import { orderedNames } from "@/lib/defaults";
import {
  formatTime,
  mapsDirectionsUrl,
  mapsEmbedUrl,
  parseLocal,
} from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";
import type { InvitationData, Photo } from "@/lib/types";
import { Lightbox } from "../shared/Gallery";
import type { InvitationProps } from "../shared/InvitationExperience";
import { RsvpStepper } from "../v2/shared/RsvpStepper";
import { FlipDigit, HashtagCopy, useCountdown } from "../v2/shared/primitives";
import { ArchShape, DateRow, HANDS, HeartRule, LANTERNS, archArt } from "./art";
import { ArchHero } from "./ArchHero";
import { ScrollCue } from "./ArchOpening";
import { ScratchHeart } from "./ScratchHeart";

const pad = (n: number, l = 2) => String(n).padStart(l, "0");
const ARCH_TOP = "rounded-t-[999px] rounded-b-[6px]";

function Title({ children }: { children: ReactNode }) {
  return (
    <div className="text-center">
      <h2
        className="font-arch-script text-[clamp(38px,10.5vw,64px)] leading-[1.1] text-balance"
        style={{ color: "var(--c-secondary)" }}
      >
        {children}
      </h2>
      <HeartRule className="mt-2 text-[14px]" width="9rem" />
    </div>
  );
}

function Section({
  children,
  id,
  className = "",
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`mx-auto max-w-xl px-6 py-14 ${className}`}>
      {children}
    </section>
  );
}

function Portrait({ photo, name }: { photo?: Photo; name: string }) {
  return (
    <div
      className={`relative aspect-[3/4] overflow-hidden ${ARCH_TOP} border`}
      style={{
        borderColor: "var(--c-accent)",
        background: "var(--c-card)",
        outline:
          "1px solid color-mix(in oklab, var(--c-accent) 60%, transparent)",
        outlineOffset: "-8px",
      }}
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.src}
          alt={name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      ) : (
        <span
          className="font-arch-script grid h-full w-full place-items-center text-[72px]"
          style={{ color: "var(--c-secondary)" }}
          aria-hidden
        >
          {name.charAt(0)}
        </span>
      )}
    </div>
  );
}

function Countdown({ data }: { data: InvitationData }) {
  const t = archCopy(data);
  const art = archArt(data);
  const when = parseLocal(data.date);
  const cd = useCountdown(when);
  return (
    <Section>
      <div className="relative mx-auto max-w-sm">
        <ArchShape
          cap={art.cap}
          fill="var(--c-card)"
          className="absolute inset-0 drop-shadow-[0_14px_24px_rgba(60,20,20,.12)]"
        />
        <ArchShape
          cap={art.cap}
          stroke="color-mix(in oklab, var(--c-accent) 75%, transparent)"
          className="absolute inset-[9px]"
        />
        <div className="relative px-6 pb-9 pt-[28%] text-center">
          <h2
            className="font-arch-script text-[clamp(38px,10vw,50px)] leading-none"
            style={{ color: "var(--c-secondary)" }}
          >
            {t("countdownTitle")}
          </h2>
          <div className="mt-6">
            <ScratchHeart hint={t("scratchHint")} doneText={t("scratchDone")} label={t("scratchHint")}>
              <div style={{ color: "var(--c-secondary)" }}>
                <p className="font-display text-[7cqw] uppercase tracking-[0.2em]">
                  {when.toLocaleDateString("en-GB", { weekday: "long" })}
                </p>
                <p className="font-serif text-[24cqw] font-semibold leading-[1.05] lining-nums">
                  {when.getDate()}
                </p>
                <p className="font-display text-[7cqw] uppercase tracking-[0.2em]">
                  {when.toLocaleDateString("en-GB", { month: "long" })} {when.getFullYear()}
                </p>
              </div>
            </ScratchHeart>
          </div>
          {cd?.done ? (
            <p className="font-serif mt-5 text-2xl italic">
              {t("countdownDone")}
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-4 gap-1" role="timer">
              {cd &&
                (
                  [
                    [pad(cd.days, cd.days > 99 ? 3 : 2), "Days"],
                    [pad(cd.hours), "Hours"],
                    [pad(cd.minutes), "Minutes"],
                    [pad(cd.seconds), "Seconds"],
                  ] as const
                ).map(([v, l]) => (
                  <div key={l}>
                    <span
                      className="font-serif block text-[clamp(30px,9vw,44px)] font-semibold leading-none lining-nums tabular-nums"
                      style={{ color: "var(--c-secondary)", perspective: 300 }}
                    >
                      <FlipDigit value={v} />
                    </span>
                    <span className="font-serif mt-1 block text-[14px] opacity-70">
                      {l}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

function groupByDay(events: InvitationData["events"]) {
  const days = new Map<string, InvitationData["events"]>();
  for (const ev of events)
    days.set(ev.date, [...(days.get(ev.date) ?? []), ev]);
  return [...days.values()];
}

function Schedule({ data }: { data: InvitationData }) {
  const t = archCopy(data);
  return (
    <Section>
      <Title>{t("scheduleTitle")}</Title>
      <ol className="mx-auto mt-10 grid max-w-md gap-8">
        {groupByDay(data.events).map((day) => {
          const cover = day.find((ev) => ev.image)?.image;
          return (
            <li
              key={day[0].date}
              className="overflow-hidden rounded-[28px] border px-6 pb-8 pt-7 text-center shadow-[0_18px_40px_-28px_rgba(60,20,20,.45)]"
              style={{
                background: "var(--c-card)",
                borderColor:
                  "color-mix(in oklab, var(--c-accent) 55%, transparent)",
              }}
            >
              {cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cover}
                  alt=""
                  className="-mx-6 -mt-7 mb-6 block w-[calc(100%+3rem)] max-w-none"
                  loading="lazy"
                />
              )}
              <div className="text-[clamp(13px,3.6vw,16px)]">
                <DateRow date={parseLocal(day[0].date)} showYear={false} />
              </div>
              <ul className="mt-2">
                {day.map((ev, i) => {
                  const when = parseLocal(ev.date, ev.time);
                  const place = [ev.venue, ev.address]
                    .filter(Boolean)
                    .join(", ");
                  return (
                    <li key={ev.id} className="pt-5">
                      {i > 0 && (
                        <HeartRule
                          className="mb-5 text-[11px] opacity-50"
                          width="4rem"
                        />
                      )}
                      <h3
                        className="font-arch-script text-[clamp(34px,9vw,44px)] leading-tight"
                        style={{ color: "var(--c-secondary)" }}
                      >
                        {ev.title}
                      </h3>
                      <div className="font-serif mt-1 grid gap-0.5 text-[18px] leading-snug">
                        {ev.time && (
                          <p className="font-display text-[14px] tracking-[0.12em] lining-nums">
                            {formatTime(when)}
                          </p>
                        )}
                        {ev.venue && (
                          <p className="font-semibold">{ev.venue}</p>
                        )}
                        {ev.address && ev.address !== ev.venue && (
                          <p className="opacity-75">{ev.address}</p>
                        )}
                        {ev.note && (
                          <p className="italic opacity-75">{ev.note}</p>
                        )}
                      </div>
                      {ev.address && (
                        <a
                          href={mapsDirectionsUrl(place)}
                          target="_blank"
                          rel="noreferrer"
                          className="font-serif mt-2 inline-block text-[15px] font-semibold underline decoration-1 underline-offset-4"
                          style={{ color: "var(--c-secondary)" }}
                        >
                          {t("directions")}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Gallery({ data }: { data: InvitationData }) {
  const t = archCopy(data);
  const [open, setOpen] = useState<number | null>(null);
  const photos = data.photos;
  if (!photos.length) return null;
  return (
    <section className="py-14">
      <Title>{t("galleryTitle")}</Title>
      <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[12vw] pb-4">
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Open photo ${i + 1}`}
            className={`h-[min(70vw,360px)] w-[min(52vw,270px)] shrink-0 snap-center overflow-hidden border ${ARCH_TOP}`}
            style={{ borderColor: "var(--c-accent)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.src}
              alt={p.caption || ""}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>
      {open !== null && photos[open] && (
        <Lightbox
          index={open}
          count={photos.length}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photos[open].src}
            alt={photos[open].caption || "Photo"}
            className="max-h-[85dvh] max-w-[92vw] rounded-lg object-contain"
          />
        </Lightbox>
      )}
    </section>
  );
}

export function ArchInvitation({ data }: InvitationProps) {
  const root = useRef<HTMLDivElement>(null);
  const t = archCopy(data);
  const art = archArt(data);
  const [a, b] = orderedNames(data);
  const bride = {
    name: data.bride,
    family: data.brideFamily,
    prefix: t("daughterOf"),
    photo: data.portraits.bride,
  };
  const groom = {
    name: data.groom,
    family: data.groomFamily,
    prefix: t("sonOf"),
    photo: data.portraits.groom,
  };
  const couple =
    data.nameOrder === "groom-first" ? [groom, bride] : [bride, groom];
  const place = [data.venue, data.address].filter(Boolean).join(", ");

  useGSAP(
    () => {
      gsap.fromTo(".hero-wrap", { opacity: 0 }, { opacity: 1, duration: 1.2 });
      gsap.to(".a-lanterns", {
        rotation: 1.6,
        duration: 2.4,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        transformOrigin: "50% 0%",
      });
      gsap.to(".a-cue", {
        y: 5,
        duration: 1,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
    },
    { scope: root },
  );

  return (
    <main
      ref={root}
      className="arch-theme font-serif relative overflow-hidden"
      style={{ background: "var(--c-base)", color: "var(--c-ink)" }}
    >
      <section className="hero-wrap relative h-dvh min-h-[600px]">
        <ArchHero
          data={data}
          cue={<ScrollCue label={t("scrollCue")} href="#couple" />}
        />
      </section>

      <Section id="couple">
        <Title>{t("coupleTitle")}</Title>
        <div className="mt-10 grid grid-cols-2 gap-5">
          {couple.map((c) => (
            <div key={c.name} className="text-center">
              <Portrait photo={c.photo} name={c.name} />
              <p
                className="font-arch-script mt-4 text-[clamp(34px,9vw,44px)] leading-tight"
                style={{ color: "var(--c-secondary)" }}
              >
                {c.name}
              </p>
              {c.family && (
                <p className="mt-1 text-[16px] leading-snug">
                  <span className="italic opacity-70">{c.prefix}</span>
                  <br />
                  {c.family}
                </p>
              )}
            </div>
          ))}
        </div>
        <figure className="relative -mx-6 mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HANDS.src}
            alt=""
            loading="lazy"
            className="block w-full opacity-45 mix-blend-multiply"
            style={{
              aspectRatio: HANDS.ratio,
              maskImage:
                "linear-gradient(to right, transparent, #000 14%, #000 86%, transparent), linear-gradient(to bottom, transparent, #000 18%, #000 70%, transparent)",
              maskComposite: "intersect",
            }}
          />
          <figcaption className="relative -mt-[15%] px-6 text-center">
            <span
              className="font-arch-script block text-[clamp(32px,8.5vw,44px)] leading-tight"
              style={{ color: "var(--c-secondary)" }}
            >
              {t("handsLine")}
            </span>
            {data.message && (
              <span className="mx-auto mt-4 block max-w-[34ch] text-[19px] italic leading-relaxed opacity-85">
                {data.message}
              </span>
            )}
          </figcaption>
        </figure>
      </Section>

      <Countdown data={data} />

      {data.story && (
        <Section>
          <Title>{t("storyTitle")}</Title>
          <p className="mx-auto mt-8 max-w-[38ch] text-center text-[19px] leading-[1.7]">
            {data.story}
          </p>
        </Section>
      )}

      {data.events.length > 0 && <Schedule data={data} />}
      <Gallery data={data} />

      {data.venue && (
        <Section className="text-center">
          <Title>{t("venueTitle")}</Title>
          <p
            className="mt-8 text-[24px] font-semibold"
            style={{ color: "var(--c-secondary)" }}
          >
            {data.venue}
          </p>
          {data.address && (
            <p className="mt-1 text-[18px] opacity-75">{data.address}</p>
          )}
          <a
            href={mapsDirectionsUrl(place)}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block rounded-full px-6 py-3 text-[15px] font-semibold tracking-[0.12em] uppercase transition hover:brightness-110"
            style={{ background: "var(--c-secondary)", color: "var(--c-card)" }}
          >
            {t("directions")}
          </a>
          <div
            className={`mx-auto mt-8 overflow-hidden border ${ARCH_TOP}`}
            style={{ borderColor: "var(--c-accent)" }}
          >
            <iframe
              title={`Map of ${data.venue}`}
              src={mapsEmbedUrl(place)}
              className="h-96 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Section>
      )}

      {data.hashtag && (
        <Section className="text-center">
          <Title>{t("hashtagTitle")}</Title>
          <p
            className="mt-6 text-[clamp(26px,7vw,36px)] font-semibold"
            style={{ color: "var(--c-secondary)" }}
          >
            {data.hashtag}
          </p>
          <p className="mx-auto mt-2 max-w-[32ch] text-[17px] opacity-75">
            {t("hashtagNote")}
          </p>
          {/* <HashtagCopy
            tag={data.hashtag}
            buttonClass="mt-5 rounded-full border px-5 py-2.5 text-[15px] font-semibold border-[var(--c-secondary)] text-[var(--c-secondary)]"
          /> */}
        </Section>
      )}

      <Section>
        <RsvpStepper
          events={data.events}
          rsvpBy={data.rsvpBy}
          eyebrow=""
          title={t("rsvpTitle")}
          stepLabels={["Events", "Details", "Duas"]}
          thanksTitle={t("thanksTitle")}
          thanksYes={t("thanksYes")}
          thanksNo={t("thanksNo")}
        />
      </Section>

      <footer className="relative overflow-hidden pb-36 pt-10 text-center">
        {art.lanterns && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={LANTERNS.src} alt="" className="a-lanterns mx-auto w-24" />
        )}
        <p
          className="font-arch-callig mt-6 text-[34px]"
          style={{ color: "var(--c-secondary)" }}
          dir="rtl"
          lang="ar"
        >
          {t("footerArabic")}
        </p>
        <p className="mx-auto mt-2 max-w-[30ch] text-[20px] italic">
          {t("footerLine")}
        </p>
        <p
          className="font-arch-script relative z-10 mt-4 text-[40px] leading-none"
          style={{ color: "var(--c-secondary)" }}
        >
          {a} &amp; {b}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={art.flora}
          alt=""
          className="pointer-events-none absolute -bottom-16 -left-20 w-64 rotate-[28deg] opacity-90"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={art.flora}
          alt=""
          className="pointer-events-none absolute -bottom-16 -right-20 w-64 -scale-x-100 -rotate-[28deg] opacity-90"
        />
      </footer>
    </main>
  );
}
