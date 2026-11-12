"use server";

import { z } from "zod";
import { requireEventAccess } from "@/lib/auth/guard";
import type { ActionState } from "@/lib/validation/common";
import { getEventReport } from "./report";
import { buildReportCsv, buildReportXlsx } from "./report-export";

export type ExportReportState = ActionState & {
  filename?: string;
  mime?: string;
  base64?: string;
};

export async function exportEventReportAction(
  _state: ExportReportState,
  formData: FormData,
): Promise<ExportReportState> {
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const format = z.enum(["csv", "xlsx"]).safeParse(formData.get("format"));

  if (!eventId.success || !format.success) {
    return { ok: false, message: "Datos de exportación inválidos." };
  }

  const { supabase } = await requireEventAccess(eventId.data);
  const report = await getEventReport(supabase, eventId.data);

  if (!report) {
    return { ok: false, message: "Evento no encontrado." };
  }

  const file =
    format.data === "csv" ? buildReportCsv(report) : await buildReportXlsx(report);

  return { ok: true, ...file };
}
