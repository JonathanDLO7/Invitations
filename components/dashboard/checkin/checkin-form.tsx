"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialActionState } from "@/lib/validation/common";
import {
  checkInGuestAction,
  type CheckinActionState,
} from "@/lib/checkin/actions";

export function CheckinForm({
  eventId,
  guestId,
  method,
  maxPasses,
  defaultPasses,
}: {
  eventId: string;
  guestId: string;
  method: "qr" | "manual";
  maxPasses: number;
  defaultPasses: number;
}) {
  const router = useRouter();
  const [passes, setPasses] = useState(defaultPasses);
  const [state, formAction, pending] = useActionState<CheckinActionState, FormData>(
    async (previous, formData) => {
      const result = await checkInGuestAction(previous, formData);
      if (result.ok) router.refresh();
      return result;
    },
    initialActionState as CheckinActionState,
  );

  const value = Math.min(Math.max(passes, 1), Math.max(maxPasses, 1));

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="guestId" value={guestId} />
      <input type="hidden" name="method" value={method} />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="space-y-1.5">
          <label htmlFor="checkin-passes" className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">
            Pases a registrar
          </label>
          <Input
            id="checkin-passes"
            type="number"
            min={1}
            max={maxPasses}
            value={value}
            onChange={(event) => setPasses(Number(event.target.value))}
            name="passes"
            className="w-full sm:w-28"
          />
        </div>
        <Button type="submit" loading={pending} className="w-full sm:w-auto">
          {pending ? "Registrando..." : "Registrar check-in"}
        </Button>
      </div>

      <p className="text-xs text-admin-muted">
        Quedan {maxPasses} {maxPasses === 1 ? "pase" : "pases"} por registrar.
      </p>

      {state.message ? (
        <p className={state.ok ? "text-xs text-sage-dark" : "text-xs text-destructive"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
