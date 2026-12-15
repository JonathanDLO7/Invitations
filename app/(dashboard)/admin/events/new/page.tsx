import Link from "next/link";
import { requireStaff } from "@/lib/auth/guard";
import { listTemplateCatalog } from "@/lib/templates/catalog";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventForm } from "@/components/dashboard/events/event-form";
import { createEventAction } from "../actions";

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string; template?: string }>;
}) {
  const { clientId, template } = await searchParams;
  const { supabase } = await requireStaff();

  const { data: clients } = await supabase
    .from("clients")
    .select("id, name")
    .order("name", { ascending: true });

  if ((clients ?? []).length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 text-center">
        <PageHeader eyebrow="Eventos" title="Nuevo evento" />
        <div className="rounded-xl border border-admin-border bg-white p-10">
          <h2 className="font-semibold tracking-tight text-2xl text-admin-ink">Primero crea un cliente</h2>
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

  const templates = listTemplateCatalog().map((item) => ({
    key: item.key,
    name: item.name,
  }));

  const selectedClient =
    clientId && clients?.some((client) => client.id === clientId)
      ? clientId
      : clients?.[0]?.id;
  const selectedTemplate = templates.some((item) => item.key === template)
    ? template
    : templates[0]?.key;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Eventos"
        title="Nuevo evento"
        description="Define las fechas, ubicaciones y la plantilla inicial. Después podrás personalizar todo el contenido."
      />

      <div className="rounded-xl border border-admin-border bg-white p-6 sm:p-8">
        <EventForm
          action={createEventAction}
          clients={clients ?? []}
          templates={templates}
          initial={{ client_id: selectedClient, template_key: selectedTemplate }}
          submitLabel="Crear evento"
          cancelHref={selectedClient ? `/admin/clients/${selectedClient}` : "/admin/events"}
        />
      </div>
    </div>
  );
}
