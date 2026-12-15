"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState } from "@/lib/validation/common";
import type { GuestActionState } from "@/lib/guests/guest-actions";
import { FormField } from "../form-field";
import { CopyButton } from "../copy-button";

export type GuestFormInitial = {
  id?: string;
  full_name?: string;
  email?: string | null;
  phone?: string | null;
  group_id?: string | null;
  passes_granted?: number;
  table_name?: string | null;
  notes?: string | null;
};

type GuestFormProps = {
  action: (state: GuestActionState, formData: FormData) => Promise<GuestActionState>;
  eventId: string;
  basePath: string;
  groups: { id: string; name: string }[];
  initial?: GuestFormInitial;
  submitLabel: string;
  cancelHref: string;
};

export function GuestForm({
  action,
  eventId,
  basePath,
  groups,
  initial,
  submitLabel,
  cancelHref,
}: GuestFormProps) {
  const [state, formAction, pending] = useActionState<GuestActionState, FormData>(
    action,
    initialActionState as GuestActionState,
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="basePath" value={basePath} />
      {initial?.id ? <input type="hidden" name="guestId" value={initial.id} /> : null}

      {state.message && !state.ok ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state.link ? (
        <div className="space-y-3 rounded-xl border border-admin-border bg-white p-4">
          <p className="text-sm font-medium text-admin-ink">
            Link único del invitado. Guárdalo, no se vuelve a mostrar.
          </p>
          <div className="flex flex-wrap gap-2">
            <Input readOnly value={state.link} className="h-10 min-w-0 flex-1 font-mono text-xs" />
            <CopyButton value={state.link} />
          </div>
          {state.guestId ? (
            <Button asChild variant="outline" className="h-10">
              <Link href={`${basePath}/${state.guestId}`}>
                Ver invitado
              </Link>
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          htmlFor="full_name"
          label="Nombre"
          required
          error={errors.full_name}
          className="sm:col-span-2"
        >
          <Input
            id="full_name"
            name="full_name"
            defaultValue={initial?.full_name ?? ""}
            maxLength={160}
            required
            placeholder="Familia Pérez / Ana Martínez"
            className="h-10"
          />
        </FormField>

        <FormField htmlFor="email" label="Correo" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={initial?.email ?? ""}
            placeholder="opcional@correo.com"
            className="h-10"
          />
        </FormField>

        <FormField htmlFor="phone" label="Teléfono" error={errors.phone}>
          <Input
            id="phone"
            name="phone"
            defaultValue={initial?.phone ?? ""}
            placeholder="+52 656 000 0000"
            className="h-10"
          />
        </FormField>

        <FormField htmlFor="group_id" label="Grupo" error={errors.group_id}>
          <select
            id="group_id"
            name="group_id"
            defaultValue={initial?.group_id ?? ""}
            className="h-11 w-full rounded-xl border border-input bg-white px-3.5 text-base text-foreground outline-none transition focus-visible:border-primary/55 focus-visible:ring-4 focus-visible:ring-primary/10 sm:h-10 sm:text-sm"
          >
            <option value="">Sin grupo</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          htmlFor="passes_granted"
          label="Pases otorgados"
          required
          error={errors.passes_granted}
          hint="Máximo que puede usar este invitado."
        >
          <Input
            id="passes_granted"
            name="passes_granted"
            type="number"
            min={0}
            max={50}
            defaultValue={initial?.passes_granted ?? 1}
            required
            className="h-10"
          />
        </FormField>

        <FormField htmlFor="table_name" label="Mesa" error={errors.table_name}>
          <Input
            id="table_name"
            name="table_name"
            defaultValue={initial?.table_name ?? ""}
            placeholder="Mesa 4"
            className="h-10"
          />
        </FormField>

        <FormField
          htmlFor="notes"
          label="Notas"
          error={errors.notes}
          className="sm:col-span-2"
        >
          <Textarea
            id="notes"
            name="notes"
            defaultValue={initial?.notes ?? ""}
            rows={3}
            placeholder="Alergias, preferencias, observaciones..."
          />
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap">
        <Button asChild variant="outline" className="w-full sm:w-auto">
          <Link href={cancelHref}>Cancelar</Link>
        </Button>
        <Button type="submit" loading={pending} className="w-full sm:w-auto">
          {pending ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
