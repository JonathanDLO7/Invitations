"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guard";
import type { ActionState } from "@/lib/validation/common";
import {
  enqueueInvitationEmails,
  enqueueReminderEmails,
  processNotificationQueue,
} from "./queue";

export type NotificationActionState = ActionState & {
  sent?: number;
  dryRun?: number;
  failed?: number;
  queued?: number;
  skipped?: number;
};

function revalidateEvent(eventId: string, guestId?: string) {
  revalidatePath(`/admin/events/${eventId}`);
  revalidatePath(`/admin/events/${eventId}/guests`);
  if (guestId) {
    revalidatePath(`/admin/events/${eventId}/guests/${guestId}`);
  }
}

function resultMessage(result: Awaited<ReturnType<typeof processNotificationQueue>>) {
  if (result.dryRun > 0 && result.sent === 0 && result.failed === 0) {
    return "Correo simulado (dry-run). Configura Resend para enviar de verdad.";
  }
  if (result.sent > 0 && result.failed === 0) {
    return `Correos enviados: ${result.sent}.`;
  }
  if (result.dryRun > 0 && result.failed === 0) {
    return `Simulados: ${result.dryRun}. Configura Resend para envío real.`;
  }
  return `Enviados: ${result.sent} · Simulados: ${result.dryRun} · Fallidos: ${result.failed}.`;
}

export async function sendGuestInvitationEmailAction(
  _state: NotificationActionState,
  formData: FormData,
): Promise<NotificationActionState> {
  const { supabase } = await requireStaff();
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const guestId = z.string().uuid().safeParse(formData.get("guestId"));

  if (!eventId.success || !guestId.success) {
    return { ok: false, message: "Invitado inválido." };
  }

  const enqueued = await enqueueInvitationEmails(supabase, eventId.data, [guestId.data]);
  if (!enqueued.ok) {
    return { ok: false, message: enqueued.message, skipped: enqueued.skipped };
  }

  const result = await processNotificationQueue(5);
  revalidateEvent(eventId.data, guestId.data);

  return {
    ok: true,
    message: resultMessage(result),
    queued: enqueued.enqueued,
    skipped: enqueued.skipped,
    ...result,
  };
}

export async function sendEventInvitationsAction(
  _state: NotificationActionState,
  formData: FormData,
): Promise<NotificationActionState> {
  const { supabase } = await requireStaff();
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));

  if (!eventId.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const enqueued = await enqueueInvitationEmails(supabase, eventId.data);
  if (!enqueued.ok) {
    return { ok: false, message: enqueued.message, skipped: enqueued.skipped };
  }

  const result = await processNotificationQueue(20);
  revalidateEvent(eventId.data);

  return {
    ok: true,
    message: resultMessage(result),
    queued: enqueued.enqueued,
    skipped: enqueued.skipped,
    ...result,
  };
}

export async function sendEventRemindersAction(
  _state: NotificationActionState,
  formData: FormData,
): Promise<NotificationActionState> {
  const { supabase } = await requireStaff();
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));

  if (!eventId.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const enqueued = await enqueueReminderEmails(supabase, eventId.data);
  if (!enqueued.ok) {
    return { ok: false, message: enqueued.message, skipped: enqueued.skipped };
  }

  const result = await processNotificationQueue(20);
  revalidateEvent(eventId.data);

  return {
    ok: true,
    message: resultMessage(result),
    queued: enqueued.enqueued,
    skipped: enqueued.skipped,
    ...result,
  };
}

export async function processNotificationQueueAction(): Promise<NotificationActionState> {
  await requireStaff();
  const result = await processNotificationQueue(50);
  return { ok: true, message: resultMessage(result), ...result };
}
