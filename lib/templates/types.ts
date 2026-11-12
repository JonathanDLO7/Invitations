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
  startsAt: string;
};

export type InvitationEvent = {
  id: string;
  title: string;
  eventDate: string;
  timezone: string;
  rsvpDeadline: string;
  ceremony?: InvitationVenue;
  reception?: InvitationVenue;
};
