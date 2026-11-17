import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { requireEventAccess } from "@/lib/auth/guard";
import { computeReportMetrics } from "./metrics";

type DB = SupabaseClient<Database>;

export type ReportGuest = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  group_id: string | null;
  table_name: string | null;
  passes_granted: number;
  passes_confirmed: number;
  rsvp_status: "pending" | "confirmed" | "declined";
  checked_in_at: string | null;
  checked_in_passes: number;
};

export type ReportCheckin = {
  id: string;
  guest_id: string;
  passes: number;
  method: "qr" | "manual";
  created_at: string;
};

export type ReportGroup = {
  key: string;
  name: string;
  guests: number;
  confirmedPasses: number;
  checkedGuests: number;
  checkedPasses: number;
};

export type ReportTable = {
  name: string;
  guests: number;
  checkedGuests: number;
  checkedPasses: number;
};

export async function getEventReport(supabase: DB, eventId: string) {
  const [eventRes, guestsRes, checkinsRes, groupsRes] = await Promise.all([
    supabase.from("events").select("*").eq("id", eventId).maybeSingle(),
    supabase
      .from("guests")
      .select(
        "id, full_name, email, phone, group_id, table_name, passes_granted, passes_confirmed, rsvp_status, checked_in_at, checked_in_passes",
      )
      .eq("event_id", eventId)
      .order("full_name", { ascending: true }),
    supabase
      .from("checkins")
      .select("id, guest_id, passes, method, created_at")
      .eq("event_id", eventId)
      .order("created_at", { ascending: false }),
    supabase
      .from("guest_groups")
      .select("id, name")
      .eq("event_id", eventId)
      .order("name", { ascending: true }),
  ]);

  const event = eventRes.data;
  if (!event) return null;

  const guests = (guestsRes.data ?? []) as ReportGuest[];
  const checkins = (checkinsRes.data ?? []) as ReportCheckin[];
  const groups = groupsRes.data ?? [];
  const groupNames = new Map(groups.map((group) => [group.id, group.name]));

  const metrics = computeReportMetrics(guests);

  const byGroupMap = new Map<string, ReportGroup>();
  const byTableMap = new Map<string, ReportTable>();

  for (const guest of guests) {
    const groupKey = guest.group_id ?? "none";
    const groupName = guest.group_id ? groupNames.get(guest.group_id) ?? "Grupo" : "Sin grupo";
    const group =
      byGroupMap.get(groupKey) ??
      {
        key: groupKey,
        name: groupName,
        guests: 0,
        confirmedPasses: 0,
        checkedGuests: 0,
        checkedPasses: 0,
      };
    group.guests += 1;
    group.confirmedPasses += guest.passes_confirmed;
    group.checkedPasses += guest.checked_in_passes;
    if (guest.checked_in_passes > 0) group.checkedGuests += 1;
    byGroupMap.set(groupKey, group);

    const tableName = guest.table_name?.trim() || "Sin mesa";
    const table =
      byTableMap.get(tableName) ?? { name: tableName, guests: 0, checkedGuests: 0, checkedPasses: 0 };
    table.guests += 1;
    table.checkedPasses += guest.checked_in_passes;
    if (guest.checked_in_passes > 0) table.checkedGuests += 1;
    byTableMap.set(tableName, table);
  }

  return {
    event,
    guests,
    checkins,
    groups,
    groupNames,
    metrics,
    byGroup: [...byGroupMap.values()].sort((a, b) => a.name.localeCompare(b.name, "es")),
    byTable: [...byTableMap.values()].sort((a, b) => a.name.localeCompare(b.name, "es")),
    noShows: guests.filter(
      (guest) => guest.rsvp_status === "confirmed" && guest.checked_in_passes === 0,
    ),
    incompleteGuests: guests.filter(
      (guest) =>
        guest.rsvp_status === "confirmed" &&
        guest.checked_in_passes > 0 &&
        guest.checked_in_passes < guest.passes_confirmed,
    ),
  };
}

export const getEventReportForViewer = cache(async (eventId: string) => {
  const { supabase } = await requireEventAccess(eventId);
  return getEventReport(supabase, eventId);
});

export type EventReportData = NonNullable<Awaited<ReturnType<typeof getEventReport>>>;
