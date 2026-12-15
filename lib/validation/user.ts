import { z } from "zod";
import type { ActionState } from "@/lib/validation/common";

export const appRoles = ["admin", "staff", "cliente"] as const;

export const createUserSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  full_name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(120, "Máximo 120 caracteres"),
  role: z.enum(appRoles),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "Máximo 72 caracteres"),
});

export const updateUserRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(appRoles),
});

export const deleteUserSchema = z.object({
  userId: z.string().uuid(),
});

export const linkClientUserSchema = z.object({
  userId: z.string().uuid(),
  clientId: z.string().uuid(),
});

export type UserActionState = ActionState & {
  link?: string;
};
