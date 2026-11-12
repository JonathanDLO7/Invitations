import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";

const statusLabels = {
  draft: "Borrador",
  active: "Activo",
  closed: "Cerrado",
} as const;

export default async function EventsPage() {
  const { supabase } = await requireStaff();

  const [{ data: events }, { data: clients }] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, client_id, event_date, timezone, status, template_key")
      .order("event_date", { ascending: true }),
    supabase.from("clients").select("id, name"),
  ]);

  const clientNames = new Map((clients ?? []).map((client) => [client.id, client.name]));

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

      {(events ?? []).length === 0 ? (
        <div className="rounded-2xl border border-admin-border bg-white/70 p-10 text-center">
          <CalendarDays className="mx-auto h-6 w-6 text-admin-accent" />
          <h2 className="mt-3 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Aún no hay eventos</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-admin-muted">
            Crea un cliente y después su evento para comenzar a configurar la invitación.
          </p>
          <Button asChild className="mt-6 h-10 px-5">
            <Link href="/admin/events/new">Crear evento</Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-admin-border bg-white/70">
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
              {(events ?? []).map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <Link
                      href={`/admin/events/${event.id}`}
                      className="font-sans font-semibold tracking-tight text-lg text-admin-ink hover:text-sage-dark"
                    >
                      {event.title}
                    </Link>
                    <p className="text-xs text-admin-muted">{event.template_key}</p>
                  </TableCell>
                  <TableCell className="text-sm text-admin-muted">
                    {clientNames.get(event.client_id) ?? "Sin cliente"}
                  </TableCell>
                  <TableCell className="text-sm text-admin-muted">
                    {formatShortDate(event.event_date, event.timezone)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={event.status === "active" ? "default" : "secondary"}>
                      {statusLabels[event.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/events/${event.id}/edit`}>Editar</Link>
                      </Button>
                      <Button asChild size="sm">
                        <Link href={`/admin/events/${event.id}/template`}>Plantilla</Link>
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
