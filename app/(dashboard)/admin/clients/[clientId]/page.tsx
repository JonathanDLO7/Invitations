import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Mail, Phone, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import { formatShortDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/dashboard/page-header";
import { ConfirmDeleteDialog } from "@/components/dashboard/confirm-delete-dialog";
import { deleteClientAction } from "../actions";

const statusLabels = {
  draft: "Borrador",
  active: "Activo",
  closed: "Cerrado",
} as const;

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const { supabase } = await requireStaff();

  const { data: client } = await supabase
    .from("clients")
    .select("id, name, email, phone, company, notes, created_at")
    .eq("id", clientId)
    .maybeSingle();

  if (!client) {
    notFound();
  }

  const { data: events } = await supabase
    .from("events")
    .select("id, title, event_date, timezone, status, template_key")
    .eq("client_id", client.id)
    .order("event_date", { ascending: true });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Cliente"
        title={client.name}
        description={client.company ?? undefined}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-5">
              <Link href={`/admin/clients/${client.id}/edit`}>Editar</Link>
            </Button>
            <ConfirmDeleteDialog
              id={client.id}
              title={`Eliminar a ${client.name}`}
              description="Se eliminarán también sus eventos e invitaciones. Esta acción no se puede deshacer."
              action={deleteClientAction}
            />
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Correo</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-admin-ink">
            <Mail className="h-4 w-4 text-admin-accent" />
            {client.email ?? "Sin correo"}
          </p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Teléfono</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-admin-ink">
            <Phone className="h-4 w-4 text-admin-accent" />
            {client.phone ?? "Sin teléfono"}
          </p>
        </div>
        <div className="rounded-xl border border-admin-border bg-white/70 p-5">
          <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">Notas</p>
          <p className="mt-2 text-sm leading-relaxed text-admin-muted">
            {client.notes ?? "Sin notas"}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Eventos</h2>
          <Button asChild className="h-10 px-5">
            <Link href={`/admin/events/new?clientId=${client.id}`}>
              <Plus className="h-4 w-4" />
              Nuevo evento
            </Link>
          </Button>
        </div>

        {(events ?? []).length === 0 ? (
          <div className="rounded-2xl border border-admin-border bg-white/70 p-10 text-center">
            <CalendarDays className="mx-auto h-6 w-6 text-admin-accent" />
            <h3 className="mt-3 font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">
              Este cliente aún no tiene eventos
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-admin-muted">
              Crea el evento para configurar la plantilla y después agregar invitados.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {(events ?? []).map((event) => (
              <Link
                key={event.id}
                href={`/admin/events/${event.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-admin-border bg-white/70 px-5 py-4 transition hover:border-slate-300"
              >
                <div>
                  <p className="font-sans font-semibold tracking-tight text-xl text-admin-ink">{event.title}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-admin-muted">
                    <CalendarDays className="h-3.5 w-3.5 text-admin-accent" />
                    {formatShortDate(event.event_date, event.timezone)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={event.status === "active" ? "default" : "secondary"}>
                    {statusLabels[event.status]}
                  </Badge>
                  <span className="text-xs text-sage-dark">{event.template_key}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
