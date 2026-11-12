import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PageHeader } from "@/components/dashboard/page-header";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { EventStatusBadge } from "@/components/dashboard/status-badge";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { ConfirmDeleteDialog } from "@/components/dashboard/confirm-delete-dialog";
import { ClientAccessManager } from "@/components/dashboard/events/client-access-manager";
import { deleteEventAction } from "../actions";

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
    .select("passes_granted, passes_confirmed, rsvp_status, checked_in_passes")
    .eq("event_id", event.id);

  const guestTotals = (guestStats ?? []).reduce(
    (acc, guest) => {
      acc.total += 1;
      acc.granted += guest.passes_granted;
      acc.confirmedPasses += guest.passes_confirmed;
      acc.checkedInPasses += guest.checked_in_passes;
      if (guest.checked_in_passes > 0) acc.checkedInGuests += 1;
      if (guest.rsvp_status === "confirmed") acc.confirmed += 1;
      if (guest.rsvp_status === "pending") acc.pending += 1;
      return acc;
    },
    {
      total: 0,
      granted: 0,
      confirmedPasses: 0,
      checkedInPasses: 0,
      checkedInGuests: 0,
      confirmed: 0,
      pending: 0,
    },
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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Evento"
        title={event.title}
        description={`${client ? `${client.name} · ` : ""}${formatShortDate(
          event.event_date,
          event.timezone,
        )}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <EventStatusBadge status={event.status} />
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}/edit`}>Editar</Link>
            </Button>
            <Button asChild variant="outline" className="h-10 px-4">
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

      <EventTabs eventId={event.id} />

      {!configIsValid ? (
        <Alert variant="destructive">
          <AlertDescription>
            La configuración de la plantilla no es válida. Abre el editor para corregirla.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Invitados"
          value={guestTotals.total}
          hint={`${guestTotals.confirmed} confirmados · ${guestTotals.pending} pendientes`}
          icon={<Users className="h-4 w-4" />}
          href={`/admin/events/${event.id}/guests`}
        />
        <KpiCard
          label="Pases confirmados"
          value={
            <span>
              {guestTotals.confirmedPasses}
              <span className="text-lg font-normal text-admin-muted">
                {" "}
                / {guestTotals.granted}
              </span>
            </span>
          }
          hint="Confirmados sobre otorgados"
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          label="Check-in"
          value={guestTotals.checkedInPasses}
          hint={`${guestTotals.checkedInGuests} de ${guestTotals.total} invitados con registro`}
          icon={<QrCode className="h-4 w-4" />}
          href={`/admin/events/${event.id}/checkin`}
        />
        <KpiCard
          label="Plantilla"
          value={enabledSections}
          hint={`${config.gallery.length} imágenes · ${config.gifts.length} mesas`}
          icon={<Images className="h-4 w-4" />}
          href={`/admin/events/${event.id}/template`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          eyebrow="Preparación"
          title="Plantilla"
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/events/${event.id}/template`}>
                <Settings2 className="h-3.5 w-3.5" />
                Configurar
              </Link>
            </Button>
          }
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-admin-muted">
            <span>
              <span className="font-semibold text-admin-ink">{enabledSections}</span> secciones
              activas
            </span>
            <span>{config.gallery.length} imágenes</span>
            <span>{config.gifts.length} mesas de regalos</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-admin-muted">
            La vista previa usa la configuración actual, aunque el evento esté en borrador.
          </p>
        </SectionCard>

        <SectionCard
          eyebrow="Invitados"
          title={`${guestTotals.total} ${
            guestTotals.total === 1 ? "invitado registrado" : "invitados registrados"
          }`}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/events/${event.id}/guests`}>
                <Users className="h-3.5 w-3.5" />
                Gestionar
              </Link>
            </Button>
          }
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-admin-muted">
            <span>
              <span className="font-semibold text-admin-ink">{guestTotals.confirmed}</span>{" "}
              confirmados
            </span>
            <span>
              <span className="font-semibold text-admin-ink">{guestTotals.pending}</span> pendientes
            </span>
            <span>
              <span className="font-semibold text-admin-ink">
                {guestTotals.checkedInPasses}
              </span>{" "}
              pases con check-in
            </span>
          </div>
          {event.status !== "active" ? (
            <p className="mt-3 text-xs text-amber-700">
              Activa el evento para que los links públicos funcionen.
            </p>
          ) : null}
        </SectionCard>
      </div>

      <SectionCard eyebrow="Operación" title="Check-in y reportes">
        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href={`/admin/events/${event.id}/checkin`}
            className="group flex items-center justify-between gap-4 rounded-lg border border-admin-border p-4 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-admin-ink">
                <QrCode className="h-4 w-4 text-admin-accent" />
                Check-in
              </p>
              <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                Escanea QR o busca invitados y registra pases parciales.
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-admin-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>

          <Link
            href={`/admin/events/${event.id}/reports`}
            className="group flex items-center justify-between gap-4 rounded-lg border border-admin-border p-4 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-admin-ink">
                <ChartColumn className="h-4 w-4 text-admin-accent" />
                Reportes
              </p>
              <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                Confirmaciones, check-in y exportación CSV/XLSX.
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-admin-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </SectionCard>

      <div className="grid gap-4 md:grid-cols-2">
        <SectionCard eyebrow="Logística" title="Ceremonia">
          <p className="flex items-center gap-2 text-sm text-admin-muted">
            <MapPin className="h-4 w-4 text-admin-accent" />
            {event.ceremony_name ?? "Sin definir"}
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-admin-muted">
            <CalendarDays className="h-4 w-4 text-admin-accent" />
            {event.ceremony_starts_at
              ? formatShortDate(event.ceremony_starts_at, event.timezone)
              : "Sin horario"}
          </p>
          <p className="mt-1 text-sm text-admin-muted">{event.ceremony_address ?? "Sin dirección"}</p>
        </SectionCard>

        <SectionCard eyebrow="Logística" title="Festejo">
          <p className="flex items-center gap-2 text-sm text-admin-muted">
            <PartyPopper className="h-4 w-4 text-admin-accent" />
            {event.reception_name ?? "Sin definir"}
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm text-admin-muted">
            <CalendarDays className="h-4 w-4 text-admin-accent" />
            {event.reception_starts_at
              ? formatShortDate(event.reception_starts_at, event.timezone)
              : "Sin horario"}
          </p>
          <p className="mt-1 text-sm text-admin-muted">{event.reception_address ?? "Sin dirección"}</p>
        </SectionCard>
      </div>

      <SectionCard
        eyebrow="Acceso del cliente"
        title="Usuarios con acceso al evento"
        description="El cliente debe existir en Supabase Auth. Aquí solo se vincula a este evento."
      >
        <ClientAccessManager eventId={event.id} members={accessMembers} />
      </SectionCard>
    </div>
  );
}
