import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { getEventConfig, parseWeddingConfig } from "@/lib/events/mapper";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { TemplateEditor } from "@/components/dashboard/template/template-editor";
import { saveTemplateConfigAction } from "../../actions";

export default async function EventTemplatePage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireStaff();

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) {
    notFound();
  }

  const config = getEventConfig(event);
  const wasInvalid = parseWeddingConfig(event.template_config) === null;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Plantilla"
        title={event.title}
        description="Personaliza cada sección. Los cambios se reflejan en la vista previa y en la invitación publicada."
      />

      <EventTabs eventId={event.id} />

      <div className="rounded-xl border border-admin-border bg-white p-5 sm:p-8">
        <TemplateEditor
          eventId={event.id}
          initialConfig={config}
          wasInvalid={wasInvalid}
          action={saveTemplateConfigAction}
        />
      </div>
    </div>
  );
}
