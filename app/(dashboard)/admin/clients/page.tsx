import Link from "next/link";
import { CalendarCheck2, CalendarDays, Plus, Search, Users } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { KpiCard } from "@/components/dashboard/kpi-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { ConfirmDeleteDialog } from "@/components/dashboard/confirm-delete-dialog";
import { deleteClientAction } from "./actions";

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q: rawQuery } = await searchParams;
  const query = (rawQuery ?? "").trim();
  const { supabase } = await requireStaff();

  const [{ data: clients }, { data: events }] = await Promise.all([
    supabase
      .from("clients")
      .select("id, name, email, phone, company, created_at")
      .order("name", { ascending: true }),
    supabase.from("events").select("client_id"),
  ]);

  const eventCounts = new Map<string, number>();
  for (const event of events ?? []) {
    eventCounts.set(event.client_id, (eventCounts.get(event.client_id) ?? 0) + 1);
  }

  const allClients = clients ?? [];
  const needle = query.toLowerCase();
  const filtered = needle
    ? allClients.filter((client) =>
        `${client.name} ${client.company ?? ""} ${client.email ?? ""} ${client.phone ?? ""}`
          .toLowerCase()
          .includes(needle),
      )
    : allClients;
  const withEvents = allClients.filter((client) => (eventCounts.get(client.id) ?? 0) > 0)
    .length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Directorio"
        title="Clientes"
        description="Personas, parejas y empresas que contratan los eventos."
        actions={
          <Button asChild className="h-10 px-5">
            <Link href="/admin/clients/new">
              <Plus className="h-4 w-4" />
              Nuevo cliente
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Clientes"
          value={allClients.length}
          hint="En el directorio"
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          label="Con eventos"
          value={withEvents}
          hint="Clientes con al menos un evento"
          icon={<CalendarCheck2 className="h-4 w-4" />}
        />
        <KpiCard
          label="Eventos"
          value={events?.length ?? 0}
          hint="Asociados a clientes"
          icon={<CalendarDays className="h-4 w-4" />}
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
            placeholder="Nombre, empresa, correo o teléfono"
            className="mt-1 h-10"
          />
        </div>
        <Button type="submit" variant="outline" className="h-10 px-4">
          <Search className="h-4 w-4" />
          Filtrar
        </Button>
        {query ? (
          <Button asChild variant="ghost" className="h-10 px-4">
            <Link href="/admin/clients">Limpiar</Link>
          </Button>
        ) : null}
      </form>

      {allClients.length === 0 ? (
        <EmptyState
          icon={<Users className="h-4 w-4" />}
          title="Aún no hay clientes"
          description="Crea el primer cliente para después registrar su evento e invitación."
          action={
            <Button asChild className="h-9 px-4">
              <Link href="/admin/clients/new">Crear cliente</Link>
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-4 w-4" />}
          title="Sin resultados"
          description={`No encontramos clientes para “${query}”.`}
          action={
            <Button asChild variant="outline" className="h-9 px-4">
              <Link href="/admin/clients">Limpiar búsqueda</Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-admin-border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Eventos</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-admin-ink">
                        {initials(client.name) || "C"}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/clients/${client.id}`}
                          className="block truncate text-sm font-semibold text-admin-ink hover:text-sage-dark"
                        >
                          {client.name}
                        </Link>
                        {client.company ? (
                          <p className="truncate text-xs text-admin-muted">{client.company}</p>
                        ) : null}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-admin-muted">
                    <p className="truncate">{client.email ?? "Sin correo"}</p>
                    <p className="truncate">{client.phone ?? "Sin teléfono"}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="tabular-nums">
                      {eventCounts.get(client.id) ?? 0}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/admin/clients/${client.id}/edit`}>Editar</Link>
                      </Button>
                      <ConfirmDeleteDialog
                        id={client.id}
                        title={`Eliminar a ${client.name}`}
                        description="Se eliminarán también sus eventos e invitaciones. Esta acción no se puede deshacer."
                        action={deleteClientAction}
                      />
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
