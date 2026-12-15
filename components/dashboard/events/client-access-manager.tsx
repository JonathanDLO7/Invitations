"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { UserMinus } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import {
  assignClientAccessAction,
  removeClientAccessAction,
} from "@/lib/events/access-actions";

type Member = {
  userId: string;
  fullName: string;
  role: string;
};

function RemoveMemberButton({ eventId, userId }: { eventId: string; userId: string }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    async (previous, formData) => {
      const result = await removeClientAccessAction(previous, formData);
      if (result.ok) router.refresh();
      return result;
    },
    initialActionState,
  );

  return (
    <div>
      <form action={formAction}>
        <input type="hidden" name="eventId" value={eventId} />
        <input type="hidden" name="userId" value={userId} />
        <Button type="submit" variant="ghost" size="sm" disabled={pending}>
          <UserMinus className="h-3.5 w-3.5" />
          Quitar
        </Button>
      </form>
      {state.message && !state.ok ? (
        <p className="text-xs text-destructive">{state.message}</p>
      ) : null}
    </div>
  );
}

export function ClientAccessManager({
  eventId,
  members,
}: {
  eventId: string;
  members: Member[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    async (previous, formData) => {
      const result = await assignClientAccessAction(previous, formData);
      if (result.ok) router.refresh();
      return result;
    },
    initialActionState,
  );

  return (
    <div className="space-y-4">
      <form action={formAction} className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
        <input type="hidden" name="eventId" value={eventId} />
        <div className="min-w-0 flex-1 space-y-1.5">
          <label htmlFor="client-email" className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">
            Correo del usuario
          </label>
          <Input
            id="client-email"
            name="email"
            type="email"
            required
            placeholder="cliente@correo.com"
          />
        </div>
        <Button type="submit" loading={pending} className="w-full sm:w-auto">
          {pending ? "Asignando..." : "Asignar acceso"}
        </Button>
      </form>

      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {members.length === 0 ? (
        <p className="text-sm text-admin-muted">
          Sin usuarios de cliente asignados. El cliente debe existir en Supabase Auth.
        </p>
      ) : (
        <ul className="divide-y divide-admin-border">
          {members.map((member) => (
            <li key={member.userId} className="flex items-center justify-between gap-3 py-2">
              <div>
                <p className="text-sm text-admin-ink">{member.fullName}</p>
                <p className="text-[0.6rem] uppercase tracking-[0.2em] text-sage-dark">{member.role}</p>
              </div>
              <RemoveMemberButton eventId={eventId} userId={member.userId} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
