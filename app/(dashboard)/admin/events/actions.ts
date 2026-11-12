"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guard";
import { ensureUniqueSlug } from "@/lib/events/slug";
import { isTimezone, zonedInputToIso } from "@/lib/events/dates";
import { templateRegistry } from "@/lib/templates";
import { createDefaultWeddingConfig } from "@/lib/templates/wedding-classic/defaults";
import { formToObject, toFieldErrors, type ActionState } from "@/lib/validation/common";
import { eventFormSchema } from "@/lib/validation/event";
import { weddingConfigSchema } from "@/lib/templates/wedding-classic/schema";

function buildPayload(formData: FormData) {
  const raw = formToObject(formData);
  const timezone = raw.timezone ?? "";

  if (!isTimezone(timezone)) {
    return { error: "Selecciona una zona horaria válida." as const };
  }

  return {
    values: {
      ...raw,
      event_date: zonedInputToIso(raw.event_date ?? "", timezone) ?? "",
      rsvp_deadline: zonedInputToIso(raw.rsvp_deadline ?? "", timezone) ?? "",
      ceremony_starts_at: raw.ceremony_starts_at
        ? zonedInputToIso(raw.ceremony_starts_at, timezone) ?? ""
        : "",
      reception_starts_at: raw.reception_starts_at
        ? zonedInputToIso(raw.reception_starts_at, timezone) ?? ""
        : "",
    },
  };
}

export async function createEventAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, user } = await requireStaff();
  const payload = buildPayload(formData);

  if ("error" in payload) {
    return { ok: false, message: payload.error };
  }

  const parsed = eventFormSchema.safeParse(payload.values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const values = parsed.data;

  if (!(values.template_key in templateRegistry)) {
    return { ok: false, message: "La plantilla seleccionada no está disponible." };
  }

  const { data: client } = await supabase
    .from("clients")
    .select("id")
    .eq("id", values.client_id)
    .maybeSingle();

  if (!client) {
    return { ok: false, message: "El cliente seleccionado no existe." };
  }

  const slug = await ensureUniqueSlug(supabase, values.host_names);
  const templateConfig =
    values.template_key === "wedding-classic"
      ? createDefaultWeddingConfig(values.host_names, values.ceremony_address ?? "México")
      : {};

  const { data, error } = await supabase
    .from("events")
    .insert({
      client_id: values.client_id,
      slug,
      title: values.title,
      host_names: values.host_names,
      event_type: values.event_type,
      status: values.status,
      event_date: values.event_date,
      timezone: values.timezone,
      rsvp_deadline: values.rsvp_deadline,
      template_key: values.template_key,
      template_config: templateConfig,
      ceremony_name: values.ceremony_name ?? null,
      ceremony_address: values.ceremony_address ?? null,
      ceremony_maps_url: values.ceremony_maps_url ?? null,
      ceremony_starts_at: values.ceremony_starts_at ?? null,
      reception_name: values.reception_name ?? null,
      reception_address: values.reception_address ?? null,
      reception_maps_url: values.reception_maps_url ?? null,
      reception_starts_at: values.reception_starts_at ?? null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) {
    return { ok: false, message: `No se pudo crear el evento: ${error.message}` };
  }

  revalidatePath("/admin/events");
  revalidatePath("/admin");
  redirect(`/admin/events/${data.id}/template`);
}

export async function updateEventAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const idResult = z.string().uuid().safeParse(formData.get("id"));
  if (!idResult.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const payload = buildPayload(formData);
  if ("error" in payload) {
    return { ok: false, message: payload.error };
  }

  const parsed = eventFormSchema.safeParse(payload.values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const values = parsed.data;
  const { error } = await supabase
    .from("events")
    .update({
      client_id: values.client_id,
      title: values.title,
      host_names: values.host_names,
      event_type: values.event_type,
      status: values.status,
      event_date: values.event_date,
      timezone: values.timezone,
      rsvp_deadline: values.rsvp_deadline,
      template_key: values.template_key,
      ceremony_name: values.ceremony_name ?? null,
      ceremony_address: values.ceremony_address ?? null,
      ceremony_maps_url: values.ceremony_maps_url ?? null,
      ceremony_starts_at: values.ceremony_starts_at ?? null,
      reception_name: values.reception_name ?? null,
      reception_address: values.reception_address ?? null,
      reception_maps_url: values.reception_maps_url ?? null,
      reception_starts_at: values.reception_starts_at ?? null,
    })
    .eq("id", idResult.data);

  if (error) {
    return { ok: false, message: `No se pudo actualizar el evento: ${error.message}` };
  }

  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${idResult.data}`);
  revalidatePath("/admin");
  redirect(`/admin/events/${idResult.data}`);
}

export async function deleteEventAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const idResult = z.string().uuid().safeParse(formData.get("id"));
  if (!idResult.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const { error } = await supabase.from("events").delete().eq("id", idResult.data);

  if (error) {
    return { ok: false, message: `No se pudo eliminar el evento: ${error.message}` };
  }

  revalidatePath("/admin/events");
  revalidatePath("/admin");
  redirect("/admin/events");
}

export async function saveTemplateConfigAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const eventIdResult = z.string().uuid().safeParse(formData.get("eventId"));
  if (!eventIdResult.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const rawConfig = formData.get("config");
  if (typeof rawConfig !== "string") {
    return { ok: false, message: "No se recibió la configuración." };
  }

  let json: unknown;
  try {
    json = JSON.parse(rawConfig);
  } catch {
    return { ok: false, message: "La configuración no es un JSON válido." };
  }

  const parsed = weddingConfigSchema.safeParse(json);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa la configuración: hay campos inválidos o vacíos.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const { error } = await supabase
    .from("events")
    .update({ template_config: parsed.data })
    .eq("id", eventIdResult.data);

  if (error) {
    return { ok: false, message: `No se pudo guardar la plantilla: ${error.message}` };
  }

  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${eventIdResult.data}`);
  revalidatePath(`/admin/events/${eventIdResult.data}/template`);
  revalidatePath(`/admin/events/${eventIdResult.data}/preview`);

  return { ok: true, message: "Cambios guardados." };
}
