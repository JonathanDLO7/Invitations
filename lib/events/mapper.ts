import type { Json } from "@/lib/supabase/database.types";
import type { Database } from "@/lib/supabase/database.types";
import type { InvitationEvent, InvitationVenue } from "@/lib/templates/types";
import {
  weddingConfigSchema,
  type WeddingConfig,
} from "@/lib/templates/wedding-classic/schema";
import { createDefaultWeddingConfig } from "@/lib/templates/wedding-classic/defaults";

export type EventRow = Database["public"]["Tables"]["events"]["Row"];

export function parseWeddingConfig(value: Json): WeddingConfig | null {
  const result = weddingConfigSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function getEventConfig(row: EventRow): WeddingConfig {
  return (
    parseWeddingConfig(row.template_config) ??
    createDefaultWeddingConfig(
      row.host_names,
      row.ceremony_address ?? "México",
      row.event_type,
    )
  );
}

function toVenue(
  name: string | null,
  address: string | null,
  mapsUrl: string | null,
  startsAt: string | null,
  fallbackName: string,
): InvitationVenue | undefined {
  if (!name && !address && !mapsUrl) return undefined;

  return {
    name: name ?? fallbackName,
    address: address ?? "",
    mapsUrl: mapsUrl ?? "",
    startsAt: startsAt ?? undefined,
  };
}

export function toInvitationEvent(row: EventRow): InvitationEvent {
  return {
    id: row.id,
    title: row.title,
    eventDate: row.event_date,
    timezone: row.timezone,
    rsvpDeadline: row.rsvp_deadline,
    eventType: row.event_type,
    ceremony: toVenue(
      row.ceremony_name,
      row.ceremony_address,
      row.ceremony_maps_url,
      row.ceremony_starts_at,
      "Ceremonia",
    ),
    reception: toVenue(
      row.reception_name,
      row.reception_address,
      row.reception_maps_url,
      row.reception_starts_at,
      "Festejo",
    ),
  };
}
