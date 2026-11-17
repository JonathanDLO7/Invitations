import Link from "next/link";
import { CalendarDays, Plus, Search } from "lucide-react";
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
import { SummaryStrip } from "@/components/dashboard/summary-strip";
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
    <div className="space-y-5">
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

      <SummaryStrip
        items={[
          { label: "Eventos", value: allEvents.length },
          { label: "Activos", value: activeCount },
          { label: "Próximos", value: upcomingCount },
          { label: "Borradores", value: draftCount },
        ]}
      />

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
      ) : (
        <div className="overflow-hidden rounded-2xl border border-admin-border/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="border-b border-admin-border/70 p-3">
            <form className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-52 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
                <Input
                  id="q"
                  name="q"
                  defaultValue={query}
                  placeholder="Evento, cliente o slug"
                  aria-label="Buscar eventos"
                  className="h-10 pl-9"
                />
              </div>
              <select
                id="status"
                name="status"
                defaultValue={status}
                aria-label="Filtrar por estado"
                className="h-10 rounded-lg border border-input bg-white px-3 text-sm outline-none"
              >
                <option value="">Todos los estados</option>
                <option value="draft">Borrador</option>
                <option value="active">Activo</option>
                <option value="closed">Cerrado</option>
              </select>
              <Button type="submit" variant="outline" className="h-10 px-4">
                Filtrar
              </Button>
              {hasFilters ? (
                <Button asChild variant="ghost" className="h-10 px-4">
                  <Link href="/admin/events">Limpiar</Link>
                </Button>
              ) : null}
            </form>
          </div>

          {filtered.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Search className="h-4 w-4" />}
                title="Sin resultados"
                description="Prueba con otro término o limpia los filtros."
                action={
                  <Button asChild variant="outline" className="h-9 px-4">
                    <Link href="/admin/events">Limpiar filtros</Link>
                  </Button>
                }
                className="border-0 bg-transparent py-10"
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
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
          )}
        </div>
      )}
    </div>
  );
}
