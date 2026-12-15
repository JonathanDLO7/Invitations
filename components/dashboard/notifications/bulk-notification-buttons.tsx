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
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        <form action={inviteAction}>
          <input type="hidden" name="eventId" value={eventId} />
          <Button type="submit" variant="outline" loading={invitePending} className="w-full sm:w-auto">
            <Mail className="h-4 w-4" />
            {invitePending ? "Enviando..." : "Enviar invitaciones"}
          </Button>
        </form>
        <form action={reminderAction}>
          <input type="hidden" name="eventId" value={eventId} />
          <Button type="submit" variant="outline" loading={reminderPending} className="w-full sm:w-auto">
            <BellRing className="h-4 w-4" />
            {reminderPending ? "Enviando..." : "Enviar recordatorios"}
          </Button>
        </form>
        <form action={queueAction}>
          <Button type="submit" variant="ghost" loading={queuePending} className="w-full sm:w-auto">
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
