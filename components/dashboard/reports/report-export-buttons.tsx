import { FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

function reportHref(eventId: string, format: "xlsx" | "csv") {
  return `/api/events/${eventId}/reports/export?format=${format}`;
}

export function ReportExportButtons({ eventId }: { eventId: string }) {
  return (
    <div className="flex w-full flex-wrap gap-2 sm:w-auto">
      <Button asChild className="flex-1 sm:flex-none">
        <a href={reportHref(eventId, "xlsx")}>
          <FileSpreadsheet className="h-4 w-4" />
          Exportar Excel
        </a>
      </Button>
      <Button asChild variant="outline" className="flex-1 sm:flex-none">
        <a href={reportHref(eventId, "csv")}>
          <FileText className="h-4 w-4" />
          CSV
        </a>
      </Button>
    </div>
  );
}
