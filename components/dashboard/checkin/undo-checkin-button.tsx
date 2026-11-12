"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initialActionState } from "@/lib/validation/common";
import {
  undoCheckinAction,
  type CheckinActionState,
} from "@/lib/checkin/actions";

export function UndoCheckinButton({
  eventId,
  checkinId,
}: {
  eventId: string;
  checkinId: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<CheckinActionState, FormData>(
    async (previous, formData) => {
      const result = await undoCheckinAction(previous, formData);
      if (result.ok) router.refresh();
      return result;
    },
    initialActionState as CheckinActionState,
  );

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm("¿Deshacer este check-in? Los pases se restarán del total.")) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="checkinId" value={checkinId} />
      <Button type="submit" variant="ghost" size="sm" disabled={pending}>
        <Undo2 className="h-3.5 w-3.5" />
        {pending ? "Deshaciendo..." : "Deshacer"}
      </Button>
      {state.message && !state.ok ? (
        <p className="text-xs text-destructive">{state.message}</p>
      ) : null}
    </form>
  );
}
