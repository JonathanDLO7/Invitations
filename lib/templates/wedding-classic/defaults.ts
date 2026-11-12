import { weddingConfigSchema, type WeddingConfig } from "./schema";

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

export function createDefaultWeddingConfig(hostNames: string, city = "México"): WeddingConfig {
  const [firstName, secondName] = splitHostNames(hostNames);
  const monogram = secondName
    ? `${firstName.charAt(0)} & ${secondName.charAt(0)}`
    : firstName.charAt(0) || "&";

  return weddingConfigSchema.parse({
    couple: {
      firstName: firstName || "Festejados",
      secondName,
      monogram,
      tagline: "¡Nos casamos!",
    },
    hero: {
      city: city || "México",
    },
    gallery: [],
    itinerary: [],
    gifts: [],
    rsvp: {},
    sections: {
      countdown: true,
      story: false,
      gallery: false,
      itinerary: false,
      dressCode: false,
      gifts: false,
      location: true,
      rsvp: true,
    },
  });
}
