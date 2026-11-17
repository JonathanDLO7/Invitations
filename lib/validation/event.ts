import { z } from "zod";
import { optionalHttpsUrl, optionalText } from "./common";

const isoDateTime = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Fecha inválida");

const optionalIsoDateTime = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  isoDateTime.optional(),
);

export const eventTypes = ["wedding", "quince", "birthday", "corporate", "other"] as const;
export const eventStatuses = ["draft", "active", "closed"] as const;

export const eventFormSchema = z
  .object({
    client_id: z.string().uuid("Cliente inválido"),
    title: z.string().trim().min(1, "El título es obligatorio").max(160, "Máximo 160 caracteres"),
    host_names: z
      .string()
      .trim()
      .min(1, "Los nombres de los festejados son obligatorios")
      .max(160, "Máximo 160 caracteres"),
    event_type: z.enum(eventTypes),
    status: z.enum(eventStatuses),
    event_date: isoDateTime,
    timezone: z.string().min(1, "Selecciona una zona horaria"),
    rsvp_deadline: isoDateTime,
    template_key: z.string().min(1, "Selecciona una plantilla"),
    ceremony_name: optionalText,
    ceremony_address: optionalText,
    ceremony_maps_url: optionalHttpsUrl,
    ceremony_starts_at: optionalIsoDateTime,
    reception_name: optionalText,
    reception_address: optionalText,
    reception_maps_url: optionalHttpsUrl,
    reception_starts_at: optionalIsoDateTime,
  })
  .refine((value) => new Date(value.rsvp_deadline) <= new Date(value.event_date), {
    message: "La fecha límite debe ser anterior o igual a la fecha del evento",
    path: ["rsvp_deadline"],
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;

export const eventLocationsSchema = z.object({
  ceremony_name: optionalText,
  ceremony_address: optionalText,
  ceremony_maps_url: optionalHttpsUrl,
  ceremony_starts_at: optionalIsoDateTime,
  reception_name: optionalText,
  reception_address: optionalText,
  reception_maps_url: optionalHttpsUrl,
  reception_starts_at: optionalIsoDateTime,
});

export type EventLocationsValues = z.infer<typeof eventLocationsSchema>;
