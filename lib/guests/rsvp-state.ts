import type { InvitationGuest } from "@/lib/templates/types";

export type LiveRsvpState = {
  ok: boolean;
  message?: string;
  guest?: InvitationGuest;
};
