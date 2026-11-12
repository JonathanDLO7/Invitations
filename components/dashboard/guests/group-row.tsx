"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import {
  deleteGroupAction,
  updateGroupAction,
} from "@/lib/guests/guest-actions";
import { ConfirmDeleteDialog } from "../confirm-delete-dialog";

export function GroupRow({
  eventId,
  basePath,
  group,
  guestCount,
}: {
  eventId: string;
  basePath: string;
  group: { id: string; name: string; notes: string | null };
  guestCount: number;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    updateGroupAction,
    initialActionState,
  );

  return (
    <div className="rounded-xl border border-admin-border bg-white/70 p-5">
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="basePath" value={basePath} />
        <input type="hidden" name="groupId" value={group.id} />
        {state.message && !state.ok ? (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-[1fr_1.6fr]">
          <Input
            name="name"
            defaultValue={group.name}
            maxLength={80}
            required
            aria-label="Nombre del grupo"
            className="h-10"
          />
          <Textarea
            name="notes"
            defaultValue={group.notes ?? ""}
            rows={1}
            placeholder="Notas"
            aria-label="Notas del grupo"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-admin-muted">
            {guestCount} {guestCount === 1 ? "invitado" : "invitados"}
          </p>
          <div className="flex gap-2">
            <Button type="submit" variant="outline" size="sm" disabled={pending}>
              {pending ? "Guardando..." : "Guardar"}
            </Button>
            <ConfirmDeleteDialog
              id={group.id}
              title={`Eliminar ${group.name}`}
              description="Los invitados del grupo quedarán sin grupo. No se eliminan invitados."
              action={deleteGroupAction}
              hiddenFields={{ eventId, basePath, groupId: group.id }}
              triggerLabel="Eliminar"
            />
          </div>
        </div>
      </form>
    </div>
  );
}
