"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { BellRing, Mail, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initialActionState } from "@/lib/validation/common";
import {
  processNotificationQueueAction,
  sendEventInvitationsAction,
  sendEventRemindersAction,
  type NotificationActionState,
} from "@/lib/notifications/actions";

function useNotificationAction(
  action: (
    state: NotificationActionState,
    formData: FormData,
  ) => Promise<NotificationActionState>,
) {
  const router = useRouter();
  return useActionState<NotificationActionState, FormData>(
    async (previous, formData) => {
      const result = await action(previous, formData);
      if (result.ok) router.refresh();
      return result;
    },
    initialActionState as NotificationActionState,
  );
}

export function BulkNotificationButtons({ eventId }: { eventId: string }) {
  const [inviteState, inviteAction, invitePending] = useNotificationAction(
    sendEventInvitationsAction,
  );
  const [reminderState, reminderAction, reminderPending] = useNotificationAction(
    sendEventRemindersAction,
  );
  const [queueState, queueAction, queuePending] = useActionState<
    NotificationActionState,
    FormData
  >(processNotificationQueueAction, initialActionState as NotificationActionState);

  const message = inviteState.message ?? reminderState.message ?? queueState.message;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <form action={inviteAction}>
          <input type="hidden" name="eventId" value={eventId} />
          <Button type="submit" variant="outline" disabled={invitePending} className="h-10 px-4">
            <Mail className="h-4 w-4" />
            {invitePending ? "Enviando..." : "Enviar invitaciones"}
          </Button>
        </form>
        <form action={reminderAction}>
          <input type="hidden" name="eventId" value={eventId} />
          <Button type="submit" variant="outline" disabled={reminderPending} className="h-10 px-4">
            <BellRing className="h-4 w-4" />
            {reminderPending ? "Enviando..." : "Enviar recordatorios"}
          </Button>
        </form>
        <form action={queueAction}>
          <Button type="submit" variant="ghost" disabled={queuePending} className="h-10 px-4">
            <RefreshCw className="h-4 w-4" />
            {queuePending ? "Procesando..." : "Procesar cola"}
          </Button>
        </form>
      </div>
      {message ? (
        <p className="text-xs text-admin-muted">{message}</p>
      ) : null}
    </div>
  );
}
