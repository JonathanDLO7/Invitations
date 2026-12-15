"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialActionState } from "@/lib/validation/common";
import type { GuestActionState } from "@/lib/guests/guest-actions";
import { regenerateGuestTokenAction } from "@/lib/guests/guest-actions";
import { CopyButton } from "../copy-button";

export function GuestLinkActions({
  eventId,
  guestId,
  tokenHint,
}: {
  eventId: string;
  guestId: string;
  tokenHint: string;
}) {
  const [state, formAction, pending] = useActionState<GuestActionState, FormData>(
    regenerateGuestTokenAction,
    initialActionState,
  );

  return (
    <div className="space-y-3">
      <p className="text-sm text-admin-muted">
        Link actual: <span className="font-mono text-admin-ink">…{tokenHint}</span>
      </p>
      <p className="text-xs leading-relaxed text-admin-muted">
        Por seguridad solo guardamos el hash. Si necesitas el link completo, genera uno nuevo:
        el anterior dejará de funcionar.
      </p>

      {state.message && !state.ok ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state.link ? (
        <div className="space-y-2 rounded-xl border border-admin-border bg-white p-3">
          <p className="text-xs font-medium text-admin-ink">Nuevo link (guárdalo ahora):</p>
          <div className="flex flex-wrap gap-2">
            <Input readOnly value={state.link} className="h-10 min-w-0 flex-1 font-mono text-xs" />
            <CopyButton value={state.link} />
          </div>
        </div>
      ) : null}

      <form action={formAction}>
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="guestId" value={guestId} />
        <Button type="submit" variant="outline" loading={pending} className="w-full sm:w-auto">
          {pending ? "Generando..." : "Regenerar enlace"}
        </Button>
      </form>
    </div>
  );
}
