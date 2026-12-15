"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { formToObject, toFieldErrors, type ActionState } from "@/lib/validation/common";
import { getClientIp, publicRateLimits, rateLimit } from "@/lib/security/rate-limit";

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
});

const passwordSchema = z
  .object({
    password: z.string().min(8, "Mínimo 8 caracteres").max(72, "Máximo 72 caracteres"),
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, {
    message: "Las contraseñas no coinciden",
    path: ["confirm"],
  });

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
}

export async function requestPasswordResetAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = emailSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa el correo.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const headerList = await headers();
  const ip = getClientIp(headerList);
  const limit = await rateLimit({
    key: `reset:${ip}`,
    ...publicRateLimits.passwordReset,
  });

  if (!limit.success) {
    return {
      ok: false,
      message: "Demasiadas solicitudes. Espera unos minutos e intenta de nuevo.",
    };
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/reset-password`,
  });

  return {
    ok: true,
    message:
      "Si el correo existe, te enviamos un enlace para restablecer la contraseña. Revisa también el spam.",
  };
}

export async function updatePasswordAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = passwordSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa la contraseña.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      message: "Tu enlace expiró. Solicita uno nuevo desde “Olvidé mi contraseña”.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      ok: false,
      message:
        error.message === "New password should be different from the old password."
          ? "La nueva contraseña debe ser distinta a la anterior."
          : "No se pudo actualizar la contraseña. Intenta de nuevo.",
    };
  }

  redirect("/dashboard");
}
