"use client";

import { useActionState } from "react";
import { FileSpreadsheet, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initialActionState } from "@/lib/validation/common";
import {
  exportEventReportAction,
  type ExportReportState,
} from "@/lib/checkin/export-actions";

function downloadBase64(filename: string, mime: string, base64: string) {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ReportExportButtons({ eventId }: { eventId: string }) {
  const [state, formAction, pending] = useActionState<ExportReportState, FormData>(
    async (previous, formData) => {
      const result = await exportEventReportAction(previous, formData);
      if (result.ok && result.base64 && result.filename && result.mime) {
        downloadBase64(result.filename, result.mime, result.base64);
      }
      return result;
    },
    initialActionState as ExportReportState,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="eventId" value={eventId} />
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          name="format"
          value="csv"
          variant="outline"
          disabled={pending}
          className="h-10 px-4"
        >
          <FileText className="h-4 w-4" />
          Exportar CSV
        </Button>
        <Button
          type="submit"
          name="format"
          value="xlsx"
          variant="outline"
          disabled={pending}
          className="h-10 px-4"
        >
          <FileSpreadsheet className="h-4 w-4" />
          Exportar XLSX
        </Button>
      </div>
      {state.message && !state.ok ? (
        <p className="text-xs text-destructive">{state.message}</p>
      ) : null}
    </form>
  );
}
