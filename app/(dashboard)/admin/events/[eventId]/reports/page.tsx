import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/guard";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { EventReport } from "@/components/dashboard/reports/event-report";

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const { supabase } = await requireStaff();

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
        description="Confirmaciones, check-in y exportación del evento."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${event.id}`}>Volver al evento</Link>
            </Button>
            <Button asChild className="h-10 px-4">
              <Link href={`/admin/events/${event.id}/checkin`}>Abrir check-in</Link>
            </Button>
          </div>
        }
      />

      <EventTabs eventId={event.id} />

      <EventReport eventId={event.id} />
    </div>
  );
}
