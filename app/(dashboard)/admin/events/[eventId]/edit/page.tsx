import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { listTemplateCatalog } from "@/lib/templates/catalog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { EventForm } from "@/components/dashboard/events/event-form";
import { updateEventAction } from "../../actions";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireStaff();

  const [{ data: event }, { data: clients }] = await Promise.all([
    supabase
      .from("events")
      .select(
        "id, client_id, title, host_names, event_type, status, event_date, timezone, rsvp_deadline, template_key, ceremony_name, ceremony_address, ceremony_maps_url, ceremony_starts_at, reception_name, reception_address, reception_maps_url, reception_starts_at",
      )
      .eq("id", eventId)
      .maybeSingle(),
    supabase.from("clients").select("id, name").order("name", { ascending: true }),
  ]);

  if (!event) {
    notFound();
  }

  const templates = listTemplateCatalog().map((template) => ({
    key: template.key,
    name: template.name,
  }));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Eventos"
        title="Editar evento"
        description="Cambia fechas, ubicaciones, estado o cliente. La configuración visual se edita aparte."
      />

      <EventTabs eventId={event.id} />

      <div className="rounded-xl border border-admin-border bg-white p-6 sm:p-8">
        <EventForm
          action={updateEventAction}
          clients={clients ?? []}
          templates={templates}
          initial={event}
          submitLabel="Guardar cambios"
          cancelHref={`/admin/events/${event.id}`}
        />
      </div>
    </div>
  );
}
