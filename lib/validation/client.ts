import { z } from "zod";
import { optionalEmail, optionalText } from "./common";

export const clientFormSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(120, "Máximo 120 caracteres"),
  email: optionalEmail,
  phone: optionalText,
  company: optionalText,
  notes: optionalText,
});

export type ClientFormValues = z.infer<typeof clientFormSchema>;
