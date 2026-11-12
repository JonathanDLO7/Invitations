import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarDays,
  ChartColumn,
  ExternalLink,
  Images,
  MapPin,
  PartyPopper,
  QrCode,
  Settings2,
  Users,
} from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { parseWeddingConfig, getEventConfig } from "@/lib/events/mapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PageHeader } from "@/components/dashboard/page-header";
import { ConfirmDeleteDialog } from "@/components/dashboard/confirm-delete-dialog";
import { ClientAccessManager } from "@/components/dashboard/events/client-access-manager";
import { deleteEventAction } from "../actions";

const statusLabels = {
  draft: "Borrador",
  active: "Activo",
  closed: "Cerrado",
} as const;

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireStaff();

  const { data: event } = await supabase.from("events").select("*").eq("id", eventId).maybeSingle();

  if (!event) {
    notFound();
  }

  const { data: client } = await supabase
    .from("clients")
    .select("id, name")
    .eq("id", event.client_id)
    .maybeSingle();

  const config = getEventConfig(event);
  const configIsValid = parseWeddingConfig(event.template_config) !== null;
  const enabledSections = Object.values(config.sections).filter(Boolean).length;

  const { data: guestStats } = await supabase
    .from("guests")
    .select("passes_granted, passes_confirmed, rsvp_status")
    .eq("event_id", event.id);

  const guestTotals = (guestStats ?? []).reduce(
    (acc, guest) => {
      acc.total += 1;
      acc.granted += guest.passes_granted;
      acc.confirmedPasses += guest.passes_confirmed;
      if (guest.rsvp_status === "confirmed") acc.confirmed += 1;
      if (guest.rsvp_status === "pending") acc.pending += 1;
      return acc;
    },
    { total: 0, granted: 0, confirmedPasses: 0, confirmed: 0, pending: 0 },
  );

  const { data: members } = await supabase
    .from("event_members")
    .select("user_id, role")
    .eq("event_id", event.id);
  const memberIds = (members ?? []).map((member) => member.user_id);
  const memberProfiles = memberIds.length
    ? (
        await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", memberIds)
      ).data
    : [];
  const memberNames = new Map(
    (memberProfiles ?? []).map((profile) => [profile.id, profile.full_name ?? "Usuario"]),
  );
  const accessMembers = (members ?? []).map((member) => ({
    userId: member.user_id,
    role: member.role,
    fullName: memberNames.get(member.user_id) ?? "Usuario",
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Evento"
        title={event.title}
        description={client ? `Cliente: ${client.name}` : undefined}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-5">
              <Link href={`/admin/events/${event.id}/edit`}>Editar</Link>
            </Button>
            <Button asChild variant="outline" className="h-10 px-5">
              <Link href={`/admin/events/${event.id}/preview`}>
                <ExternalLink className="h-4 w-4" />
                Ver invitación
              </Link>
            </Button>
            <ConfirmDeleteDialog
              id={event.id}
              title={`Eliminar ${event.title}`}
              description="Se eliminará el evento y su configuración. Esta acción no se puede deshacer."
              action={deleteEventAction}
            />
          </div>
        }
      />

      {!configIsValid ? (
        <Alert variant="destructive">
          <AlertDescription>
            La configuración de la plantilla no es válida. Abre el editor para corregirla.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Estado</p>
          <div className="mt-3">
            <Badge variant={event.status === "active" ? "default" : "secondary"}>
              {statusLabels[event.status]}
            </Badge>
          </div>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Fecha</p>
          <p className="mt-3 flex items-center gap-2 text-sm text-admin-ink">
            <CalendarDays className="h-4 w-4 text-admin-accent" />
            {formatShortDate(event.event_date, event.timezone)}
          </p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            Límite RSVP
          </p>
          <p className="mt-3 text-sm text-admin-ink">
            {formatShortDate(event.rsvp_deadline, event.timezone)}
          </p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Slug</p>
          <p className="mt-3 truncate text-sm text-admin-ink">/{event.slug}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            <MapPin className="h-3.5 w-3.5" />
            Ceremonia
          </p>
          <p className="mt-3 font-sans font-semibold tracking-tight text-xl text-admin-ink">
            {event.ceremony_name ?? "Sin definir"}
          </p>
          <p className="mt-1 text-sm text-admin-muted">
            {event.ceremony_starts_at
              ? formatShortDate(event.ceremony_starts_at, event.timezone)
              : "Sin horario"}
          </p>
          <p className="mt-1 text-sm text-admin-muted">{event.ceremony_address ?? "Sin dirección"}</p>
        </div>

        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            <PartyPopper className="h-3.5 w-3.5" />
            Festejo
          </p>
          <p className="mt-3 font-sans font-semibold tracking-tight text-xl text-admin-ink">
            {event.reception_name ?? "Sin definir"}
          </p>
          <p className="mt-1 text-sm text-admin-muted">
            {event.reception_starts_at
              ? formatShortDate(event.reception_starts_at, event.timezone)
              : "Sin horario"}
          </p>
          <p className="mt-1 text-sm text-admin-muted">{event.reception_address ?? "Sin dirección"}</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-admin-border bg-white/70 p-6">
          <p className="flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            <Settings2 className="h-3.5 w-3.5" />
            Plantilla
          </p>
          <h2 className="mt-3 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">
            {event.template_key}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-admin-muted">
            {enabledSections} secciones activas · {config.gallery.length} imágenes ·{" "}
            {config.gifts.length} mesas de regalos
          </p>
          <Button asChild className="mt-5 h-10 px-5">
            <Link href={`/admin/events/${event.id}/template`}>
              <Images className="h-4 w-4" />
              Configurar plantilla
            </Link>
          </Button>
        </div>

        <div className="rounded-xl border border-admin-border bg-white/70 p-6">
          <p className="flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
            <Users className="h-3.5 w-3.5" />
            Invitados
          </p>
          <h2 className="mt-3 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">
            {guestTotals.total} {guestTotals.total === 1 ? "invitado" : "invitados"}
          </h2>
          <p className="mt-1 text-sm text-admin-muted">
            {guestTotals.confirmed} confirmados · {guestTotals.pending} pendientes
          </p>
          <p className="mt-1 text-sm text-admin-muted">
            {guestTotals.confirmedPasses} / {guestTotals.granted} pases confirmados
          </p>
          {event.status !== "active" ? (
            <p className="mt-2 text-xs text-sage-dark">
              Activa el evento para que los links públicos funcionen.
            </p>
          ) : null}
          <Button asChild className="mt-5 h-10 px-5">
            <Link href={`/admin/events/${event.id}/guests`}>
              <Users className="h-4 w-4" />
              Gestionar invitados
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href={`/admin/events/${event.id}/checkin`}
          className="group flex items-center justify-between gap-4 rounded-xl border border-admin-border bg-white/70 p-6 transition hover:border-slate-300"
        >
          <div>
            <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
              Operación
            </p>
            <h2 className="mt-2 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Check-in</h2>
            <p className="mt-1 text-sm leading-relaxed text-admin-muted">
              Escanea QR o busca invitados y registra pases parciales.
            </p>
          </div>
          <QrCode className="h-8 w-8 shrink-0 text-admin-accent transition group-hover:scale-110" />
        </Link>

        <Link
          href={`/admin/events/${event.id}/reports`}
          className="group flex items-center justify-between gap-4 rounded-xl border border-admin-border bg-white/70 p-6 transition hover:border-slate-300"
        >
          <div>
            <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
              Análisis
            </p>
            <h2 className="mt-2 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Reportes</h2>
            <p className="mt-1 text-sm leading-relaxed text-admin-muted">
              Confirmaciones, check-in y exportación CSV/XLSX.
            </p>
          </div>
          <ChartColumn className="h-8 w-8 shrink-0 text-admin-accent transition group-hover:scale-110" />
        </Link>
      </div>

      <div className="rounded-xl border border-admin-border bg-white/70 p-6">
        <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
          Acceso del cliente
        </p>
        <h2 className="mt-2 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">
          Usuarios con acceso al evento
        </h2>
        <p className="mt-1 text-sm text-admin-muted">
          El cliente debe existir en Supabase Auth. Aquí solo se vincula a este evento.
        </p>
        <div className="mt-4">
          <ClientAccessManager eventId={event.id} members={accessMembers} />
        </div>
      </div>
    </div>
  );
}
