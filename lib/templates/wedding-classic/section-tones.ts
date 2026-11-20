export const contentSectionKeys = [
  "countdown",
  "story",
  "verse",
  "gallery",
  "itinerary",
  "dressCode",
  "gifts",
  "location",
  "rsvp",
] as const;

export type ContentSectionKey = (typeof contentSectionKeys)[number];

export type SectionTone = "base" | "cream" | "soft" | "dark";

export const preferredSectionTones: Record<ContentSectionKey, SectionTone> = {
  countdown: "dark",
  story: "base",
  verse: "soft",
  gallery: "cream",
  itinerary: "base",
  dressCode: "soft",
  gifts: "base",
  location: "cream",
  rsvp: "soft",
};

const alternativeSectionTones: Record<
  ContentSectionKey,
  readonly Exclude<SectionTone, "dark">[]
> = {
  countdown: [],
  story: ["cream", "soft"],
  verse: ["base", "cream"],
  gallery: ["base", "soft"],
  itinerary: ["cream", "soft"],
  dressCode: ["base", "cream"],
  gifts: ["soft", "cream"],
  location: ["base", "soft"],
  rsvp: ["base", "cream"],
};

export function resolveSectionTones(
  visibleKeys: readonly ContentSectionKey[],
  previousTone: SectionTone = "base",
): Record<ContentSectionKey, SectionTone> {
  const tones = { ...preferredSectionTones };
  let previous = previousTone;

  for (const key of visibleKeys) {
    const preferred = preferredSectionTones[key];

    if (preferred === "dark") {
      tones[key] = "dark";
      previous = "dark";
      continue;
    }

    const tone =
      preferred === previous
        ? (alternativeSectionTones[key].find((candidate) => candidate !== previous) ??
          preferred)
        : preferred;

    tones[key] = tone;
    previous = tone;
  }

  return tones;
}

export function sectionToneClass(tone: SectionTone): string {
  switch (tone) {
    case "cream":
      return "bg-cream";
    case "soft":
      return "bg-sand/60";
    case "dark":
      return "bg-sage-dark";
    default:
      return "";
  }
}
