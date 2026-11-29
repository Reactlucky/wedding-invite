import { THEME_PRESETS } from "./themes";
import { TEMPLATES, type InvitationData } from "./types";

export const DEFAULT_INVITATION: InvitationData = {
  bride: "Mubbasira",
  groom: "Burhan",
  nameOrder: "bride-first",
  brideFamily: "",
  groomFamily: "",
  date: "2027-01-10T17:00",
  venue: "Sahil Park",
  address: "Viramgam",
  city: "Viramgam",
  message: "With the blessings of Allah, we invite you to celebrate the Nikaah of Mubbasira and Burhan.",
  story: "",
  hashtag: "#MubboWedsBurhan",
  rsvpBy: "",
  events: [
    { id: "haldi", title: "Haldi", date: "2027-01-09", time: "16:00", venue: "The residence", address: "" },
    { id: "bhaat", title: "Bhaat", date: "2027-01-09", time: "19:00", venue: "The residence", address: "" },
    { id: "ratijagah", title: "Ratijagah", date: "2027-01-09", time: "23:00", venue: "The residence", address: "" },
    { id: "nikaah", title: "Nikaah", date: "2027-01-10", time: "17:00", venue: "Sahil Park", address: "Viramgam", image: "/arch/nikaah-save-the-date.webp" },
    { id: "reception", title: "Reception", date: "2027-01-10", time: "19:00", venue: "Sahil Park", address: "Viramgam", note: "From 7 PM onwards" },
  ],
  photos: [],
  portraits: {
    bride: { id: "portrait-bride", src: "/arch/portrait-bride.webp?v=2", width: 480, height: 640 },
    groom: { id: "portrait-groom", src: "/arch/portrait-groom.webp?v=2", width: 480, height: 640 },
  },
  music: { src: null, volume: 0.7 },
  sounds: {
    "train2.announce": { src: "/announcement.mp3", name: "Announcement" },
    "train2.music": { src: "/wedding-music.mp3", name: "Wedding music" },
    "arch.music": { src: "/arch/ranjha-flute.mp3", name: "Ranjha (flute cover)" },
  },
  copy: {},
  theme: {
    nikah: { preset: "emerald", palette: THEME_PRESETS.nikah[0].palette },
    train: { preset: "sunset", palette: THEME_PRESETS.train[0].palette },
    nikah2: { preset: "ivory-emerald", palette: THEME_PRESETS.nikah2[0].palette },
    train2: { preset: "classic", palette: THEME_PRESETS.train2[0].palette },
    arch: { preset: "maroon", palette: THEME_PRESETS.arch[0].palette, variant: "maroon" },
  },
  updatedAt: 0,
};

/** Merge stored (possibly older-shaped) data over defaults so new fields always exist. */
export function normalizeInvitation(input: Partial<InvitationData> | null | undefined): InvitationData {
  const d = DEFAULT_INVITATION;
  if (!input) return structuredClone(d);
  return {
    ...d,
    ...input,
    events: Array.isArray(input.events) ? input.events : d.events,
    photos: Array.isArray(input.photos) ? input.photos : d.photos,
    music: { ...d.music, ...(input.music ?? {}) },
    sounds: input.sounds && typeof input.sounds === "object" ? input.sounds : {},
    copy: input.copy && typeof input.copy === "object" ? input.copy : {},
    portraits: { ...(input.portraits ?? {}) },
    theme: Object.fromEntries(
      TEMPLATES.map((t) => [t, { ...d.theme[t], ...(input.theme?.[t] ?? {}) }]),
    ) as InvitationData["theme"],
  };
}

export function orderedNames(data: InvitationData): [string, string] {
  return data.nameOrder === "groom-first" ? [data.groom, data.bride] : [data.bride, data.groom];
}
