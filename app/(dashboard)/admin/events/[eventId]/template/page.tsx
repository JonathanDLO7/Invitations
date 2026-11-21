import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { getEventConfig, parseWeddingConfig } from "@/lib/events/mapper";
import {
  createPalettePresetAction,
  deletePalettePresetAction,
} from "@/lib/events/palette-actions";
import { getSharedPalettePresets } from "@/lib/events/presets";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { EventLocationsForm } from "@/components/dashboard/events/event-locations-form";
import { TemplateEditor } from "@/components/dashboard/template/template-editor";
import { saveEventLocationsAction, saveTemplateConfigAction } from "../../actions";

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
  const presets = await getSharedPalettePresets(supabase);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Plantilla"
        title={event.title}
        description="Personaliza cada sección. Los cambios se reflejan en la vista previa y en la invitación publicada."
      />

      <EventTabs eventId={event.id} />

      <EventLocationsForm
        eventId={event.id}
        timezone={event.timezone}
        initial={event}
        action={saveEventLocationsAction}
      />

      <div className="rounded-xl border border-admin-border bg-white p-5 sm:p-8">
        <TemplateEditor
          eventId={event.id}
          initialConfig={config}
          wasInvalid={wasInvalid}
          action={saveTemplateConfigAction}
          presets={presets}
          createPresetAction={createPalettePresetAction}
          deletePresetAction={deletePalettePresetAction}
        />
      </div>
    </div>
  );
}
