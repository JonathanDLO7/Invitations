import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  parseInvitationPayload,
  type InvitationPayload,
} from "@/lib/guests/invitation";
import { isValidGuestToken } from "@/lib/guests/tokens";

export const getPublicInvitation = cache(
  async (token: string): Promise<InvitationPayload | null> => {
    if (!isValidGuestToken(token)) {
      return null;
    }

    const supabase = await createClient();
    const { data, error } = await supabase.rpc("get_invitation_by_token", {
      p_token: token,
    });

    if (error || !data) {
      return null;
    }

    return parseInvitationPayload(data);
  },
);
