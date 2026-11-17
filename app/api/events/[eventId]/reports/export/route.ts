import { NextResponse } from "next/server";
import { z } from "zod";
import { getViewer } from "@/lib/auth/viewer";
import { isStaffRole } from "@/lib/auth/roles";
import { getEventReport } from "@/lib/checkin/report";
import { buildReportCsv, buildReportXlsxBuffer } from "@/lib/checkin/report-export";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  const { eventId } = await params;
  const idResult = z.string().uuid().safeParse(eventId);
  const format = new URL(request.url).searchParams.get("format") ?? "xlsx";

  if (!idResult.success || !["csv", "xlsx"].includes(format)) {
    return NextResponse.json({ error: "Solicitud de exportación inválida." }, { status: 400 });
  }

  const { supabase, user, profile } = await getViewer();

  if (!user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  if (!isStaffRole(profile?.role)) {
    const { data: membership } = await supabase
      .from("event_members")
      .select("event_id")
      .eq("event_id", idResult.data)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!membership) {
      return NextResponse.json({ error: "Sin acceso a este evento." }, { status: 403 });
    }
  }

  const report = await getEventReport(supabase, idResult.data);

  if (!report) {
    return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
  }

  if (format === "csv") {
    const file = buildReportCsv(report);
    const buffer = Buffer.from(file.base64, "base64");

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": file.mime,
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const buffer = await buildReportXlsxBuffer(report);
  const filename = `reporte-${report.event.slug ?? report.event.id}.xlsx`;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
