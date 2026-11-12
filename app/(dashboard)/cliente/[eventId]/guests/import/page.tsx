import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEventAccess } from "@/lib/auth/guard";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClientEventTabs } from "@/components/dashboard/events/client-event-tabs";
import { ImportWizard } from "@/components/dashboard/guests/import-wizard";

export default async function ImportGuestsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireEventAccess(eventId);

  const { data: event } = await supabase
    .from("events")
    .select("id, title")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        eyebrow="Invitados"
        title="Importar invitados"
        description={`${event.title}. CSV o Excel con la plantilla indicada.`}
        actions={
          <Link href={`/cliente/${event.id}/guests`} className="text-sm text-admin-muted hover:text-admin-ink">
            Volver a invitados
          </Link>
        }
      />

      <ClientEventTabs eventId={event.id} />

      <div className="rounded-xl border border-admin-border bg-white p-6 sm:p-8">
        <ImportWizard eventId={event.id} basePath={`/cliente/${event.id}/guests`} />
      </div>
    </div>
  );
}
