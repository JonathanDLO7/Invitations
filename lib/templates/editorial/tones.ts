import type { ToneScheme } from "@/lib/templates/wedding-classic/section-tones";

export const editorialToneScheme: ToneScheme = {
  preferred: {
    countdown: "soft",
    story: "base",
    verse: "dark",
    gallery: "cream",
    itinerary: "base",
    dressCode: "soft",
    gifts: "cream",
    location: "base",
    rsvp: "dark",
  },
  alternatives: {
    countdown: ["base", "cream", "tint"],
    story: ["cream", "soft", "tint"],
    verse: ["soft", "tint", "cream"],
    gallery: ["base", "soft", "tint"],
    itinerary: ["cream", "soft", "tint"],
    dressCode: ["base", "cream", "tint"],
    gifts: ["base", "soft", "tint"],
    location: ["cream", "soft", "tint"],
    rsvp: ["soft", "cream", "tint"],
  },
};
