import type { InvitationEventType } from "@/lib/templates/event-copy";
import type { LiveRsvpState } from "@/lib/guests/rsvp-state";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";

export type RsvpStatus = "pending" | "confirmed" | "declined";

export type InvitationGuest = {
  id: string;
  fullName: string;
  passesGranted: number;
  passesConfirmed: number;
  rsvpStatus: RsvpStatus;
};

export type InvitationVenue = {
  name: string;
  address: string;
  mapsUrl: string;
  startsAt?: string;
};

export type InvitationEvent = {
  id: string;
  title: string;
  eventDate: string;
  timezone: string;
  rsvpDeadline: string;
  eventType?: InvitationEventType;
  ceremony?: InvitationVenue;
  reception?: InvitationVenue;
};

export type TemplateInvitationProps = {
  event: InvitationEvent;
  guest: InvitationGuest;
  config: WeddingConfig;
  token: string;
  demo?: boolean;
  preview?: boolean;
  rsvpAction?: (state: LiveRsvpState, formData: FormData) => Promise<LiveRsvpState>;
  deadlinePassed?: boolean;
};
