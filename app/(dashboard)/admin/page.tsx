import Link from "next/link";
import { ArrowUpRight, CalendarDays, Plus, Users } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const statusLabels = {
  draft: "Borrador",
  active: "Activo",
  closed: "Cerrado",
} as const;

function StatCard({
  label,
  value,
  hint,
  icon,
  href,
}: {
  label: string;
  value: number;
  hint: string;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-admin-border bg-white/70 p-6 transition hover:border-slate-300"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-admin-accent">
        {icon}
      </span>
      <p className="mt-5 font-sans font-semibold tracking-tight text-5xl font-light tabular-nums text-admin-ink">{value}</p>
      <p className="mt-1 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
        {label}
      </p>
      <p className="mt-2 text-xs text-admin-muted">{hint}</p>
    </Link>
  );
}

export default async function AdminPage() {
  const { supabase, profile } = await requireStaff();

  const [clientsResult, eventsResult, recentEventsResult, clientsResultNames] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact", head: true }),
    supabase.from("events").select("id", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("id, title, event_date, timezone, status, client_id")
      .order("event_date", { ascending: true })
      .limit(5),
    supabase.from("clients").select("id, name"),
  ]);

  const clientNames = new Map(
    (clientsResultNames.data ?? []).map((client) => [client.id, client.name]),
  );
  const featuredEvent = recentEventsResult.data?.[0] ?? null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.35em] text-sage-dark">
            Panel de agencia
          </p>
          <h1 className="mt-3 font-sans font-semibold tracking-tight text-4xl font-light text-admin-ink">
            Hola, {profile.full_name ?? "equipo"}
          </h1>
          <p className="mt-2 text-sm text-admin-muted">
            Administra clientes, eventos y la configuración de cada invitación.
          </p>
        </div>
        <Button asChild className="h-10 px-5">
          <Link href="/admin/events/new">
            <Plus className="h-4 w-4" />
            Nuevo evento
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Clientes"
          value={clientsResult.count ?? 0}
          hint="Personas y parejas registradas"
          icon={<Users className="h-5 w-5" />}
          href="/admin/clients"
        />
        <StatCard
          label="Eventos"
          value={eventsResult.count ?? 0}
          hint="Eventos creados en la plataforma"
          icon={<CalendarDays className="h-5 w-5" />}
          href="/admin/events"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-admin-border bg-white/70 p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[0.65rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
                Agenda
              </p>
              <h2 className="mt-2 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">
                Próximos eventos
              </h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/events">
                Ver todos
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          {(recentEventsResult.data ?? []).length === 0 ? (
            <p className="mt-6 text-sm text-admin-muted">
              Aún no hay eventos. Crea el primero desde “Nuevo evento”.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-admin-border">
              {(recentEventsResult.data ?? []).map((event) => (
                <li key={event.id}>
                  <Link
                    href={`/admin/events/${event.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 transition hover:text-sage-dark"
                  >
                    <div>
                      <p className="font-sans font-semibold tracking-tight text-lg text-admin-ink">{event.title}</p>
                      <p className="text-xs text-admin-muted">
                        {clientNames.get(event.client_id) ?? "Sin cliente"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-admin-muted">
                        {formatShortDate(event.event_date, event.timezone)}
                      </span>
                      <Badge variant={event.status === "active" ? "default" : "secondary"}>
                        {statusLabels[event.status]}
                      </Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-admin-border bg-white/70 p-6">
            <p className="text-[0.65rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
              Accesos rápidos
            </p>
            <div className="mt-4 grid gap-2">
              <Button asChild variant="outline" className="h-10 justify-start px-4">
                <Link href="/admin/clients/new">
                  <Users className="h-4 w-4" />
                  Nuevo cliente
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-10 justify-start px-4">
                <Link href="/admin/events/new">
                  <CalendarDays className="h-4 w-4" />
                  Nuevo evento
                </Link>
              </Button>
            </div>
          </div>

          <Link
            href={featuredEvent ? `/admin/events/${featuredEvent.id}/preview` : "/admin/events/new"}
            className="group flex flex-col justify-between rounded-2xl border border-admin-border bg-admin-primary p-6 text-white transition hover:border-slate-300"
          >
            <div>
              <p className="text-[0.65rem] font-medium uppercase tracking-[0.28em] text-admin-accent">
                Vista previa
              </p>
              <h2 className="mt-3 font-sans font-semibold tracking-tight text-2xl font-light">
                {featuredEvent?.title ?? "Crea tu primer evento"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                {featuredEvent
                  ? "Revisa la invitación con la configuración actual."
                  : "Configura la plantilla y publica tu primera invitación."}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-admin-accent">
              Abrir
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
