import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { createAdminClient } from "@/lib/supabase/admin";
import { decryptGuestToken } from "@/lib/guests/token-crypto";
import { buildInvitationUrl } from "@/lib/guests/tokens";
import { getEventConfig, toInvitationEvent } from "@/lib/events/mapper";
import { sendEmail } from "./email";
import { renderInvitationEmail, renderReminderEmail } from "./templates";

type DB = SupabaseClient<Database>;

export type QueueResult = {
  processed: number;
  sent: number;
  dryRun: number;
  failed: number;
};

async function markFailed(
  admin: DB,
  notificationId: string,
  message: string,
) {
  await admin
    .from("notifications")
    .update({ status: "failed", error: message })
    .eq("id", notificationId);
}

export async function enqueueInvitationEmails(
  supabase: DB,
  eventId: string,
  guestIds?: string[],
) {
  const { data: event } = await supabase
    .from("events")
    .select("id, status")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) {
    return { ok: false, message: "Evento no encontrado.", enqueued: 0, skipped: 0 };
  }

  if (event.status !== "active") {
    return {
      ok: false,
      message: "Publica el evento antes de enviar invitaciones.",
      enqueued: 0,
      skipped: 0,
    };
  }

  let query = supabase
    .from("guests")
    .select("id, email, token_encrypted")
    .eq("event_id", eventId);

  if (guestIds?.length) {
    query = query.in("id", guestIds);
  }

  const { data: guests } = await query;
  const list = guests ?? [];

  const eligible = list.filter(
    (guest) => guest.email?.trim() && guest.token_encrypted,
  );

  const skipped = list.length - eligible.length;

  if (eligible.length === 0) {
    return {
      ok: false,
      message:
        "No hay invitados con correo y link listo. Regenera el enlace de los invitados que falten.",
      enqueued: 0,
      skipped,
    };
  }

  const rows = eligible.map((guest) => ({
    event_id: eventId,
    guest_id: guest.id,
    channel: "email" as const,
    type: "invitation" as const,
    status: "queued" as const,
  }));

  const { error } = await supabase.from("notifications").insert(rows);

  if (error) {
    return {
      ok: false,
      message: `No se pudo encolar el envío: ${error.message}`,
      enqueued: 0,
      skipped,
    };
  }

  return { ok: true, enqueued: rows.length, skipped };
}

export async function enqueueReminderEmails(supabase: DB, eventId: string) {
  const { data: event } = await supabase
    .from("events")
    .select("id, status, rsvp_deadline")
    .eq("id", eventId)
    .maybeSingle();

  if (!event || event.status !== "active") {
    return { ok: false, message: "El evento no está activo.", enqueued: 0, skipped: 0 };
  }

  if (new Date(event.rsvp_deadline).getTime() <= Date.now()) {
    return { ok: false, message: "La fecha límite ya terminó.", enqueued: 0, skipped: 0 };
  }

  const { data: guests } = await supabase
    .from("guests")
    .select("id, email, token_encrypted, rsvp_status")
    .eq("event_id", eventId)
    .eq("rsvp_status", "pending");

  const list = guests ?? [];
  const eligible = list.filter(
    (guest) => guest.email?.trim() && guest.token_encrypted,
  );
  const skipped = list.length - eligible.length;

  if (eligible.length === 0) {
    return {
      ok: false,
      message: "No hay invitados pendientes con correo y link listo.",
      enqueued: 0,
      skipped,
    };
  }

  const day = new Date().toISOString().slice(0, 10);
  const rows = eligible.map((guest) => ({
    event_id: eventId,
    guest_id: guest.id,
    channel: "email" as const,
    type: "reminder" as const,
    status: "queued" as const,
    idempotency_key: `reminder:${eventId}:${guest.id}:${day}`,
  }));

  const { error } = await supabase
    .from("notifications")
    .upsert(rows, { onConflict: "idempotency_key", ignoreDuplicates: true });

  if (error) {
    return {
      ok: false,
      message: `No se pudieron encolar los recordatorios: ${error.message}`,
      enqueued: 0,
      skipped,
    };
  }

  return { ok: true, enqueued: rows.length, skipped };
}

export async function processNotificationQueue(limit = 20): Promise<QueueResult> {
  const admin = createAdminClient();
  const result: QueueResult = { processed: 0, sent: 0, dryRun: 0, failed: 0 };

  const { data: notifications } = await admin
    .from("notifications")
    .select("id, event_id, guest_id, type")
    .eq("status", "queued")
    .eq("channel", "email")
    .order("created_at", { ascending: true })
    .limit(limit);

  for (const notification of notifications ?? []) {
    const { data: claimed } = await admin
      .from("notifications")
      .update({ status: "sending" })
      .eq("id", notification.id)
      .eq("status", "queued")
      .select("id");

    if (!claimed?.length) continue;

    result.processed += 1;

    if (!notification.guest_id) {
      await markFailed(admin, notification.id, "Invitado no encontrado.");
      result.failed += 1;
      continue;
    }

    const [{ data: guest }, { data: event }] = await Promise.all([
      admin.from("guests").select("*").eq("id", notification.guest_id).maybeSingle(),
      admin.from("events").select("*").eq("id", notification.event_id).maybeSingle(),
    ]);

    if (!guest || !event) {
      await markFailed(admin, notification.id, "Invitado o evento no encontrado.");
      result.failed += 1;
      continue;
    }

    if (event.status !== "active") {
      await markFailed(admin, notification.id, "El evento no está activo.");
      result.failed += 1;
      continue;
    }

    if (!guest.email) {
      await markFailed(admin, notification.id, "El invitado no tiene correo.");
      result.failed += 1;
      continue;
    }

    if (!guest.token_encrypted) {
      await markFailed(
        admin,
        notification.id,
        "El invitado no tiene link cifrado. Regenera su enlace.",
      );
      result.failed += 1;
      continue;
    }

    if (notification.type !== "invitation" && notification.type !== "reminder") {
      await markFailed(admin, notification.id, "Tipo de notificación no soportado.");
      result.failed += 1;
      continue;
    }

    try {
      const token = decryptGuestToken(guest.token_encrypted);
      const link = buildInvitationUrl(token);
      const config = getEventConfig(event);
      const invitationEvent = toInvitationEvent(event);
      const invitationGuest = {
        id: guest.id,
        fullName: guest.full_name,
        passesGranted: guest.passes_granted,
        passesConfirmed: guest.passes_confirmed,
        rsvpStatus: guest.rsvp_status,
      };

      const email =
        notification.type === "invitation"
          ? renderInvitationEmail({
              event: invitationEvent,
              guest: invitationGuest,
              config,
              link,
            })
          : renderReminderEmail({
              event: invitationEvent,
              guest: invitationGuest,
              config,
              link,
            });

      const sent = await sendEmail({
        to: guest.email,
        subject: email.subject,
        html: email.html,
      });

      await admin
        .from("notifications")
        .update({
          status: sent.status,
          provider_id: sent.providerId,
          sent_at: new Date().toISOString(),
          error: null,
        })
        .eq("id", notification.id);

      if (sent.status === "dry_run") {
        result.dryRun += 1;
      } else {
        result.sent += 1;
      }
    } catch (error) {
      await markFailed(
        admin,
        notification.id,
        error instanceof Error ? error.message : "Error desconocido.",
      );
      result.failed += 1;
    }
  }

  return result;
}

export async function enqueueAllRemindersAndProcess() {
  const admin = createAdminClient();
  const { data: events } = await admin
    .from("events")
    .select("id")
    .eq("status", "active")
    .gt("rsvp_deadline", new Date().toISOString());

  for (const event of events ?? []) {
    await enqueueReminderEmails(admin, event.id);
  }

  return processNotificationQueue(50);
}
