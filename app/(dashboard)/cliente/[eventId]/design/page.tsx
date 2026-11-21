import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ClientEventTabs } from "@/components/dashboard/events/client-event-tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClientDesignEditor } from "@/components/dashboard/template/client-design-editor";
import { requireEventAccess } from "@/lib/auth/guard";
import { getEventConfig } from "@/lib/events/mapper";
import { saveEventPaletteAction } from "@/lib/events/palette-actions";
import { getSharedPalettePresets } from "@/lib/events/presets";

export default async function ClientDesignPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireEventAccess(eventId);

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) {
    notFound();
  }

  const config = getEventConfig(event);
  const presets = await getSharedPalettePresets(supabase);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Diseño"
        title={event.title}
        description="Elige los colores de tu invitación. Se aplican a la invitación web y al correo."
        actions={
          <Button asChild variant="outline" className="h-10 px-4">
            <Link href={`/cliente/${event.id}/preview`}>Vista previa</Link>
          </Button>
        }
      />

      <ClientEventTabs eventId={event.id} />

      <div className="rounded-xl border border-admin-border bg-white p-5 sm:p-8">
        <ClientDesignEditor
          eventId={event.id}
          initialPalette={config.palette}
          presets={presets}
          action={saveEventPaletteAction}
        />
      </div>
    </div>
  );
}
