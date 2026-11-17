import { z } from "zod";
import { defaultPalette, paletteSchema } from "./palette";
import { monogramStyles } from "./monogram";

const httpsUrl = z
  .string()
  .url("Debe ser una URL válida")
  .refine((value) => value.startsWith("https://"), "La URL debe usar https");

const imageUrl = z.string().min(1, "La imagen es obligatoria");

export const weddingConfigSchema = z.object({
  couple: z.object({
    firstName: z.string().min(1, "El primer nombre es obligatorio"),
    secondName: z.string().default(""),
    monogram: z.string().min(1).optional(),
    monogramStyle: z.enum(monogramStyles).default("classic"),
    tagline: z.string().default("¡Nos casamos!"),
  }),
  hero: z.object({
    city: z.string().min(1, "La ciudad es obligatoria"),
    heroImageUrl: imageUrl.optional(),
    eyebrow: z.string().trim().max(48).optional(),
  }),
  story: z
    .object({
      title: z.string().default("Nuestra historia"),
      body: z.string().min(1, "El texto de la historia es obligatorio"),
    })
    .optional(),
  gallery: z
    .array(
      z.object({
        src: z.string().min(1, "La imagen es obligatoria"),
        alt: z.string().min(1, "La descripción de la imagen es obligatoria"),
      }),
    )
    .default([]),
  itinerary: z
    .array(
      z.object({
        time: z.string().min(1, "La hora es obligatoria"),
        title: z.string().min(1, "El título del momento es obligatorio"),
        description: z.string().optional(),
      }),
    )
    .default([]),
  dressCode: z
    .object({
      title: z.string().default("Código de vestimenta"),
      description: z.string().min(1, "La descripción del código de vestimenta es obligatoria"),
    })
    .optional(),
  gifts: z
    .array(
      z.object({
        label: z.string().min(1, "El nombre de la mesa es obligatorio"),
        url: httpsUrl,
        description: z.string().optional(),
      }),
    )
    .default([]),
  rsvp: z
    .object({
      note: z.string().optional(),
      contactName: z.string().optional(),
      contactPhone: z.string().optional(),
    })
    .default({}),
  palette: paletteSchema.default(defaultPalette),
  music: z
    .object({
      enabled: z.boolean().default(false),
      url: httpsUrl.optional(),
      title: z.string().trim().max(100).optional(),
    })
    .refine((value) => !value.enabled || Boolean(value.url), {
      message: "Sube un archivo o pega un enlace de audio",
      path: ["url"],
    })
    .default({ enabled: false }),
  footer: z
    .object({
      closing: z.string().trim().max(80).default("Con cariño,"),
    })
    .default({ closing: "Con cariño," }),
  intro: z
    .object({
      enabled: z.boolean().default(false),
      prompt: z.string().default("Toca o desliza para abrir"),
      sealText: z.string().max(12).optional(),
    })
    .default({ enabled: false, prompt: "Toca o desliza para abrir" }),
  sections: z
    .object({
      countdown: z.boolean().default(true),
      story: z.boolean().default(true),
      gallery: z.boolean().default(true),
      itinerary: z.boolean().default(true),
      dressCode: z.boolean().default(true),
      gifts: z.boolean().default(true),
      location: z.boolean().default(true),
      rsvp: z.boolean().default(true),
    })
    .default({
      countdown: true,
      story: true,
      gallery: true,
      itinerary: true,
      dressCode: true,
      gifts: true,
      location: true,
      rsvp: true,
    }),
});

export type WeddingConfig = z.infer<typeof weddingConfigSchema>;
