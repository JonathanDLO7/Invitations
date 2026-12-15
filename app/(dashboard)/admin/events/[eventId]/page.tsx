import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  ChartColumn,
  ExternalLink,
  MapPin,
  PartyPopper,
  QrCode,
  Settings2,
} from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { parseWeddingConfig, getEventConfig } from "@/lib/events/mapper";
import { getTemplateLabel } from "@/lib/templates/catalog";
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

function ActionLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-admin-border/70 p-3 transition hover:border-slate-300 hover:bg-slate-50/70"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-admin-bg text-sage-dark">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-admin-ink">{title}</span>
        <span className="block truncate text-xs text-admin-muted">{description}</span>
      </span>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-admin-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}

function ProgressRow({
  label,
  value,
  total,
  hint,
}: {
  label: string;
  value: number;
  total: number;
  hint?: string;
}) {
  const percent = total > 0 ? Math.min(Math.round((value / total) * 100), 100) : 0;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-admin-ink">{label}</span>
        <span className="text-xs text-admin-muted">
          {value} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-admin-bg"
      >
        <div
          className="h-full rounded-full bg-sage-dark"
          style={{ width: `${percent}%` }}
        />
      </div>
      {hint ? <p className="mt-1 text-xs text-admin-muted">{hint}</p> : null}
    </div>
  );
}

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

  const [{ data: client }, { data: guestStats }, { data: members }] = await Promise.all([
    supabase.from("clients").select("id, name").eq("id", event.client_id).maybeSingle(),
    supabase
      .from("guests")
      .select("passes_granted, passes_confirmed, rsvp_status, checked_in_passes")
      .eq("event_id", event.id),
    supabase.from("event_members").select("user_id, role").eq("event_id", event.id),
  ]);

  const config = getEventConfig(event);
  const configIsValid = parseWeddingConfig(event.template_config) !== null;
  const enabledSections = Object.values(config.sections).filter(Boolean).length;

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
    <div className="space-y-5">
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
            <Button asChild className="h-10 px-4">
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

      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard
          label="Invitados"
          value={guestTotals.total}
          hint={`${guestTotals.confirmed} confirmados · ${guestTotals.pending} pendientes`}
          href={`/admin/events/${event.id}/guests`}
        />
        <KpiCard
          label="Pases confirmados"
          value={
            <span>
              {guestTotals.confirmedPasses}
              <span className="text-lg font-normal text-admin-muted"> / {guestTotals.granted}</span>
            </span>
          }
          hint="Confirmados sobre otorgados"
        />
        <KpiCard
          label="Check-in"
          value={`${guestTotals.checkedInGuests} / ${guestTotals.total}`}
          hint={`${guestTotals.checkedInPasses} pases registrados`}
          href={`/admin/events/${event.id}/checkin`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <SectionCard
          eyebrow="Invitados"
          title="Resumen de asistencia"
          action={
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/events/${event.id}/guests`}>Gestionar</Link>
            </Button>
          }
        >
          <div className="space-y-4">
            <ProgressRow
              label="Confirmados"
              value={guestTotals.confirmed}
              total={guestTotals.total}
              hint={`${guestTotals.confirmedPasses} pases confirmados`}
            />
            <ProgressRow
              label="Check-in"
              value={guestTotals.checkedInGuests}
              total={guestTotals.total}
              hint={`${guestTotals.checkedInPasses} pases registrados`}
            />
            <ProgressRow
              label="Pendientes"
              value={guestTotals.pending}
              total={guestTotals.total}
              hint="Sin confirmar asistencia"
            />
            {event.status !== "active" ? (
              <p className="text-xs text-amber-700">
                Activa el evento para que los links públicos funcionen.
              </p>
            ) : null}
          </div>
        </SectionCard>

        <SectionCard eyebrow="Preparación" title="Acciones rápidas">
          <div className="space-y-2">
            <ActionLink
              href={`/admin/events/${event.id}/template`}
              icon={<Settings2 className="h-4 w-4" />}
              title="Plantilla"
              description={`${getTemplateLabel(event.template_key)} · ${enabledSections} secciones · ${config.gallery.length} imágenes`}
            />
            <ActionLink
              href={`/admin/events/${event.id}/checkin`}
              icon={<QrCode className="h-4 w-4" />}
              title="Check-in"
              description={`${guestTotals.checkedInPasses} pases registrados`}
            />
            <ActionLink
              href={`/admin/events/${event.id}/reports`}
              icon={<ChartColumn className="h-4 w-4" />}
              title="Reportes"
              description="Confirmaciones, check-in y exportación"
            />
          </div>
        </SectionCard>
      </div>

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

      <details className="group overflow-hidden rounded-2xl border border-admin-border/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.035)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 transition hover:bg-slate-50/70">
          <div>
            <p className="text-xs font-medium text-sage-dark">Acceso del cliente</p>
            <p className="mt-0.5 text-sm font-semibold text-admin-ink">
              Usuarios con acceso al evento
            </p>
          </div>
          <span className="text-xs font-medium text-admin-muted group-open:hidden">Ver</span>
          <span className="hidden text-xs font-medium text-admin-muted group-open:inline">
            Ocultar
          </span>
        </summary>
        <div className="border-t border-admin-border/70 p-5">
          <ClientAccessManager eventId={event.id} members={accessMembers} />
        </div>
      </details>
    </div>
  );
}
