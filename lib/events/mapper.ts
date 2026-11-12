import type { Json } from "@/lib/supabase/database.types";
import type { Database } from "@/lib/supabase/database.types";
import type { InvitationEvent } from "@/lib/templates/types";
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
    createDefaultWeddingConfig(row.host_names, row.ceremony_address ?? "México")
  );
}

export function toInvitationEvent(row: EventRow): InvitationEvent {
  const ceremony =
    row.ceremony_name && row.ceremony_starts_at
      ? {
          name: row.ceremony_name,
          address: row.ceremony_address ?? "",
          mapsUrl: row.ceremony_maps_url ?? "",
          startsAt: row.ceremony_starts_at,
        }
      : undefined;

  const reception =
    row.reception_name && row.reception_starts_at
      ? {
          name: row.reception_name,
          address: row.reception_address ?? "",
          mapsUrl: row.reception_maps_url ?? "",
          startsAt: row.reception_starts_at,
        }
      : undefined;

  return {
    id: row.id,
    title: row.title,
    eventDate: row.event_date,
    timezone: row.timezone,
    rsvpDeadline: row.rsvp_deadline,
    ceremony,
    reception,
  };
}
