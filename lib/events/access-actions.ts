"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guard";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionState } from "@/lib/validation/common";

function revalidateAccess(eventId: string) {
  revalidatePath(`/admin/events/${eventId}`);
  revalidatePath(`/cliente/${eventId}/guests`);
  revalidatePath("/cliente");
}

export async function assignClientAccessAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const email = z
    .string()
    .trim()
    .email("Correo inválido")
    .safeParse(formData.get("email"));

  if (!eventId.success || !email.success) {
    return { ok: false, message: "Correo o evento inválido." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });

  if (error) {
    return { ok: false, message: "No se pudieron consultar los usuarios." };
  }

  const user = data.users.find(
    (candidate) => candidate.email?.toLowerCase() === email.data.toLowerCase(),
  );

  if (!user) {
    return {
      ok: false,
      message:
        "No existe un usuario con ese correo. Créalo en Supabase → Authentication → Users y vuelve a intentarlo.",
    };
  }

  const { error: memberError } = await supabase.from("event_members").upsert(
    {
      event_id: eventId.data,
      user_id: user.id,
      role: "cliente",
    },
    { onConflict: "event_id,user_id" },
  );

  if (memberError) {
    return { ok: false, message: `No se pudo asignar el acceso: ${memberError.message}` };
  }

  revalidateAccess(eventId.data);

  return {
    ok: true,
    message: "Acceso asignado. El cliente ya puede entrar a este evento.",
  };
}

export async function removeClientAccessAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const userId = z.string().uuid().safeParse(formData.get("userId"));

  if (!eventId.success || !userId.success) {
    return { ok: false, message: "Datos inválidos." };
  }

  const { error } = await supabase
    .from("event_members")
    .delete()
    .eq("event_id", eventId.data)
    .eq("user_id", userId.data);

  if (error) {
    return { ok: false, message: `No se pudo retirar el acceso: ${error.message}` };
  }

  revalidateAccess(eventId.data);
  return { ok: true, message: "Acceso retirado." };
}
