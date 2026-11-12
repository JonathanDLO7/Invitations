import { z } from "zod";
import { optionalEmail, optionalText, optionalUuid } from "./common";

export const guestFormSchema = z.object({
  full_name: z.string().trim().min(1, "El nombre es obligatorio").max(160, "Máximo 160 caracteres"),
  email: optionalEmail,
  phone: optionalText,
  group_id: optionalUuid,
  passes_granted: z.coerce
    .number()
    .int("Usa un número entero")
    .min(0, "Mínimo 0 pases")
    .max(50, "Máximo 50 pases"),
  table_name: optionalText,
  notes: optionalText,
});

export type GuestFormValues = z.infer<typeof guestFormSchema>;

export const rsvpFormSchema = z.object({
  intent: z.enum(["confirmed", "declined"]),
  passes: z.coerce.number().int().min(0).max(100),
});

export type RsvpFormValues = z.infer<typeof rsvpFormSchema>;

export const groupFormSchema = z.object({
  name: z.string().trim().min(1, "El nombre del grupo es obligatorio").max(80),
  notes: optionalText,
});

export type GroupFormValues = z.infer<typeof groupFormSchema>;
