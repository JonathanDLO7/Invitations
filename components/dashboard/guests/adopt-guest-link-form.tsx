"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialActionState } from "@/lib/validation/common";
import {
  adoptGuestLinkAction,
  type GuestActionState,
} from "@/lib/guests/guest-actions";

export function AdoptGuestLinkForm({
  eventId,
  guestId,
}: {
  eventId: string;
  guestId: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<GuestActionState, FormData>(
    async (previous, formData) => {
      const result = await adoptGuestLinkAction(previous, formData);
      if (result.ok) router.refresh();
      return result;
    },
    initialActionState as GuestActionState,
  );

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="guestId" value={guestId} />
      <p className="text-xs text-admin-muted">
        ¿Ya tienes el link actual? Pégalo para habilitar notificaciones sin invalidarlo.
      </p>
      <div className="flex flex-wrap gap-2">
        <Input
          name="link"
          placeholder="https://.../i/..."
          className="h-10 min-w-0 flex-1 font-mono text-xs"
        />
        <Button type="submit" variant="outline" disabled={pending} className="h-10 px-4">
          <Link2 className="h-3.5 w-3.5" />
          {pending ? "Habilitando..." : "Habilitar notificaciones"}
        </Button>
      </div>
      {state.message ? (
        <p className={state.ok ? "text-xs text-sage-dark" : "text-xs text-destructive"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
