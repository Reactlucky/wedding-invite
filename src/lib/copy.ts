import type { InvitationData, TemplateId } from "./types";

export interface CopyEntry {
  label: string;
  value: string;
  long?: boolean;
  arabic?: boolean;
}

export const NIKAH2_COPY = {
  bismillah: { label: "Opening blessing (Arabic)", value: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", arabic: true },
  bismillahMeaning: { label: "Opening blessing (meaning)", value: "In the name of Allah, the Most Gracious, the Most Merciful" },
  enterButton: { label: "Enter button", value: "Tap to enter ✨" },
  heroBlessing: { label: "Line above the plaque", value: "With the blessings of Allah & our families" },
  plaqueArabic: { label: "Plaque word (Arabic)", value: "نِكَاح", arabic: true },
  plaqueTitle: { label: "Plaque title", value: "The Nikah of" },
  heroRequest: { label: "Invitation line (new line = line break)", value: "Request the honour\nof your presence", long: true },
  scrollCue: { label: "Scroll hint", value: "Scroll to enter ↓" },
  coupleEyebrow: { label: "Couple · small heading", value: "The bride & the groom" },
  coupleTitle: { label: "Couple · heading", value: "Two souls, one path" },
  countdownLabel: { label: "Countdown · label", value: "Counting the days to Qubool" },
  countdownDone: { label: "Countdown · on the day", value: "Alhamdulillah, the day is here" },
  storyEyebrow: { label: "Story · small heading", value: "How it was written" },
  storyTitle: { label: "Story · heading", value: "Our Story" },
  storyStart: { label: "Story · start of the route", value: "Where it began" },
  scheduleEyebrow: { label: "Schedule · small heading", value: "The celebrations" },
  scheduleTitle: { label: "Schedule · heading", value: "Wedding Schedule" },
  upNext: { label: "Schedule · next-event badge", value: "Up next" },
  eventDirections: { label: "Schedule · directions link", value: "Directions →" },
  galleryEyebrow: { label: "Gallery · small heading", value: "Moments we cherish" },
  galleryTitle: { label: "Gallery · heading", value: "Through the Arches" },
  gallerySwipe: { label: "Gallery · swipe hint", value: "Swipe through the arches →" },
  venueEyebrow: { label: "Venue · small heading", value: "Where we gather" },
  venueTitle: { label: "Venue · heading", value: "The Venue" },
  venuePlaque: { label: "Venue · plaque label", value: "Destination" },
  directions: { label: "Venue · directions button", value: "Get directions" },
  hashtagEyebrow: { label: "Hashtag · small heading", value: "Share the moments" },
  hashtagNote: { label: "Hashtag · note", value: "Tag your photos and duas so we can treasure them forever.", long: true },
  rsvpEyebrow: { label: "RSVP · small heading", value: "Kindly respond" },
  rsvpTitle: { label: "RSVP · heading", value: "Will you join us?" },
  thanksTitle: { label: "RSVP · thank-you heading", value: "JazakAllah khair!" },
  thanksYes: { label: "RSVP · reply when attending", value: "Your reply is received. We look forward to celebrating with you, in sha Allah.", long: true },
  thanksNo: { label: "RSVP · reply when declining", value: "You will be missed. Please keep us in your duas.", long: true },
  footerArabic: { label: "Footer blessing (Arabic)", value: "جَزَاكُمُ ٱللَّٰهُ خَيْرًا", arabic: true },
  footerLine: { label: "Footer line", value: "Your presence and prayers are our greatest gift" },
  footerSign: { label: "Footer sign-off (names follow)", value: "With love," },
} satisfies Record<string, CopyEntry>;

export const ARCH_COPY = {
  calligraphy: { label: "Calligraphy at the top (Arabic)", value: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", arabic: true },
  blessing: { label: "Lines above the names (new line = line break)", value: "Together with their families\nWith the blessings of Allah", long: true },
  closing: { label: "Line below the date (new line = line break)", value: "We look forward to\ncelebrating with you.", long: true },
  invitedTitle: { label: "Popup · heading", value: "You're invited" },
  invitedLine: { label: "Popup · line above the names", value: "to the Nikaah of" },
  openButton: { label: "Popup · button", value: "Open invitation" },
  soundHint: { label: "Popup · sound hint", value: "Best with your sound on" },
  scrollCue: { label: "Scroll hint", value: "Scroll down" },
  coupleTitle: { label: "Couple · heading", value: "The Bride & Groom" },
  daughterOf: { label: "Couple · bride's family prefix", value: "Daughter of" },
  sonOf: { label: "Couple · groom's family prefix", value: "Son of" },
  handsLine: { label: "Couple · line under the joined hands", value: "Two hearts, one promise" },
  countdownTitle: { label: "Countdown · heading", value: "Counting the days" },
  scratchHint: { label: "Countdown · scratch-heart hint", value: "Scratch the heart to reveal the date" },
  scratchDone: { label: "Countdown · line after the heart is scratched", value: "Save the date · In sha Allah" },
  countdownDone: { label: "Countdown · on the day", value: "Alhamdulillah, the day is here" },
  storyTitle: { label: "Story · heading", value: "Our Story" },
  scheduleTitle: { label: "Schedule · heading", value: "The Celebrations" },
  directions: { label: "Directions link", value: "Directions" },
  galleryTitle: { label: "Gallery · heading", value: "Moments" },
  venueTitle: { label: "Venue · heading", value: "The Venue" },
  hashtagTitle: { label: "Hashtag · heading", value: "Share the moments" },
  hashtagNote: { label: "Hashtag · note", value: "Tag your photos and duas so we can treasure them forever.", long: true },
  rsvpTitle: { label: "RSVP · heading", value: "Will you join us?" },
  thanksTitle: { label: "RSVP · thank-you heading", value: "JazakAllah khair" },
  thanksYes: { label: "RSVP · reply when attending", value: "Your reply is received. We look forward to celebrating with you, in sha Allah.", long: true },
  thanksNo: { label: "RSVP · reply when declining", value: "You will be missed. Please keep us in your duas.", long: true },
  footerArabic: { label: "Footer blessing (Arabic)", value: "جَزَاكُمُ ٱللَّٰهُ خَيْرًا", arabic: true },
  footerLine: { label: "Footer line", value: "Your presence and prayers are our greatest gift" },
} satisfies Record<string, CopyEntry>;

/** Editable wording per template, shown in the editor's Wording panel. */
export const TEMPLATE_COPY: Partial<Record<TemplateId, Record<string, CopyEntry>>> = {
  nikah2: NIKAH2_COPY,
  arch: ARCH_COPY,
};

export function copyFor<K extends string>(data: InvitationData, template: TemplateId, entries: Record<K, CopyEntry>) {
  return (key: K) => data.copy[`${template}.${key}`]?.trim() || entries[key].value;
}

export const nikah2Copy = (data: InvitationData) => copyFor(data, "nikah2", NIKAH2_COPY);
export const archCopy = (data: InvitationData) => copyFor(data, "arch", ARCH_COPY);
