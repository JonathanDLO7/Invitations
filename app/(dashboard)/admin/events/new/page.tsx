import Link from "next/link";
import { requireStaff } from "@/lib/auth/guard";
import { templateRegistry } from "@/lib/templates";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventForm } from "@/components/dashboard/events/event-form";
import { createEventAction } from "../actions";

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string }>;
}) {
  const { clientId } = await searchParams;
  const { supabase } = await requireStaff();

  const { data: clients } = await supabase
    .from("clients")
    .select("id, name")
    .order("name", { ascending: true });

  if ((clients ?? []).length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 text-center">
        <PageHeader eyebrow="Eventos" title="Nuevo evento" />
        <div className="rounded-2xl border border-admin-border bg-white/70 p-10">
          <h2 className="font-sans font-semibold tracking-tight text-2xl font-light text-admin-ink">Primero crea un cliente</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-admin-muted">
            Cada evento pertenece a un cliente. Crea el cliente y vuelve para registrar el evento.
          </p>
          <Button asChild className="mt-6 h-10 px-5">
            <Link href="/admin/clients/new">Crear cliente</Link>
          </Button>
        </div>
      </div>
    );
  }

  const templates = Object.values(templateRegistry).map((template) => ({
    key: template.key,
    name: template.name,
  }));

  const selectedClient =
    clientId && clients?.some((client) => client.id === clientId)
      ? clientId
      : clients?.[0]?.id;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Eventos"
        title="Nuevo evento"
        description="Define las fechas, ubicaciones y la plantilla inicial. Después podrás personalizar todo el contenido."
      />

      <div className="rounded-2xl border border-admin-border bg-white/70 p-6 sm:p-8">
        <EventForm
          action={createEventAction}
          clients={clients ?? []}
          templates={templates}
          initial={{ client_id: selectedClient }}
          submitLabel="Crear evento"
          cancelHref={selectedClient ? `/admin/clients/${selectedClient}` : "/admin/events"}
        />
      </div>
    </div>
  );
}
