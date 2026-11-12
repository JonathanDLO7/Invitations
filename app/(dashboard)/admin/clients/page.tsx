import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/dashboard/page-header";
import { ConfirmDeleteDialog } from "@/components/dashboard/confirm-delete-dialog";
import { deleteClientAction } from "./actions";

export default async function ClientsPage() {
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

      {(clients ?? []).length === 0 ? (
        <div className="rounded-2xl border border-admin-border bg-white/70 p-10 text-center">
          <h2 className="font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Aún no hay clientes</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-admin-muted">
            Crea el primer cliente para después registrar su evento e invitación.
          </p>
          <Button asChild className="mt-6 h-10 px-5">
            <Link href="/admin/clients/new">Crear cliente</Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-admin-border bg-white/70">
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
              {(clients ?? []).map((client) => (
                <TableRow key={client.id}>
                  <TableCell>
                    <Link
                      href={`/admin/clients/${client.id}`}
                      className="font-sans font-semibold tracking-tight text-lg text-admin-ink hover:text-sage-dark"
                    >
                      {client.name}
                    </Link>
                    {client.company ? (
                      <p className="text-xs text-admin-muted">{client.company}</p>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-sm text-admin-muted">
                    <p>{client.email ?? "Sin correo"}</p>
                    <p>{client.phone ?? "Sin teléfono"}</p>
                  </TableCell>
                  <TableCell className="text-sm text-admin-ink">
                    {eventCounts.get(client.id) ?? 0}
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
