"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import { FormField } from "../form-field";

type ClientFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: {
    id?: string;
    name?: string;
    email?: string | null;
    phone?: string | null;
    company?: string | null;
    notes?: string | null;
  };
  submitLabel: string;
  cancelHref: string;
};

export function ClientForm({ action, initial, submitLabel, cancelHref }: ClientFormProps) {
  const [state, formAction, pending] = useActionState(action, initialActionState);

  return (
    <form action={formAction} className="space-y-6">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      {state.message && !state.ok ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          htmlFor="name"
          label="Nombre"
          required
          error={state.fieldErrors?.name}
          hint="Nombre del cliente, pareja o empresa."
          className="sm:col-span-2"
        >
          <Input
            id="name"
            name="name"
            defaultValue={initial?.name ?? ""}
            maxLength={120}
            required
            placeholder="Jonathan y Xitlalic"
          />
        </FormField>

        <FormField htmlFor="email" label="Correo" error={state.fieldErrors?.email}>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={initial?.email ?? ""}
            placeholder="contacto@correo.com"
          />
        </FormField>

        <FormField htmlFor="phone" label="Teléfono" error={state.fieldErrors?.phone}>
          <Input
            id="phone"
            name="phone"
            defaultValue={initial?.phone ?? ""}
            placeholder="+52 656 000 0000"
          />
        </FormField>

        <FormField htmlFor="company" label="Empresa / referencia" error={state.fieldErrors?.company}>
          <Input
            id="company"
            name="company"
            defaultValue={initial?.company ?? ""}
            placeholder="Opcional"
          />
        </FormField>

        <FormField htmlFor="notes" label="Notas" error={state.fieldErrors?.notes} className="sm:col-span-2">
          <Textarea
            id="notes"
            name="notes"
            defaultValue={initial?.notes ?? ""}
            rows={4}
            placeholder="Preferencias, contacto alterno, observaciones..."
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
