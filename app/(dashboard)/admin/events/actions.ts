"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guard";
import { ensureUniqueSlug } from "@/lib/events/slug";
import { isTimezone, zonedInputToIso } from "@/lib/events/dates";
import { createDefaultWeddingConfig } from "@/lib/templates/wedding-classic/defaults";
import { getTemplateLabel, isTemplateKey } from "@/lib/templates/catalog";
import { isYouTubeUrl } from "@/lib/templates/music";
import { formToObject, toFieldErrors, type ActionState } from "@/lib/validation/common";
import { eventFormSchema, eventLocationsSchema } from "@/lib/validation/event";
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

  if (!isTemplateKey(values.template_key)) {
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
  const templateConfig = createDefaultWeddingConfig(
    values.host_names,
    values.ceremony_address ?? "México",
    values.event_type,
  );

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

  if (!isTemplateKey(values.template_key)) {
    return {
      ok: false,
      message: "La plantilla seleccionada no está disponible.",
      fieldErrors: { template_key: ["Selecciona una plantilla válida."] },
    };
  }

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

export async function changeEventTemplateAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const eventIdResult = z.string().uuid().safeParse(formData.get("eventId"));
  const templateKey = String(formData.get("templateKey") ?? "");

  if (!eventIdResult.success) {
    return { ok: false, message: "Evento inválido." };
  }

  if (!isTemplateKey(templateKey)) {
    return { ok: false, message: "La plantilla seleccionada no está disponible." };
  }

  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id, template_key")
    .eq("id", eventIdResult.data)
    .maybeSingle();

  if (eventError || !event) {
    return { ok: false, message: "El evento no existe o no tienes acceso." };
  }

  if (event.template_key === templateKey) {
    return { ok: true, message: `La plantilla ${getTemplateLabel(templateKey)} ya está aplicada.` };
  }

  const { error } = await supabase
    .from("events")
    .update({ template_key: templateKey })
    .eq("id", eventIdResult.data);

  if (error) {
    return { ok: false, message: `No se pudo cambiar la plantilla: ${error.message}` };
  }

  revalidatePath("/admin/templates");
  revalidatePath("/admin/events");
  revalidatePath("/admin");
  revalidatePath(`/admin/events/${eventIdResult.data}`);
  revalidatePath(`/admin/events/${eventIdResult.data}/template`);
  revalidatePath(`/admin/events/${eventIdResult.data}/preview`);
  revalidatePath(`/admin/events/${eventIdResult.data}/edit`);
  revalidatePath("/cliente");

  return {
    ok: true,
    message: `Plantilla ${getTemplateLabel(templateKey)} aplicada. Tu contenido y paleta se conservaron.`,
  };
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

  if (parsed.data.music.enabled && isYouTubeUrl(parsed.data.music.url)) {
    return {
      ok: false,
      message:
        "YouTube no se puede usar como música de fondo. Sube un MP3/M4A o pega un enlace directo de audio.",
      fieldErrors: {
        "music.url": ["Usa un enlace directo de audio, no un link de YouTube."],
      },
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

export async function saveEventLocationsAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireStaff();

  const eventIdResult = z.string().uuid().safeParse(formData.get("eventId"));
  if (!eventIdResult.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const raw = formToObject(formData);
  const timezone = raw.timezone ?? "";

  if (!isTimezone(timezone)) {
    return { ok: false, message: "Selecciona una zona horaria válida." };
  }

  const values = {
    ...raw,
    ceremony_starts_at: raw.ceremony_starts_at
      ? zonedInputToIso(raw.ceremony_starts_at, timezone) ?? ""
      : "",
    reception_starts_at: raw.reception_starts_at
      ? zonedInputToIso(raw.reception_starts_at, timezone) ?? ""
      : "",
  };

  const parsed = eventLocationsSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const data = parsed.data;
  const { error } = await supabase
    .from("events")
    .update({
      ceremony_name: data.ceremony_name ?? null,
      ceremony_address: data.ceremony_address ?? null,
      ceremony_maps_url: data.ceremony_maps_url ?? null,
      ceremony_starts_at: data.ceremony_starts_at ?? null,
      reception_name: data.reception_name ?? null,
      reception_address: data.reception_address ?? null,
      reception_maps_url: data.reception_maps_url ?? null,
      reception_starts_at: data.reception_starts_at ?? null,
    })
    .eq("id", eventIdResult.data);

  if (error) {
    return { ok: false, message: `No se pudieron guardar las ubicaciones: ${error.message}` };
  }

  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${eventIdResult.data}`);
  revalidatePath(`/admin/events/${eventIdResult.data}/template`);
  revalidatePath(`/admin/events/${eventIdResult.data}/preview`);

  return { ok: true, message: "Ubicaciones guardadas." };
}