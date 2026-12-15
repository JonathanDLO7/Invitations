"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { formToObject } from "@/lib/validation/common";
import { rsvpFormSchema } from "@/lib/validation/guest";
import {
  getClientIp,
  hashRateKey,
  publicRateLimits,
  rateLimit,
} from "@/lib/security/rate-limit";
import type { LiveRsvpState } from "@/lib/guests/rsvp-state";

const responseSchema = z.object({
  ok: z.boolean(),
  error: z.string().optional(),
  guest: z
    .object({
      id: z.string().uuid(),
      full_name: z.string(),
      passes_granted: z.number(),
      passes_confirmed: z.number(),
      rsvp_status: z.enum(["pending", "confirmed", "declined"]),
    })
    .optional(),
});

const errorMessages: Record<string, string> = {
  invalid_token: "Este enlace no es válido.",
  event_inactive: "La invitación no está disponible.",
  deadline_passed: "La fecha límite para confirmar ya terminó.",
  invalid_passes: "La cantidad de pases no es válida.",
  invalid_status: "La respuesta no es válida.",
};

export async function submitRsvpAction(
  token: string,
  _state: LiveRsvpState,
  formData: FormData,
): Promise<LiveRsvpState> {
  const parsed = rsvpFormSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Revisa los datos e intenta de nuevo." };
  }

  const headerList = await headers();
  const ip = getClientIp(headerList);
  const ipLimit = await rateLimit({
    key: `rsvp-ip:${ip}`,
    ...publicRateLimits.rsvp,
  });
  const tokenLimit = await rateLimit({
    key: `rsvp-token:${hashRateKey(token)}`,
    limit: publicRateLimits.rsvp.limit * 2,
    windowMs: publicRateLimits.rsvp.windowMs,
  });

  if (!ipLimit.success || !tokenLimit.success) {
    return {
      ok: false,
      message: "Demasiados intentos. Espera un momento e intenta de nuevo.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_rsvp", {
    p_token: token,
    p_passes: parsed.data.passes,
    p_status: parsed.data.intent,
  });

  if (error) {
    return {
      ok: false,
      message: "No se pudo guardar tu respuesta. Intenta de nuevo en un momento.",
    };
  }

  const result = responseSchema.safeParse(data);
  if (!result.success) {
    return { ok: false, message: "Respuesta inesperada del servidor." };
  }

  if (!result.data.ok || !result.data.guest) {
    return {
      ok: false,
      message:
        errorMessages[result.data.error ?? ""] ?? "No se pudo guardar tu respuesta.",
    };
  }

  revalidatePath(`/i/${token}`);

  const guest = result.data.guest;
  return {
    ok: true,
    guest: {
      id: guest.id,
      fullName: guest.full_name,
      passesGranted: guest.passes_granted,
      passesConfirmed: guest.passes_confirmed,
      rsvpStatus: guest.rsvp_status,
    },
  };
}
