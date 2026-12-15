import type { ToneScheme } from "@/lib/templates/wedding-classic/section-tones";

export const modernToneScheme: ToneScheme = {
  preferred: {
    countdown: "dark",
    story: "cream",
    verse: "tint",
    gallery: "soft",
    itinerary: "base",
    dressCode: "tint",
    gifts: "cream",
    location: "base",
    rsvp: "dark",
  },
  alternatives: {
    countdown: [],
    story: ["base", "soft", "tint"],
    verse: ["base", "cream", "soft"],
    gallery: ["base", "cream", "tint"],
    itinerary: ["cream", "soft", "tint"],
    dressCode: ["base", "cream", "soft"],
    gifts: ["base", "soft", "tint"],
    location: ["cream", "soft", "tint"],
    rsvp: [],
  },
};
