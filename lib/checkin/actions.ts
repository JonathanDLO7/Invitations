"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guard";
import type { ActionState } from "@/lib/validation/common";

export type CheckinActionState = ActionState & {
  checkedInPasses?: number;
};

function revalidateCheckin(eventId: string, guestId?: string) {
  revalidatePath(`/admin/events/${eventId}/checkin`);
  revalidatePath(`/admin/events/${eventId}/reports`);
  revalidatePath(`/cliente/${eventId}/reports`);
  revalidatePath(`/admin/events/${eventId}`);
  revalidatePath(`/admin/events/${eventId}/guests`);
  if (guestId) {
    revalidatePath(`/admin/events/${eventId}/guests/${guestId}`);
    revalidatePath(`/cliente/${eventId}/guests/${guestId}`);
  }
}

function mapCheckinError(message: string) {
  if (message.includes("Pases excedidos")) {
    return "No puedes registrar más pases de los otorgados.";
  }
  if (message.includes("No autorizado")) {
    return "No tienes permiso para registrar check-in.";
  }
  if (message.includes("Invitado no encontrado")) {
    return "El invitado no existe.";
  }
  return message;
}

export async function checkInGuestAction(
  _state: CheckinActionState,
  formData: FormData,
): Promise<CheckinActionState> {
  const { supabase } = await requireStaff();

  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const guestId = z.string().uuid().safeParse(formData.get("guestId"));
  const passes = z.coerce.number().int().min(1).max(50).safeParse(formData.get("passes"));
  const method = z.enum(["qr", "manual"]).safeParse(formData.get("method"));

  if (!eventId.success || !guestId.success || !passes.success || !method.success) {
    return { ok: false, message: "Datos de check-in inválidos." };
  }

  const { data, error } = await supabase.rpc("check_in_guest", {
    p_guest_id: guestId.data,
    p_passes: passes.data,
    p_method: method.data,
  });

  if (error) {
    return { ok: false, message: mapCheckinError(error.message) };
  }

  revalidateCheckin(eventId.data, guestId.data);

  const result = data as { checked_in_passes?: number } | null;
  return {
    ok: true,
    message: "Check-in registrado.",
    checkedInPasses: result?.checked_in_passes,
  };
}

export async function undoCheckinAction(
  _state: CheckinActionState,
  formData: FormData,
): Promise<CheckinActionState> {
  const { supabase } = await requireStaff();

  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const checkinId = z.string().uuid().safeParse(formData.get("checkinId"));

  if (!eventId.success || !checkinId.success) {
    return { ok: false, message: "Check-in inválido." };
  }

  const { error } = await supabase.rpc("undo_checkin", {
    p_checkin_id: checkinId.data,
  });

  if (error) {
    return { ok: false, message: `No se pudo deshacer: ${error.message}` };
  }

  revalidateCheckin(eventId.data);
  return { ok: true, message: "Check-in deshecho." };
}
