import Link from "next/link";
import { CalendarDays, CalendarCheck2, FilePen, Plus, Search } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { EventStatusBadge } from "@/components/dashboard/status-badge";

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q: rawQuery, status: rawStatus } = await searchParams;
  const query = (rawQuery ?? "").trim();
  const status = rawStatus ?? "";
  const { supabase } = await requireStaff();
  const now = new Date().toISOString();

  const [{ data: events }, { data: clients }] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, slug, client_id, event_date, timezone, status, template_key")
      .order("event_date", { ascending: true }),
    supabase.from("clients").select("id, name"),
  ]);

  const clientNames = new Map((clients ?? []).map((client) => [client.id, client.name]));
  const allEvents = events ?? [];
  const needle = query.toLowerCase();

  const filtered = allEvents.filter((event) => {
    if (status && event.status !== status) return false;
    if (!needle) return true;
    return `${event.title} ${event.slug} ${clientNames.get(event.client_id) ?? ""}`
      .toLowerCase()
      .includes(needle);
  });

  const activeCount = allEvents.filter((event) => event.status === "active").length;
  const draftCount = allEvents.filter((event) => event.status === "draft").length;
  const upcomingCount = allEvents.filter((event) => event.event_date >= now).length;
  const hasFilters = Boolean(query || status);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Agenda"
        title="Eventos"
        description="Todos los eventos y sus fechas. Entra para configurar la plantilla y la invitación."
        actions={
          <Button asChild className="h-10 px-5">
            <Link href="/admin/events/new">
              <Plus className="h-4 w-4" />
              Nuevo evento
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Eventos"
          value={allEvents.length}
          hint="En la plataforma"
          icon={<CalendarDays className="h-4 w-4" />}
        />
        <KpiCard
          label="Activos"
          value={activeCount}
          hint="Con invitación pública"
          icon={<CalendarCheck2 className="h-4 w-4" />}
        />
        <KpiCard
          label="Próximos"
          value={upcomingCount}
          hint="Con fecha por delante"
          icon={<CalendarDays className="h-4 w-4" />}
        />
        <KpiCard
          label="Borradores"
          value={draftCount}
          hint="Pendientes de publicar"
          icon={<FilePen className="h-4 w-4" />}
        />
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-admin-border bg-white p-4">
        <div className="min-w-52 flex-1">
          <label htmlFor="q" className="text-[0.62rem] uppercase tracking-[0.2em] text-admin-muted">
            Buscar
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={query}
            placeholder="Evento, cliente o slug"
            className="mt-1 h-10"
          />
        </div>
        <div>
          <label
            htmlFor="status"
            className="text-[0.62rem] uppercase tracking-[0.2em] text-admin-muted"
          >
            Estado
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status}
            className="mt-1 h-10 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
          >
            <option value="">Todos</option>
            <option value="draft">Borrador</option>
            <option value="active">Activo</option>
            <option value="closed">Cerrado</option>
          </select>
        </div>
        <Button type="submit" variant="outline" className="h-10 px-4">
          <Search className="h-4 w-4" />
          Filtrar
        </Button>
        {hasFilters ? (
          <Button asChild variant="ghost" className="h-10 px-4">
            <Link href="/admin/events">Limpiar</Link>
          </Button>
        ) : null}
      </form>

      {allEvents.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-4 w-4" />}
          title="Aún no hay eventos"
          description="Crea un cliente y después su evento para comenzar a configurar la invitación."
          action={
            <Button asChild className="h-9 px-4">
              <Link href="/admin/events/new">Crear evento</Link>
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-4 w-4" />}
          title="Sin resultados"
          description="Prueba con otro término o limpia los filtros."
          action={
            <Button asChild variant="outline" className="h-9 px-4">
              <Link href="/admin/events">Limpiar filtros</Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-admin-border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Evento</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <Link
                      href={`/admin/events/${event.id}`}
                      className="block truncate text-sm font-semibold text-admin-ink hover:text-sage-dark"
                    >
                      {event.title}
                    </Link>
                    <p className="truncate text-xs text-admin-muted">/{event.slug}</p>
                  </TableCell>
                  <TableCell className="text-sm text-admin-muted">
                    {clientNames.get(event.client_id) ?? "Sin cliente"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-admin-muted">
                    {formatShortDate(event.event_date, event.timezone)}
                  </TableCell>
                  <TableCell>
                    <EventStatusBadge status={event.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/events/${event.id}/edit`}>Editar</Link>
                      </Button>
                      <Button asChild size="sm">
                        <Link href={`/admin/events/${event.id}`}>Abrir</Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
