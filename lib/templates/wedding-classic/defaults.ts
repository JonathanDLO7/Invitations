import { getEventCopy, type InvitationEventType } from "@/lib/templates/event-copy";
import { resolveMonogram } from "./monogram";
import { defaultVerse, weddingConfigSchema, type WeddingConfig } from "./schema";

export function splitHostNames(value: string): [string, string] {
  const parts = value
    .split(/\s+(?:y|&|and)\s+/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return [parts[0], parts.slice(1).join(" & ")];
  }

  return [value.trim(), ""];
}

export function createDefaultWeddingConfig(
  hostNames: string,
  city = "México",
  eventType: InvitationEventType = "wedding",
): WeddingConfig {
  const [firstName, secondName] = splitHostNames(hostNames);
  const monogram = resolveMonogram({ firstName, secondName });
  const copy = getEventCopy(eventType);

  return weddingConfigSchema.parse({
    couple: {
      firstName: firstName || "Festejados",
      secondName,
      monogram,
      monogramStyle: "classic",
      tagline: copy.tagline,
    },
    hero: {
      city: city || "México",
      eyebrow: copy.eyebrow,
    },
    verse: defaultVerse,
    galleryLayout: "carousel",
    footer: {
      closing: copy.closing,
    },
    music: {
      enabled: false,
    },
    gallery: [],
    itinerary: [],
    gifts: [],
    rsvp: {},
    sections: {
      countdown: true,
      story: false,
      verse: true,
      gallery: false,
      itinerary: false,
      dressCode: false,
      gifts: false,
      location: true,
      rsvp: true,
    },
  });
}
