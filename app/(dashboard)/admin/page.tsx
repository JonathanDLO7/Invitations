import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CalendarCheck2,
  Plus,
  Users,
  UsersRound,
} from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SectionCard } from "@/components/dashboard/section-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { EventStatusBadge } from "@/components/dashboard/status-badge";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

function todayLabel() {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

export default async function AdminPage() {
  const { supabase, profile } = await requireStaff();
  const now = new Date().toISOString();

  const [
    clientsCount,
    eventsCount,
    activeEventsCount,
    guestsCount,
    upcomingEventsResult,
    clientsResult,
  ] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact", head: true }),
    supabase.from("events").select("id", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase.from("guests").select("id", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("id, title, event_date, timezone, status, client_id")
      .gte("event_date", now)
      .order("event_date", { ascending: true })
      .limit(5),
    supabase.from("clients").select("id, name"),
  ]);

  const clientNames = new Map(
    (clientsResult.data ?? []).map((client) => [client.id, client.name]),
  );
  const upcomingEvents = upcomingEventsResult.data ?? [];
  const featuredEvent = upcomingEvents[0] ?? null;
  const firstName = profile.full_name?.split(/\s+/)[0] ?? "equipo";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.24em] text-sage-dark">
            Panel de agencia
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-admin-ink sm:text-3xl">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-admin-muted">
            {todayLabel()} · Resumen de clientes, eventos y avance de invitaciones.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="h-10 px-4">
            <Link href="/admin/clients/new">
              <Users className="h-4 w-4" />
              Nuevo cliente
            </Link>
          </Button>
          <Button asChild className="h-10 px-4">
            <Link href="/admin/events/new">
              <Plus className="h-4 w-4" />
              Nuevo evento
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Clientes"
          value={clientsCount.count ?? 0}
          hint="Personas y parejas registradas"
          icon={<Users className="h-4 w-4" />}
          href="/admin/clients"
        />
        <KpiCard
          label="Eventos"
          value={eventsCount.count ?? 0}
          hint="Eventos creados en la plataforma"
          icon={<CalendarDays className="h-4 w-4" />}
          href="/admin/events"
        />
        <KpiCard
          label="Eventos activos"
          value={activeEventsCount.count ?? 0}
          hint="Con invitación pública habilitada"
          icon={<CalendarCheck2 className="h-4 w-4" />}
          href="/admin/events"
        />
        <KpiCard
          label="Invitados"
          value={guestsCount.count ?? 0}
          hint="Registrados en todos los eventos"
          icon={<UsersRound className="h-4 w-4" />}
          href="/admin/events"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <SectionCard
          eyebrow="Agenda"
          title="Próximos eventos"
          description="Los eventos con fecha más cercana."
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/events">
                Ver todos
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          }
          bodyClassName="p-0"
        >
          {upcomingEvents.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-4 w-4" />}
              title="Sin eventos próximos"
              description="Crea un evento para empezar a configurar su invitación."
              action={
                <Button asChild className="h-9 px-4">
                  <Link href="/admin/events/new">Crear evento</Link>
                </Button>
              }
              className="m-4 border-0 bg-transparent py-10"
            />
          ) : (
            <ul className="divide-y divide-admin-border">
              {upcomingEvents.map((event) => (
                <li key={event.id}>
                  <Link
                    href={`/admin/events/${event.id}`}
                    className="group flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-admin-ink group-hover:text-sage-dark">
                        {event.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-admin-muted">
                        {clientNames.get(event.client_id) ?? "Sin cliente"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden text-xs text-admin-muted sm:block">
                        {formatShortDate(event.event_date, event.timezone)}
                      </span>
                      <EventStatusBadge status={event.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <div className="space-y-4">
          <SectionCard eyebrow="Atajos" title="Accesos rápidos">
            <div className="grid gap-2">
              <Button asChild variant="outline" className="h-10 justify-start px-4">
                <Link href="/admin/clients">
                  <Users className="h-4 w-4" />
                  Ver clientes
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-10 justify-start px-4">
                <Link href="/admin/events">
                  <CalendarDays className="h-4 w-4" />
                  Ver eventos
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-10 justify-start px-4">
                <Link href="/admin/events/new">
                  <Plus className="h-4 w-4" />
                  Crear evento
                </Link>
              </Button>
            </div>
          </SectionCard>

          <Link
            href={
              featuredEvent
                ? `/admin/events/${featuredEvent.id}/preview`
                : "/admin/events/new"
            }
            className="group flex flex-col justify-between rounded-xl border border-admin-border bg-admin-primary p-5 text-white transition hover:opacity-95"
          >
            <div>
              <p className="text-[0.6rem] font-medium uppercase tracking-[0.24em] text-admin-accent">
                Vista previa
              </p>
              <h2 className="mt-2 text-lg font-semibold tracking-tight">
                {featuredEvent?.title ?? "Crea tu primer evento"}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-white/70">
                {featuredEvent
                  ? "Revisa la invitación con la configuración actual."
                  : "Configura la plantilla y publica tu primera invitación."}
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.24em] text-admin-accent">
              Abrir
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
