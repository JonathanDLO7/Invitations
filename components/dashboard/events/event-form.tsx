"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isoToZonedInput, timezones } from "@/lib/events/dates";
import { initialActionState, type ActionState } from "@/lib/validation/common";
import { FormField } from "../form-field";

export type EventFormInitial = {
  id?: string;
  client_id?: string;
  title?: string;
  host_names?: string;
  event_type?: string;
  status?: string;
  event_date?: string;
  timezone?: string;
  rsvp_deadline?: string;
  template_key?: string;
  ceremony_name?: string | null;
  ceremony_address?: string | null;
  ceremony_maps_url?: string | null;
  ceremony_starts_at?: string | null;
  reception_name?: string | null;
  reception_address?: string | null;
  reception_maps_url?: string | null;
  reception_starts_at?: string | null;
};

type EventFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  clients: { id: string; name: string }[];
  templates: { key: string; name: string }[];
  initial?: EventFormInitial;
  submitLabel: string;
  cancelHref: string;
};

const eventTypeOptions = [
  { value: "wedding", label: "Boda" },
  { value: "quince", label: "XV años" },
  { value: "birthday", label: "Cumpleaños" },
  { value: "corporate", label: "Corporativo" },
  { value: "other", label: "Otro" },
];

const statusOptions = [
  { value: "draft", label: "Borrador" },
  { value: "active", label: "Activo" },
  { value: "closed", label: "Cerrado" },
];

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-2xl border border-admin-border/80 bg-admin-bg/60 p-4 sm:p-6">
      <div>
        <h2 className="font-semibold tracking-tight text-2xl text-admin-ink">{title}</h2>
        <p className="mt-1 text-xs text-admin-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

export function EventForm({
  action,
  clients,
  templates,
  initial,
  submitLabel,
  cancelHref,
}: EventFormProps) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const timezone = initial?.timezone ?? "America/Ciudad_Juarez";
  const errors = state.fieldErrors ?? {};
  const [templateKey, setTemplateKey] = useState(
    () =>
      templates.find((template) => template.key === initial?.template_key)?.key ??
      templates[0]?.key ??
      "",
  );

  return (
    <form action={formAction} className="space-y-6">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      {state.message && !state.ok ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <FormSection
        title="Datos del evento"
        description="Cliente, nombres de los festejados y estado de la invitación."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            htmlFor="client_id"
            label="Cliente"
            required
            error={errors.client_id}
            className="sm:col-span-2"
          >
            <Select name="client_id" defaultValue={initial?.client_id ?? clients[0]?.id}>
              <SelectTrigger id="client_id" className="h-10 w-full">
                <SelectValue placeholder="Selecciona un cliente" />
              </SelectTrigger>
              <SelectContent>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            htmlFor="title"
            label="Título"
            required
            error={errors.title}
            hint="Ej. Boda de Jonathan y Xitlalic"
          >
            <Input
              id="title"
              name="title"
              defaultValue={initial?.title ?? ""}
              maxLength={160}
              required
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="host_names"
            label="Festejados"
            required
            error={errors.host_names}
            hint="Ej. Jonathan y Xitlalic"
          >
            <Input
              id="host_names"
              name="host_names"
              defaultValue={initial?.host_names ?? ""}
              maxLength={160}
              required
              className="h-10"
            />
          </FormField>

          <FormField htmlFor="event_type" label="Tipo de evento" error={errors.event_type}>
            <Select name="event_type" defaultValue={initial?.event_type ?? "wedding"}>
              <SelectTrigger id="event_type" className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {eventTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField htmlFor="status" label="Estado" error={errors.status}>
            <Select name="status" defaultValue={initial?.status ?? "draft"}>
              <SelectTrigger id="status" className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            htmlFor="template_key"
            label="Plantilla"
            required
            error={errors.template_key}
            className="sm:col-span-2"
          >
            <input type="hidden" name="template_key" value={templateKey} />
            <Select value={templateKey} onValueChange={setTemplateKey}>
              <SelectTrigger id="template_key" className="h-11 w-full sm:h-10">
                <SelectValue placeholder="Selecciona una plantilla" />
              </SelectTrigger>
              <SelectContent>
                {templates.map((template) => (
                  <SelectItem key={template.key} value={template.key}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </FormSection>

      <FormSection
        title="Fechas"
        description="Las horas se interpretan en la zona horaria seleccionada."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            htmlFor="event_date"
            label="Fecha y hora del evento"
            required
            error={errors.event_date}
          >
            <Input
              id="event_date"
              name="event_date"
              type="datetime-local"
              defaultValue={isoToZonedInput(initial?.event_date, timezone)}
              required
              className="h-10"
            />
          </FormField>

          <FormField htmlFor="rsvp_deadline" label="Fecha límite RSVP" required error={errors.rsvp_deadline}>
            <Input
              id="rsvp_deadline"
              name="rsvp_deadline"
              type="datetime-local"
              defaultValue={isoToZonedInput(initial?.rsvp_deadline, timezone)}
              required
              className="h-10"
            />
          </FormField>

          <FormField htmlFor="timezone" label="Zona horaria" required error={errors.timezone}>
            <Select name="timezone" defaultValue={timezone}>
              <SelectTrigger id="timezone" className="h-10 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {timezones.map((zone) => (
                  <SelectItem key={zone.value} value={zone.value}>
                    {zone.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </FormSection>

      <FormSection
        title="Ceremonia"
        description="Opcional. Si se omite, no se mostrará esta ubicación en la invitación."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField htmlFor="ceremony_name" label="Lugar" error={errors.ceremony_name}>
            <Input
              id="ceremony_name"
              name="ceremony_name"
              defaultValue={initial?.ceremony_name ?? ""}
              placeholder="Ej. Salón Emporium"
              className="h-10"
            />
          </FormField>

          <FormField htmlFor="ceremony_starts_at" label="Hora de inicio" error={errors.ceremony_starts_at}>
            <Input
              id="ceremony_starts_at"
              name="ceremony_starts_at"
              type="datetime-local"
              defaultValue={isoToZonedInput(initial?.ceremony_starts_at, timezone)}
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="ceremony_address"
            label="Dirección"
            error={errors.ceremony_address}
            className="sm:col-span-2"
          >
            <Input
              id="ceremony_address"
              name="ceremony_address"
              defaultValue={initial?.ceremony_address ?? ""}
              placeholder="Calle, ciudad, estado"
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="ceremony_maps_url"
            label="Enlace de Google Maps"
            error={errors.ceremony_maps_url}
            hint="Google Maps → Compartir → Copiar enlace. Debe iniciar con https://"
            className="sm:col-span-2"
          >
            <Input
              id="ceremony_maps_url"
              name="ceremony_maps_url"
              type="url"
              defaultValue={initial?.ceremony_maps_url ?? ""}
              placeholder="https://maps.google.com/..."
              className="h-10"
            />
          </FormField>
        </div>
      </FormSection>

      <FormSection
        title="Festejo"
        description="Opcional. Recepción, cena o fiesta después de la ceremonia."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField htmlFor="reception_name" label="Lugar" error={errors.reception_name}>
            <Input
              id="reception_name"
              name="reception_name"
              defaultValue={initial?.reception_name ?? ""}
              placeholder="Ej. Salón Emporium"
              className="h-10"
            />
          </FormField>

          <FormField htmlFor="reception_starts_at" label="Hora de inicio" error={errors.reception_starts_at}>
            <Input
              id="reception_starts_at"
              name="reception_starts_at"
              type="datetime-local"
              defaultValue={isoToZonedInput(initial?.reception_starts_at, timezone)}
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="reception_address"
            label="Dirección"
            error={errors.reception_address}
            className="sm:col-span-2"
          >
            <Input
              id="reception_address"
              name="reception_address"
              defaultValue={initial?.reception_address ?? ""}
              placeholder="Calle, ciudad, estado"
              className="h-10"
            />
          </FormField>

          <FormField
            htmlFor="reception_maps_url"
            label="Enlace de Google Maps"
            error={errors.reception_maps_url}
            hint="Google Maps → Compartir → Copiar enlace. Debe iniciar con https://"
            className="sm:col-span-2"
          >
            <Input
              id="reception_maps_url"
              name="reception_maps_url"
              type="url"
              defaultValue={initial?.reception_maps_url ?? ""}
              placeholder="https://maps.google.com/..."
              className="h-10"
            />
          </FormField>
        </div>
      </FormSection>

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
