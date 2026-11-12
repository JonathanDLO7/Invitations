import Link from "next/link";
import { notFound } from "next/navigation";
import { requireEventAccess } from "@/lib/auth/guard";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClientEventTabs } from "@/components/dashboard/events/client-event-tabs";
import { EventReport } from "@/components/dashboard/reports/event-report";

export default async function ClientReportsPage({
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
    <div className="space-y-8">
      <PageHeader
        eyebrow="Reportes"
        title={event.title}
        description="Consulta las confirmaciones y el check-in de tu evento."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href="/cliente">Mis eventos</Link>
            </Button>
            <Button asChild className="h-10 px-4">
              <Link href={`/cliente/${event.id}/guests`}>Gestionar invitados</Link>
            </Button>
          </div>
        }
      />

      <ClientEventTabs eventId={event.id} />

      <EventReport eventId={event.id} />
    </div>
  );
}
