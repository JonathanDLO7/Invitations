import { z } from "zod";

export type ActionState = {
  ok: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

export const initialActionState: ActionState = { ok: false };

export function formToObject(formData: FormData) {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      values[key] = value;
    }
  }
  return values;
}

export function toFieldErrors(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const optionalText = z.preprocess(
  emptyToUndefined,
  z.string().trim().max(2000, "Máximo 2000 caracteres").optional(),
);

export const optionalEmail = z.preprocess(
  emptyToUndefined,
  z.string().trim().email("Correo inválido").optional(),
);

export const optionalUuid = z.preprocess(
  emptyToUndefined,
  z.string().uuid("Selecciona una opción válida").optional(),
);

export const optionalHttpsUrl = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .url("URL inválida")
    .refine((value) => value.startsWith("https://"), "La URL debe usar https")
    .optional(),
);
