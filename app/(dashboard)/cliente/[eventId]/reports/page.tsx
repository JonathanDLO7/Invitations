import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { ClientEventTabs } from "@/components/dashboard/events/client-event-tabs";
import { EventReport } from "@/components/dashboard/reports/event-report";
import { getEventReportForViewer } from "@/lib/checkin/report";

export default async function ClientReportsPage({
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
        description="Consulta las confirmaciones y el check-in de tu evento."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="h-10 px-4">
              <Link href="/cliente">Mis eventos</Link>
            </Button>
            <Button asChild className="h-10 px-4">
              <Link href={`/cliente/${report.event.id}/guests`}>Gestionar invitados</Link>
            </Button>
          </div>
        }
      />

      <ClientEventTabs eventId={report.event.id} />

      <EventReport report={report} />
    </div>
  );
}
