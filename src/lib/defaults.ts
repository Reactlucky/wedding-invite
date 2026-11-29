import { THEME_PRESETS } from "./themes";
import { TEMPLATES, type InvitationData } from "./types";

export const DEFAULT_INVITATION: InvitationData = {
  bride: "Sana",
  groom: "Tofik",
  nameOrder: "groom-first",
  brideFamily: "",
  groomFamily: "",
  date: "2027-01-07T21:00",
  venue: "Sahil Park",
  address: "Viramgam",
  city: "Viramgam",
  message: "With the blessings of our families, we invite you to celebrate the wedding of Tofik and Sana.",
  story: "The celebrations are in Viramgam, with the nikaah at Bundi Jn. and the reception at Sahil Park.",
  hashtag: "#TofikWedsSana",
  rsvpBy: "2027-01-10",
  events: [
    {
      id: "baraat",
      title: "Baraat",
      date: "2027-01-07",
      time: "21:00",
      venue: "Viramgam",
      address: "Viramgam",
    },
    {
      id: "nikaah",
      title: "Nikaah",
      date: "2027-01-08",
      time: "21:00",
      venue: "Bundi Jn.",
      address: "Bundi Jn.",
    },
    {
      id: "pithi",
      title: "Pithi, Bhaat, Ratijagah",
      date: "2027-01-09",
      time: "14:00",
      venue: "The residence",
      address: "",
      note: "From 2 PM",
    },
    {
      id: "reception",
      title: "Reception",
      date: "2027-01-10",
      time: "",
      venue: "Sahil Park",
      address: "Viramgam",
      note: "Main reception",
    },
  ],
  photos: [
    { id: "diary-1", src: "/diary/scooter.png", width: 562, height: 532 },
    { id: "diary-2", src: "/diary/walk.png", width: 666, height: 676 },
    { id: "diary-3", src: "/diary/portrait.png", width: 536, height: 576 },
    { id: "diary-4", src: "/diary/silhouette.png", width: 782, height: 610 },
    { id: "diary-5", src: "/diary/bicycle.png", width: 430, height: 384 },
    { id: "diary-6", src: "/diary/henna.png", width: 666, height: 760 },
  ],
  kids: [
    { src: "/kids/kid-1.png", coach: "S5", window: 1 },
    { src: "/kids/kid-3.png", coach: "S5", window: 4 },
    { src: "/kids/kid-4.png", coach: "B1", window: 0 },
    { src: "/kids/kid-2.png", coach: "B1", window: 1 },
    { src: "/kids/kid-5.png", coach: "S4", window: 1, sign: "HELP!" },
    { src: "/kids/kid-6.png", coach: "B1", window: 2 },
    { src: "/kids/kid-7.png", coach: "S3", window: 0 },
    { src: "/kids/kid-10.png", coach: "S3", window: 2 },
    { src: "/kids/kid-9.png", coach: "S2", window: 0 },
    { src: "/kids/kid-8.png", coach: "S2", window: 2 },
  ],
  music: { src: null, volume: 0.7 },
  sounds: {
    "train2.announce": { src: "/announcement.mp3", name: "Announcement" },
    "train2.music": { src: "/wedding-music.mp3", name: "Wedding music" },
  },
  theme: {
    nikah: { preset: "emerald", palette: THEME_PRESETS.nikah[0].palette },
    train: { preset: "sunset", palette: THEME_PRESETS.train[0].palette },
    nikah2: { preset: "ivory-emerald", palette: THEME_PRESETS.nikah2[0].palette },
    train2: { preset: "classic", palette: THEME_PRESETS.train2[0].palette },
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
    kids: Array.isArray(input.kids) ? input.kids : d.kids,
    music: { ...d.music, ...(input.music ?? {}) },
    sounds: input.sounds && typeof input.sounds === "object" ? input.sounds : {},
    theme: Object.fromEntries(
      TEMPLATES.map((t) => [t, { ...d.theme[t], ...(input.theme?.[t] ?? {}) }]),
    ) as InvitationData["theme"],
  };
}

export function orderedNames(data: InvitationData): [string, string] {
  return data.nameOrder === "groom-first" ? [data.groom, data.bride] : [data.bride, data.groom];
}
