import {
  contrastRatio,
  defaultPalette,
  toneSurfaces,
  type ToneSurfaces,
} from "./palette";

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

export type SectionTone = "base" | "cream" | "soft" | "tint" | "dark";

export const MIN_SECTION_CONTRAST = 1.12;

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
  story: ["cream", "soft", "tint"],
  verse: ["base", "cream", "tint"],
  gallery: ["base", "soft", "tint"],
  itinerary: ["cream", "soft", "tint"],
  dressCode: ["base", "cream", "tint"],
  gifts: ["soft", "cream", "tint"],
  location: ["base", "soft", "tint"],
  rsvp: ["base", "cream", "tint"],
};

export type ToneScheme = {
  preferred: Record<ContentSectionKey, SectionTone>;
  alternatives: Record<ContentSectionKey, readonly Exclude<SectionTone, "dark">[]>;
};

export const defaultToneScheme: ToneScheme = {
  preferred: preferredSectionTones,
  alternatives: alternativeSectionTones,
};

const defaultSurfaces = toneSurfaces(defaultPalette);

function isDistinct(
  candidate: SectionTone,
  previous: SectionTone,
  surfaces: ToneSurfaces,
) {
  return contrastRatio(surfaces[candidate], surfaces[previous]) >= MIN_SECTION_CONTRAST;
}

export function resolveSectionTones(
  visibleKeys: readonly ContentSectionKey[],
  surfaces: ToneSurfaces = defaultSurfaces,
  previousTone: SectionTone = "base",
  scheme: ToneScheme = defaultToneScheme,
): Record<ContentSectionKey, SectionTone> {
  const tones = { ...scheme.preferred };
  let previous = previousTone;

  for (const key of visibleKeys) {
    const preferred = scheme.preferred[key];

    if (preferred === "dark") {
      tones[key] = "dark";
      previous = "dark";
      continue;
    }

    let tone = preferred;

    if (tone === previous || !isDistinct(tone, previous, surfaces)) {
      const alternative = scheme.alternatives[key].find(
        (candidate) => candidate !== previous && isDistinct(candidate, previous, surfaces),
      );
      tone = alternative ?? "tint";
    }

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
      return "bg-sand";
    case "tint":
      return "bg-[var(--tone-tint)]";
    case "dark":
      return "bg-sage-dark";
    default:
      return "";
  }
}
