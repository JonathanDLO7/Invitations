import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isStaffRole } from "@/lib/auth/roles";
import { reportError } from "@/lib/observability/logger";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> },
) {
  const { eventId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ results: [] }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!isStaffRole(profile?.role)) {
    return NextResponse.json({ results: [] }, { status: 403 });
  }

  const query = (new URL(request.url).searchParams.get("q") ?? "").trim();
  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const safe = query.replace(/[%,]/g, " ").trim();
  if (!safe) {
    return NextResponse.json({ results: [] });
  }

  const { data, error } = await supabase
    .from("guests")
    .select(
      "id, full_name, email, phone, token_hint, passes_granted, passes_confirmed, checked_in_passes, rsvp_status",
    )
    .eq("event_id", eventId)
    .or(
      `full_name.ilike.%${safe}%,email.ilike.%${safe}%,phone.ilike.%${safe}%,token_hint.ilike.%${safe}%`,
    )
    .limit(12);

  if (error) {
    reportError("guests.search", error, { eventId });
    return NextResponse.json({ results: [] }, { status: 500 });
  }

  return NextResponse.json({ results: data ?? [] });
}
