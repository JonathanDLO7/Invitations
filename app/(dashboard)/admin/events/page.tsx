import Link from "next/link";
import { CalendarDays, Plus, Search } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { getTemplateLabel, listTemplateCatalog } from "@/lib/templates/catalog";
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
  searchParams: Promise<{ q?: string; status?: string; template?: string }>;
}) {
  const { q: rawQuery, status: rawStatus, template: rawTemplate } = await searchParams;
  const query = (rawQuery ?? "").trim();
  const status = rawStatus ?? "";
  const template = rawTemplate ?? "";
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
    if (template && event.template_key !== template) return false;
    if (!needle) return true;
    return `${event.title} ${event.slug} ${clientNames.get(event.client_id) ?? ""} ${
      getTemplateLabel(event.template_key)
    }`
      .toLowerCase()
      .includes(needle);
  });

  const activeCount = allEvents.filter((event) => event.status === "active").length;
  const draftCount = allEvents.filter((event) => event.status === "draft").length;
  const upcomingCount = allEvents.filter((event) => event.event_date >= now).length;
  const hasFilters = Boolean(query || status || template);
  const templateOptions = listTemplateCatalog().map((item) => ({
    key: item.key,
    name: item.name,
  }));

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Agenda"
        title="Eventos"
        description="Todos los eventos y sus fechas. Entra para configurar la plantilla y la invitación."
        actions={
          <Button asChild>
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
            <Button asChild>
              <Link href="/admin/events/new">Crear evento</Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-admin-border/80 bg-white shadow-[0_1px_2px_rgba(23,32,26,0.03)]">
          <div className="border-b border-admin-border/70 p-3">
            <form className="grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
              <div className="relative min-w-0 sm:col-span-2 lg:min-w-52 lg:flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-muted" />
                <Input
                  id="q"
                  name="q"
                  defaultValue={query}
                  placeholder="Evento, cliente o slug"
                  aria-label="Buscar eventos"
                  className="pl-10"
                />
              </div>
              <select
                id="status"
                name="status"
                defaultValue={status}
                aria-label="Filtrar por estado"
                className="h-11 w-full rounded-xl border border-input bg-white px-3 text-base outline-none focus-visible:border-primary/55 focus-visible:ring-4 focus-visible:ring-primary/10 sm:h-10 sm:text-sm lg:w-auto"
              >
                <option value="">Todos los estados</option>
                <option value="draft">Borrador</option>
                <option value="active">Activo</option>
                <option value="closed">Cerrado</option>
              </select>
              <select
                id="template"
                name="template"
                defaultValue={template}
                aria-label="Filtrar por plantilla"
                className="h-11 w-full rounded-xl border border-input bg-white px-3 text-base outline-none focus-visible:border-primary/55 focus-visible:ring-4 focus-visible:ring-primary/10 sm:h-10 sm:text-sm lg:w-auto"
              >
                <option value="">Todas las plantillas</option>
                {templateOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2 sm:col-span-2 lg:col-span-1 lg:contents">
                <Button type="submit" variant="outline" className="flex-1 lg:flex-none">
                  Filtrar
                </Button>
                {hasFilters ? (
                  <Button asChild variant="ghost" className="flex-1 lg:flex-none">
                    <Link href="/admin/events">Limpiar</Link>
                  </Button>
                ) : null}
              </div>
            </form>
          </div>

          {filtered.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Search className="h-4 w-4" />}
                title="Sin resultados"
                description="Prueba con otro término o limpia los filtros."
                action={
                  <Button asChild variant="outline">
                    <Link href="/admin/events">Limpiar filtros</Link>
                  </Button>
                }
                className="border-0 bg-transparent py-10"
              />
            </div>
          ) : (
            <>
              <ul className="divide-y divide-admin-border/70 md:hidden">
                {filtered.map((event) => (
                  <li key={event.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/admin/events/${event.id}`}
                          className="block truncate text-base font-semibold text-admin-ink hover:text-sage-dark"
                        >
                          {event.title}
                        </Link>
                        <p className="truncate text-xs text-admin-muted">
                          {clientNames.get(event.client_id) ?? "Sin cliente"}
                        </p>
                      </div>
                      <EventStatusBadge status={event.status} className="shrink-0" />
                    </div>
                    <div className="space-y-1.5 rounded-xl bg-admin-bg/75 px-3 py-2.5 text-xs text-admin-muted">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatShortDate(event.event_date, event.timezone)}
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 font-medium text-sage-dark ring-1 ring-admin-border/70">
                          {getTemplateLabel(event.template_key)}
                        </span>
                      </div>
                      <p className="truncate">/{event.slug}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/events/${event.id}/edit`}>Editar</Link>
                      </Button>
                      <Button asChild size="sm">
                        <Link href={`/admin/events/${event.id}`}>Abrir</Link>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Evento</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Plantilla</TableHead>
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
                        <TableCell>
                          <span className="inline-flex rounded-full bg-admin-bg px-2.5 py-1 text-xs font-medium text-sage-dark">
                            {getTemplateLabel(event.template_key)}
                          </span>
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
            </>
          )}
        </div>
      )}
    </div>
  );
}
