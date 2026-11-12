"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initialActionState } from "@/lib/validation/common";
import {
  sendGuestInvitationEmailAction,
  type NotificationActionState,
} from "@/lib/notifications/actions";

export function SendGuestEmailButton({
  eventId,
  guestId,
}: {
  eventId: string;
  guestId: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<NotificationActionState, FormData>(
    async (previous, formData) => {
      const result = await sendGuestInvitationEmailAction(previous, formData);
      if (result.ok) router.refresh();
      return result;
    },
    initialActionState as NotificationActionState,
  );

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="guestId" value={guestId} />
        <Button type="submit" disabled={pending} className="h-10 px-4">
          <Mail className="h-4 w-4" />
          {pending ? "Enviando..." : "Enviar invitación por email"}
        </Button>
      </form>
      {state.message ? (
        <p
          className={
            state.ok ? "text-xs text-sage-dark" : "text-xs text-destructive"
          }
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
