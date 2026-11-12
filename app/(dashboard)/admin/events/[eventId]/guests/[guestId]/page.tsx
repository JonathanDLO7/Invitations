import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Mail, Phone, QrCode, Ticket } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { getEventConfig } from "@/lib/events/mapper";
import { generateGuestQrDataUrl } from "@/lib/guests/qr";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { ConfirmDeleteDialog } from "@/components/dashboard/confirm-delete-dialog";
import { GuestForm } from "@/components/dashboard/guests/guest-form";
import { GuestLinkActions } from "@/components/dashboard/guests/guest-link-actions";
import { GuestShareCard } from "@/components/dashboard/guests/guest-share-card";
import { deleteGuestAction, updateGuestAction } from "@/lib/guests/guest-actions";

const statusLabels = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  declined: "Declinado",
} as const;

const notificationStatusLabels: Record<string, string> = {
  queued: "En cola",
  sending: "Enviando",
  sent: "Enviado",
  failed: "Falló",
  dry_run: "Simulado",
  manual: "Manual",
};

const notificationTypeLabels: Record<string, string> = {
  invitation: "Invitación",
  reminder: "Recordatorio",
  confirmation: "Confirmación",
  thank_you: "Agradecimiento",
};

const notificationChannelLabels: Record<string, string> = {
  email: "Email",
  whatsapp: "WhatsApp",
};

export default async function GuestDetailPage({
  params,
}: {
  params: Promise<{ eventId: string; guestId: string }>;
}) {
  const { eventId, guestId } = await params;
  const { supabase } = await requireStaff();

  const [{ data: event }, { data: guest }, { data: groups }] = await Promise.all([
    supabase.from("events").select("*").eq("id", eventId).maybeSingle(),
    supabase
      .from("guests")
      .select(
        "id, full_name, email, phone, group_id, passes_granted, passes_confirmed, rsvp_status, token_hint, token_encrypted, table_name, notes",
      )
      .eq("id", guestId)
      .eq("event_id", eventId)
      .maybeSingle(),
    supabase
      .from("guest_groups")
      .select("id, name")
      .eq("event_id", eventId)
      .order("name", { ascending: true }),
  ]);

  if (!event || !guest) {
    notFound();
  }

  const config = getEventConfig(event);
  const coupleLabel = config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;

  const { data: notifications } = await supabase
    .from("notifications")
    .select("id, channel, type, status, error, sent_at, created_at")
    .eq("guest_id", guest.id)
    .order("created_at", { ascending: false })
    .limit(6);

  const groupName = guest.group_id
    ? (groups ?? []).find((group) => group.id === guest.group_id)?.name
    : null;

  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await generateGuestQrDataUrl(guest.id);
  } catch {
    qrDataUrl = null;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Invitado"
        title={guest.full_name}
        description={[groupName, guest.table_name].filter(Boolean).join(" · ") || event.title}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}/guests`}>Volver a invitados</Link>
            </Button>
            <ConfirmDeleteDialog
              id={guest.id}
              title={`Eliminar a ${guest.full_name}`}
              description="Se eliminará el invitado y su link dejará de funcionar. Esta acción no se puede deshacer."
              action={deleteGuestAction}
              hiddenFields={{
                eventId: event.id,
                basePath: `/admin/events/${event.id}/guests`,
                guestId: guest.id,
              }}
            />
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Estado</p>
          <div className="mt-3">
            <Badge
              variant={
                guest.rsvp_status === "confirmed"
                  ? "default"
                  : guest.rsvp_status === "declined"
                    ? "destructive"
                    : "secondary"
              }
            >
              {statusLabels[guest.rsvp_status]}
            </Badge>
          </div>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Pases</p>
          <p className="mt-2 flex items-center gap-2 font-sans font-semibold tracking-tight text-2xl text-admin-ink">
            <Ticket className="h-4 w-4 text-admin-accent" />
            {guest.passes_confirmed} / {guest.passes_granted}
          </p>
          <p className="mt-1 text-xs text-admin-muted">confirmados / otorgados</p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Contacto</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-admin-ink">
            <Mail className="h-4 w-4 text-admin-accent" />
            {guest.email ?? "Sin correo"}
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-admin-ink">
            <Phone className="h-4 w-4 text-admin-accent" />
            {guest.phone ?? "Sin teléfono"}
          </p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Link</p>
          <p className="mt-2 font-mono text-sm text-admin-ink">…{guest.token_hint}</p>
          <p className="mt-1 text-xs text-admin-muted">Solo se guarda el hash.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-3 rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            <QrCode className="h-3.5 w-3.5" />
            QR de check-in
          </p>
          {qrDataUrl ? (
            <>
              <Image
                src={qrDataUrl}
                alt={`QR de ${guest.full_name}`}
                width={200}
                height={200}
                unoptimized
                className="mx-auto rounded-xl border border-admin-border"
              />
              <Button asChild variant="outline" className="h-10 w-full">
                <a href={qrDataUrl} download={`qr-${guest.id}.png`}>
                  <Download className="h-4 w-4" />
                  Descargar QR
                </a>
              </Button>
              <p className="text-xs leading-relaxed text-admin-muted">
                Payload firmado para check-in. No contiene el link de invitación.
              </p>
            </>
          ) : (
            <p className="text-sm text-admin-muted">
              No se pudo generar el QR. Revisa `QR_SIGNING_SECRET` en el entorno.
            </p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Enlace de invitación
          </p>
          <GuestLinkActions
            eventId={event.id}
            guestId={guest.id}
            tokenHint={guest.token_hint}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <GuestShareCard
          eventId={event.id}
          coupleLabel={coupleLabel}
          guest={guest}
          canEmail
        />

        <div className="space-y-3 rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Historial de notificaciones
          </p>
          {(notifications ?? []).length === 0 ? (
            <p className="text-sm text-admin-muted">Aún no hay envíos para este invitado.</p>
          ) : (
            <ul className="divide-y divide-admin-border">
              {(notifications ?? []).map((notification) => (
                <li key={notification.id} className="flex items-start justify-between gap-3 py-2">
                  <div>
                    <p className="text-sm text-admin-ink">
                      {notificationTypeLabels[notification.type] ?? notification.type} ·{" "}
                      {notificationChannelLabels[notification.channel] ?? notification.channel}
                    </p>
                    <p className="text-xs text-admin-muted">
                      {notificationStatusLabels[notification.status] ?? notification.status} ·{" "}
                      {formatShortDate(notification.created_at, event.timezone)}
                    </p>
                    {notification.error ? (
                      <p className="mt-1 text-xs text-destructive">{notification.error}</p>
                    ) : null}
                  </div>
                  <Badge
                    variant={
                      notification.status === "sent"
                        ? "default"
                        : notification.status === "failed"
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {notificationStatusLabels[notification.status] ?? notification.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-admin-border bg-white/70 p-6 sm:p-8">
        <h2 className="mb-5 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Editar invitado</h2>
        <GuestForm
          action={updateGuestAction}
          eventId={event.id}
          basePath={`/admin/events/${event.id}/guests`}
          groups={groups ?? []}
          initial={guest}
          submitLabel="Guardar cambios"
          cancelHref={`/admin/events/${event.id}/guests/${guest.id}`}
        />
      </div>
    </div>
  );
}
