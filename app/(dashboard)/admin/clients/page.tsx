import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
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
import { SummaryStrip } from "@/components/dashboard/summary-strip";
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
    <div className="space-y-5">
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

      <SummaryStrip
        items={[
          { label: "Clientes", value: allClients.length },
          { label: "Con eventos", value: withEvents },
          { label: "Eventos", value: events?.length ?? 0 },
        ]}
      />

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
                  placeholder="Nombre, empresa, correo o teléfono"
                  aria-label="Buscar clientes"
                  className="h-10 pl-9"
                />
              </div>
              <Button type="submit" variant="outline" className="h-10 px-4">
                Filtrar
              </Button>
              {query ? (
                <Button asChild variant="ghost" className="h-10 px-4">
                  <Link href="/admin/clients">Limpiar</Link>
                </Button>
              ) : null}
            </form>
          </div>

          {filtered.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={<Search className="h-4 w-4" />}
                title="Sin resultados"
                description={`No encontramos clientes para “${query}”.`}
                action={
                  <Button asChild variant="outline" className="h-9 px-4">
                    <Link href="/admin/clients">Limpiar búsqueda</Link>
                  </Button>
                }
                className="border-0 bg-transparent py-10"
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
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
          )}
        </div>
      )}
    </div>
  );
}
