import { FileSpreadsheet, FileText } from "lucide-react";

function reportHref(eventId: string, format: "xlsx" | "csv") {
  return `/api/events/${eventId}/reports/export?format=${format}`;
}

export function ReportExportButtons({ eventId }: { eventId: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={reportHref(eventId, "xlsx")}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/80"
      >
        <FileSpreadsheet className="h-4 w-4" />
        Exportar Excel
      </a>
      <a
        href={reportHref(eventId, "csv")}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted"
      >
        <FileText className="h-4 w-4" />
        CSV
      </a>
    </div>
  );
}
