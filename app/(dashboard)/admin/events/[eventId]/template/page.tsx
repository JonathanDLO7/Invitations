import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Sparkles } from "lucide-react";
import { requireStaff } from "@/lib/auth/guard";
import {
  getTemplateCatalogEntry,
  getTemplateLabel,
  listTemplateCatalog,
} from "@/lib/templates/catalog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { EventLocationsForm } from "@/components/dashboard/events/event-locations-form";
import { TemplateEditor } from "@/components/dashboard/template/template-editor";
import { TemplateSwitcher } from "@/components/dashboard/templates/template-switcher";
import { TemplateThumbnail } from "@/components/dashboard/templates/template-thumbnail";
import { Button } from "@/components/ui/button";
import {
  createPalettePresetAction,
  deletePalettePresetAction,
} from "@/lib/events/palette-actions";
import { getSharedPalettePresets } from "@/lib/events/presets";
import { getEventConfig, parseWeddingConfig } from "@/lib/events/mapper";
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
  const currentTemplate = getTemplateCatalogEntry(event.template_key);
  const templates = listTemplateCatalog();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Plantilla"
        title={event.title}
        description="Elige el diseño visual y personaliza cada sección. Los cambios se reflejan en la vista previa y en la invitación publicada."
      />

      <EventTabs eventId={event.id} />

      <section className="overflow-hidden rounded-3xl border border-admin-border/80 bg-white shadow-[0_1px_2px_rgba(23,32,26,0.035)]">
        <div className="grid gap-0 md:grid-cols-[0.95fr_1.05fr]">
          <div className="p-3 sm:p-4">
            {currentTemplate ? (
              <TemplateThumbnail
                entry={currentTemplate}
                className="rounded-2xl border border-admin-border/70"
              />
            ) : null}
          </div>
          <div className="flex flex-col justify-center gap-4 border-t border-admin-border/70 p-5 md:border-l md:border-t-0 md:p-6">
            <div>
              <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-sage-dark">
                <Sparkles className="h-3.5 w-3.5" />
                Diseño de la invitación
              </p>
              <h2 className="mt-2 font-display text-[2rem] font-light leading-none tracking-tight text-admin-ink">
                {getTemplateLabel(event.template_key)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-admin-muted">
                {currentTemplate?.description ??
                  "Esta plantilla usa el diseño clásico de invitación."}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <TemplateSwitcher
                eventId={event.id}
                currentKey={event.template_key}
                templates={templates}
              />
              <Button asChild variant="outline">
                <Link href={`/admin/events/${event.id}/preview`} target="_blank" rel="noreferrer">
                  <Eye className="h-4 w-4" />
                  Ver vista previa
                </Link>
              </Button>
              <Button asChild variant="ghost">
                <Link href="/admin/templates">Ver catálogo</Link>
              </Button>
            </div>
            <p className="text-xs leading-relaxed text-admin-muted">
              Al cambiar de plantilla se conservan tus textos, paleta, secciones, invitados y RSVP.
            </p>
          </div>
        </div>
      </section>

      <EventLocationsForm
        eventId={event.id}
        timezone={event.timezone}
        initial={event}
        action={saveEventLocationsAction}
      />

      <div className="rounded-2xl border border-admin-border/80 bg-white p-5 sm:p-8">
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
