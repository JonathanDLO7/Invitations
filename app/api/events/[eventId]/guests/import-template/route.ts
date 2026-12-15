import { NextResponse } from "next/server";
import { z } from "zod";
import { getViewer } from "@/lib/auth/viewer";
import { isStaffRole } from "@/lib/auth/roles";
import { buildImportTemplateBuffer } from "@/lib/guests/import-template";
import { reportError } from "@/lib/observability/logger";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  const { eventId } = await params;
  const idResult = z.string().uuid().safeParse(eventId);

  if (!idResult.success) {
    return NextResponse.json({ error: "Evento inválido." }, { status: 400 });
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

  const [{ data: event }, { data: groups }, { data: guests }] = await Promise.all([
    supabase
      .from("events")
      .select("id, title")
      .eq("id", idResult.data)
      .maybeSingle(),
    supabase
      .from("guest_groups")
      .select("name")
      .eq("event_id", idResult.data)
      .order("name", { ascending: true }),
    supabase
      .from("guests")
      .select("table_name")
      .eq("event_id", idResult.data)
      .not("table_name", "is", null),
  ]);

  if (!event) {
    return NextResponse.json({ error: "Evento no encontrado." }, { status: 404 });
  }

  const tables = [
    ...new Set(
      (guests ?? [])
        .map((guest) => guest.table_name?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ].sort((a, b) => a.localeCompare(b, "es"));

  try {
    const buffer = await buildImportTemplateBuffer({
      eventTitle: event.title,
      groups: (groups ?? []).map((group) => group.name),
      tables,
    });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="invitados-${event.id}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    reportError("guests.import-template", error, { eventId: event.id });
    return NextResponse.json(
      { error: "No se pudo generar la plantilla." },
      { status: 500 },
    );
  }
}
