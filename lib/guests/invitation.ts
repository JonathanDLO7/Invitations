import { z } from "zod";
import type { Json } from "@/lib/supabase/database.types";
import type { InvitationEvent, InvitationGuest } from "@/lib/templates/types";
import {
  weddingConfigSchema,
  type WeddingConfig,
} from "@/lib/templates/wedding-classic/schema";
import { createDefaultWeddingConfig } from "@/lib/templates/wedding-classic/defaults";
import { isInvitationEventType } from "@/lib/templates/event-copy";

const rsvpStatusSchema = z.enum(["pending", "confirmed", "declined"]);

const invitationPayloadSchema = z.object({
  event: z.object({
    id: z.string().uuid(),
    title: z.string(),
    host_names: z.string(),
    event_date: z.string(),
    timezone: z.string(),
    rsvp_deadline: z.string(),
    event_type: z.string(),
    ceremony_name: z.string().nullable(),
    ceremony_address: z.string().nullable(),
    ceremony_maps_url: z.string().nullable(),
    ceremony_starts_at: z.string().nullable(),
    reception_name: z.string().nullable(),
    reception_address: z.string().nullable(),
    reception_maps_url: z.string().nullable(),
    reception_starts_at: z.string().nullable(),
    template_key: z.string(),
    template_config: z.unknown(),
  }),
  guest: z.object({
    id: z.string().uuid(),
    full_name: z.string(),
    passes_granted: z.number(),
    passes_confirmed: z.number(),
    rsvp_status: rsvpStatusSchema,
  }),
});

export type InvitationPayload = z.infer<typeof invitationPayloadSchema>;

export function parseInvitationPayload(value: Json | null): InvitationPayload | null {
  const result = invitationPayloadSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function mapInvitationPayload(payload: InvitationPayload): {
  event: InvitationEvent;
  guest: InvitationGuest;
  config: WeddingConfig;
} {
  const ceremony =
    payload.event.ceremony_name ||
    payload.event.ceremony_address ||
    payload.event.ceremony_maps_url
      ? {
          name: payload.event.ceremony_name ?? "Ceremonia",
          address: payload.event.ceremony_address ?? "",
          mapsUrl: payload.event.ceremony_maps_url ?? "",
          startsAt: payload.event.ceremony_starts_at ?? undefined,
        }
      : undefined;

  const reception =
    payload.event.reception_name ||
    payload.event.reception_address ||
    payload.event.reception_maps_url
      ? {
          name: payload.event.reception_name ?? "Festejo",
          address: payload.event.reception_address ?? "",
          mapsUrl: payload.event.reception_maps_url ?? "",
          startsAt: payload.event.reception_starts_at ?? undefined,
        }
      : undefined;

  const parsedConfig = weddingConfigSchema.safeParse(payload.event.template_config);
  const config = parsedConfig.success
    ? parsedConfig.data
    : createDefaultWeddingConfig(
        payload.event.host_names,
        payload.event.ceremony_address ?? "México",
        isInvitationEventType(payload.event.event_type) ? payload.event.event_type : "other",
      );

  return {
    event: {
      id: payload.event.id,
      title: payload.event.title,
      eventDate: payload.event.event_date,
      timezone: payload.event.timezone,
      rsvpDeadline: payload.event.rsvp_deadline,
      eventType: isInvitationEventType(payload.event.event_type)
        ? payload.event.event_type
        : undefined,
      ceremony,
      reception,
    },
    guest: {
      id: payload.guest.id,
      fullName: payload.guest.full_name,
      passesGranted: payload.guest.passes_granted,
      passesConfirmed: payload.guest.passes_confirmed,
      rsvpStatus: payload.guest.rsvp_status,
    },
    config,
  };
}
