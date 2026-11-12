"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import { createGroupAction } from "@/lib/guests/guest-actions";

export function GroupCreateForm({ eventId, basePath }: { eventId: string; basePath: string }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createGroupAction,
    initialActionState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="basePath" value={basePath} />
      {state.message && !state.ok ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-[1fr_1.5fr]">
        <div className="space-y-1.5">
          <label htmlFor="group-name" className="text-xs text-admin-muted">
            Nombre del grupo
          </label>
          <Input
            id="group-name"
            name="name"
            required
            maxLength={80}
            placeholder="Familia Pérez"
            className="h-10"
          />
          {state.fieldErrors?.name?.[0] ? (
            <p className="text-xs text-destructive">{state.fieldErrors.name[0]}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="group-notes" className="text-xs text-admin-muted">
            Notas
          </label>
          <Textarea id="group-notes" name="notes" rows={1} placeholder="Opcional" />
        </div>
      </div>
      <Button type="submit" disabled={pending} className="h-10 px-5">
        {pending ? "Creando..." : "Crear grupo"}
      </Button>
    </form>
  );
}
