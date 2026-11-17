import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventTabs } from "@/components/dashboard/events/event-tabs";
import { EventReport } from "@/components/dashboard/reports/event-report";
import { getEventReportForViewer } from "@/lib/checkin/report";

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const report = await getEventReportForViewer(eventId);

  if (!report) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Reportes"
        title={report.event.title}
        description="Confirmaciones, check-in y exportación del evento."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href={`/admin/events/${report.event.id}`}>Volver al evento</Link>
            </Button>
            <Button asChild className="h-10 px-4">
              <Link href={`/admin/events/${report.event.id}/checkin`}>Abrir check-in</Link>
            </Button>
          </div>
        }
      />

      <EventTabs eventId={report.event.id} />

      <EventReport report={report} />
    </div>
  );
}
