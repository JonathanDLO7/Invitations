import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Plus, Search, Ticket, Upload, Users } from "lucide-react";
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
import { RsvpStatusBadge } from "@/components/dashboard/status-badge";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { BulkNotificationButtons } from "@/components/dashboard/notifications/bulk-notification-buttons";

export default async function GuestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ q?: string; status?: string; group?: string }>;
}) {
  const { eventId } = await params;
  const filters = await searchParams;
  const { supabase } = await requireStaff();

  const [{ data: event }, { data: guests }, { data: groups }] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, event_date, timezone, status")
      .eq("id", eventId)
      .maybeSingle(),
    supabase
      .from("guests")
      .select(
        "id, full_name, email, phone, group_id, passes_granted, passes_confirmed, rsvp_status, token_hint, table_name",
      )
      .eq("event_id", eventId)
      .order("full_name", { ascending: true }),
    supabase
      .from("guest_groups")
      .select("id, name")
      .eq("event_id", eventId)
      .order("name", { ascending: true }),
  ]);

  if (!event) {
    notFound();
  }

  const allGuests = guests ?? [];
  const groupNames = new Map((groups ?? []).map((group) => [group.id, group.name]));

  const q = (filters.q ?? "").trim().toLowerCase();
  const status = filters.status ?? "";
  const groupId = filters.group ?? "";

  const filtered = allGuests.filter((guest) => {
    if (q) {
      const haystack = `${guest.full_name} ${guest.email ?? ""} ${guest.phone ?? ""}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (status && guest.rsvp_status !== status) return false;
    if (groupId && guest.group_id !== groupId) return false;
    return true;
  });

  const totals = allGuests.reduce(
    (acc, guest) => {
      acc.granted += guest.passes_granted;
      acc.confirmed += guest.passes_confirmed;
      if (guest.rsvp_status === "pending") acc.pending += 1;
      return acc;
    },
    { granted: 0, confirmed: 0, pending: 0 },
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Invitados"
        title={event.title}
        description={`${formatShortDate(event.event_date, event.timezone)} · ${allGuests.length} invitados`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}`}>Volver al evento</Link>
            </Button>
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}/guests/groups`}>
                <Users className="h-4 w-4" />
                Grupos
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}/guests/import`}>
                <Upload className="h-4 w-4" />
                Importar
              </Link>
            </Button>
            <Button asChild className="h-10 px-4">
              <Link href={`/admin/events/${event.id}/guests/new`}>
                <Plus className="h-4 w-4" />
                Nuevo invitado
              </Link>
            </Button>
          </div>
        }
      />

      <EventTabs eventId={event.id} />

      <div className="rounded-xl border border-admin-border bg-white p-4">
        <p className="mb-2 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
          Notificaciones
        </p>
        <BulkNotificationButtons eventId={event.id} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Invitados"
          value={allGuests.length}
          hint="Personas y familias registradas"
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          label="Pases"
          value={
            <span>
              {totals.confirmed}
              <span className="text-lg font-normal text-admin-muted"> / {totals.granted}</span>
            </span>
          }
          hint="Confirmados / otorgados"
          icon={<Ticket className="h-4 w-4" />}
        />
        <KpiCard
          label="Pendientes"
          value={totals.pending}
          hint="Sin confirmar asistencia"
          icon={<Clock className="h-4 w-4" />}
        />
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-admin-border bg-white p-4">
        <div className="min-w-52 flex-1">
          <label htmlFor="q" className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">
            Buscar
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={filters.q ?? ""}
            placeholder="Nombre, correo o teléfono"
            className="mt-1 h-10"
          />
        </div>
        <div>
          <label htmlFor="group" className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">
            Grupo
          </label>
          <select
            id="group"
            name="group"
            defaultValue={groupId}
            className="mt-1 h-10 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
          >
            <option value="">Todos</option>
            {(groups ?? []).map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">
            Estado
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status}
            className="mt-1 h-10 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none"
          >
            <option value="">Todos</option>
            <option value="pending">Pendiente</option>
            <option value="confirmed">Confirmado</option>
            <option value="declined">Declinado</option>
          </select>
        </div>
        <Button type="submit" variant="outline" className="h-10 px-4">
          <Search className="h-4 w-4" />
          Filtrar
        </Button>
      </form>

      {filtered.length === 0 ? (
        <EmptyState
          icon={
            allGuests.length === 0 ? (
              <Users className="h-4 w-4" />
            ) : (
              <Search className="h-4 w-4" />
            )
          }
          title={allGuests.length === 0 ? "Aún no hay invitados" : "Sin resultados"}
          description={
            allGuests.length === 0
              ? "Agrega invitados uno por uno o importa un CSV/Excel."
              : "Prueba con otro término o limpia los filtros."
          }
          action={
            allGuests.length === 0 ? (
              <Button asChild className="h-9 px-4">
                <Link href={`/admin/events/${event.id}/guests/new`}>Nuevo invitado</Link>
              </Button>
            ) : (
              <Button asChild variant="outline" className="h-9 px-4">
                <Link href={`/admin/events/${event.id}/guests`}>Limpiar filtros</Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-admin-border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invitado</TableHead>
                <TableHead>Grupo / mesa</TableHead>
                <TableHead>Pases</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Link</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((guest) => (
                <TableRow key={guest.id}>
                  <TableCell>
                    <Link
                      href={`/admin/events/${event.id}/guests/${guest.id}`}
                      className="font-semibold tracking-tight text-lg text-admin-ink hover:text-sage-dark"
                    >
                      {guest.full_name}
                    </Link>
                    <p className="text-xs text-admin-muted">{guest.email ?? guest.phone ?? "Sin contacto"}</p>
                  </TableCell>
                  <TableCell className="text-sm text-admin-muted">
                    <p>{guest.group_id ? groupNames.get(guest.group_id) ?? "Grupo" : "Sin grupo"}</p>
                    <p>{guest.table_name ?? "Sin mesa"}</p>
                  </TableCell>
                  <TableCell className="text-sm text-admin-ink">
                    {guest.passes_confirmed} / {guest.passes_granted}
                  </TableCell>
                  <TableCell>
                    <RsvpStatusBadge status={guest.rsvp_status} />

                  </TableCell>
                  <TableCell className="text-xs text-admin-muted">…{guest.token_hint}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/events/${event.id}/guests/${guest.id}`}>Ver</Link>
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
