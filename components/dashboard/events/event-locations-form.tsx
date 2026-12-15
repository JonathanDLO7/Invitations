"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isoToZonedInput } from "@/lib/events/dates";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import { FormField } from "../form-field";

export type EventLocationsInitial = {
  ceremony_name?: string | null;
  ceremony_address?: string | null;
  ceremony_maps_url?: string | null;
  ceremony_starts_at?: string | null;
  reception_name?: string | null;
  reception_address?: string | null;
  reception_maps_url?: string | null;
  reception_starts_at?: string | null;
};

type EventLocationsFormProps = {
  eventId: string;
  timezone: string;
  initial: EventLocationsInitial;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
};

export function EventLocationsForm({
  eventId,
  timezone,
  initial,
  action,
}: EventLocationsFormProps) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const errors = state.fieldErrors ?? {};

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-xl border border-admin-border bg-white p-5 sm:p-8"
    >
      <input type="hidden" name="eventId" value={eventId} />
      <input type="hidden" name="timezone" value={timezone} />

      <div>
        <h2 className="text-xl font-semibold tracking-tight text-admin-ink">
          Ubicaciones y mapas
        </h2>
        <p className="mt-1 text-sm text-admin-muted">
          Se muestran en la sección de ubicación de la invitación. Pega el enlace de Google
          Maps para que tus invitados lleguen con un toque.
        </p>
      </div>

      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-4 rounded-xl border border-admin-border bg-admin-bg/50 p-4 sm:p-5">
          <h3 className="font-semibold text-admin-ink">Ceremonia</h3>

          <FormField htmlFor="ceremony_name" label="Lugar" error={errors.ceremony_name}>
            <Input
              id="ceremony_name"
              name="ceremony_name"
              defaultValue={initial.ceremony_name ?? ""}
              placeholder="Ej. Iglesia Emmanuel"
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="ceremony_starts_at"
            label="Hora de inicio"
            error={errors.ceremony_starts_at}
          >
            <Input
              id="ceremony_starts_at"
              name="ceremony_starts_at"
              type="datetime-local"
              defaultValue={isoToZonedInput(initial.ceremony_starts_at, timezone)}
              className="h-10"
            />
          </FormField>

          <FormField htmlFor="ceremony_address" label="Dirección" error={errors.ceremony_address}>
            <Input
              id="ceremony_address"
              name="ceremony_address"
              defaultValue={initial.ceremony_address ?? ""}
              placeholder="Calle, ciudad, estado"
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="ceremony_maps_url"
            label="Enlace de Google Maps"
            error={errors.ceremony_maps_url}
            hint="Google Maps → Compartir → Copiar enlace. Debe iniciar con https://"
          >
            <Input
              id="ceremony_maps_url"
              name="ceremony_maps_url"
              type="url"
              defaultValue={initial.ceremony_maps_url ?? ""}
              placeholder="https://maps.app.goo.gl/..."
              className="h-10"
            />
          </FormField>
        </section>

        <section className="space-y-4 rounded-xl border border-admin-border bg-admin-bg/50 p-4 sm:p-5">
          <h3 className="font-semibold text-admin-ink">Festejo</h3>

          <FormField htmlFor="reception_name" label="Lugar" error={errors.reception_name}>
            <Input
              id="reception_name"
              name="reception_name"
              defaultValue={initial.reception_name ?? ""}
              placeholder="Ej. Salón Emporium"
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="reception_starts_at"
            label="Hora de inicio"
            error={errors.reception_starts_at}
          >
            <Input
              id="reception_starts_at"
              name="reception_starts_at"
              type="datetime-local"
              defaultValue={isoToZonedInput(initial.reception_starts_at, timezone)}
              className="h-10"
            />
          </FormField>

          <FormField htmlFor="reception_address" label="Dirección" error={errors.reception_address}>
            <Input
              id="reception_address"
              name="reception_address"
              defaultValue={initial.reception_address ?? ""}
              placeholder="Calle, ciudad, estado"
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="reception_maps_url"
            label="Enlace de Google Maps"
            error={errors.reception_maps_url}
            hint="Google Maps → Compartir → Copiar enlace. Debe iniciar con https://"
          >
            <Input
              id="reception_maps_url"
              name="reception_maps_url"
              type="url"
              defaultValue={initial.reception_maps_url ?? ""}
              placeholder="https://maps.app.goo.gl/..."
              className="h-10"
            />
          </FormField>
        </section>
      </div>

      <Button type="submit" loading={pending} className="w-full sm:w-auto">
        {pending ? "Guardando..." : "Guardar ubicaciones"}
      </Button>
    </form>
  );
}
