"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireEventAccess } from "@/lib/auth/guard";
import {
  buildInvitationUrl,
  generateGuestToken,
  hashGuestToken,
  isValidGuestToken,
} from "@/lib/guests/tokens";
import { encryptGuestToken } from "@/lib/guests/token-crypto";
import { formToObject, toFieldErrors, type ActionState } from "@/lib/validation/common";
import { groupFormSchema, guestFormSchema } from "@/lib/validation/guest";

export type GuestActionState = ActionState & {
  link?: string;
  guestId?: string;
  tokenHint?: string;
};

function revalidateEvent(eventId: string) {
  revalidatePath(`/admin/events/${eventId}`);
  revalidatePath(`/admin/events/${eventId}/guests`);
  revalidatePath(`/cliente/${eventId}/guests`);
  revalidatePath("/admin");
  revalidatePath("/cliente");
}

function resolveBasePath(formData: FormData, eventId: string) {
  const raw = String(formData.get("basePath") ?? "");
  const allowed = [`/admin/events/${eventId}/guests`, `/cliente/${eventId}/guests`];
  return allowed.includes(raw) ? raw : allowed[0];
}

function parseIds(formData: FormData) {
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const guestId = z.string().uuid().safeParse(formData.get("guestId"));
  return { eventId, guestId };
}

export async function createGuestAction(
  _state: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const eventIdResult = z.string().uuid().safeParse(formData.get("eventId"));
  if (!eventIdResult.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const eventId = eventIdResult.data;
  const { supabase } = await requireEventAccess(eventId);

  const parsed = guestFormSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const values = parsed.data;

  if (values.group_id) {
    const { data: group } = await supabase
      .from("guest_groups")
      .select("id")
      .eq("id", values.group_id)
      .eq("event_id", eventId)
      .maybeSingle();
    if (!group) {
      return { ok: false, message: "El grupo seleccionado no pertenece al evento." };
    }
  }

  const token = generateGuestToken();

  const { data, error } = await supabase
    .from("guests")
    .insert({
      event_id: eventId,
      group_id: values.group_id ?? null,
      full_name: values.full_name,
      email: values.email ?? null,
      phone: values.phone ?? null,
      token_hash: token.tokenHash,
      token_hint: token.tokenHint,
      token_encrypted: encryptGuestToken(token.token),
      passes_granted: values.passes_granted,
      table_name: values.table_name ?? null,
      notes: values.notes ?? null,
    })
    .select("id")
    .single();

  if (error) {
    return { ok: false, message: `No se pudo crear el invitado: ${error.message}` };
  }

  revalidateEvent(eventId);

  return {
    ok: true,
    message: "Invitado creado. Guarda el link, solo se muestra una vez.",
    guestId: data.id,
    tokenHint: token.tokenHint,
    link: buildInvitationUrl(token.token),
  };
}

export async function updateGuestAction(
  _state: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const { eventId, guestId } = parseIds(formData);
  if (!eventId.success || !guestId.success) {
    return { ok: false, message: "Invitado inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);

  const parsed = guestFormSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const values = parsed.data;

  const { data: current } = await supabase
    .from("guests")
    .select("passes_confirmed")
    .eq("id", guestId.data)
    .eq("event_id", eventId.data)
    .maybeSingle();

  if (!current) {
    return { ok: false, message: "El invitado no existe." };
  }

  if (values.passes_granted < current.passes_confirmed) {
    return {
      ok: false,
      message: `No puedes otorgar menos de ${current.passes_confirmed} pases ya confirmados.`,
    };
  }

  if (values.group_id) {
    const { data: group } = await supabase
      .from("guest_groups")
      .select("id")
      .eq("id", values.group_id)
      .eq("event_id", eventId.data)
      .maybeSingle();
    if (!group) {
      return { ok: false, message: "El grupo seleccionado no pertenece al evento." };
    }
  }

  const { error } = await supabase
    .from("guests")
    .update({
      group_id: values.group_id ?? null,
      full_name: values.full_name,
      email: values.email ?? null,
      phone: values.phone ?? null,
      passes_granted: values.passes_granted,
      table_name: values.table_name ?? null,
      notes: values.notes ?? null,
    })
    .eq("id", guestId.data)
    .eq("event_id", eventId.data);

  if (error) {
    return { ok: false, message: `No se pudo actualizar el invitado: ${error.message}` };
  }

  revalidateEvent(eventId.data);
  revalidatePath(`/admin/events/${eventId.data}/guests/${guestId.data}`);
  redirect(`${resolveBasePath(formData, eventId.data)}/${guestId.data}`);
}

export async function deleteGuestAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { eventId, guestId } = parseIds(formData);
  if (!eventId.success || !guestId.success) {
    return { ok: false, message: "Invitado inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);

  const { error } = await supabase
    .from("guests")
    .delete()
    .eq("id", guestId.data)
    .eq("event_id", eventId.data);

  if (error) {
    return { ok: false, message: `No se pudo eliminar el invitado: ${error.message}` };
  }

  revalidateEvent(eventId.data);
  redirect(resolveBasePath(formData, eventId.data));
}

export async function regenerateGuestTokenAction(
  _state: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const { eventId, guestId } = parseIds(formData);
  if (!eventId.success || !guestId.success) {
    return { ok: false, message: "Invitado inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);

  const token = generateGuestToken();
  const { data, error } = await supabase
    .from("guests")
    .update({
      token_hash: token.tokenHash,
      token_hint: token.tokenHint,
      token_encrypted: encryptGuestToken(token.token),
    })
    .eq("id", guestId.data)
    .eq("event_id", eventId.data)
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, message: `No se pudo regenerar el link: ${error?.message ?? ""}` };
  }

  revalidateEvent(eventId.data);
  revalidatePath(`/admin/events/${eventId.data}/guests/${guestId.data}`);

  return {
    ok: true,
    message: "Link regenerado. El anterior ya no funciona.",
    guestId: data.id,
    tokenHint: token.tokenHint,
    link: buildInvitationUrl(token.token),
  };
}

export async function adoptGuestLinkAction(
  _state: GuestActionState,
  formData: FormData,
): Promise<GuestActionState> {
  const { eventId, guestId } = parseIds(formData);
  if (!eventId.success || !guestId.success) {
    return { ok: false, message: "Invitado inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);
  const raw = String(formData.get("link") ?? "").trim();

  if (!raw) {
    return { ok: false, message: "Pega el link actual del invitado." };
  }

  const marker = "/i/";
  const index = raw.indexOf(marker);
  let token = index >= 0 ? raw.slice(index + marker.length) : raw;
  token = token.split(/[?#]/)[0].replace(/\/+$/, "");

  if (!isValidGuestToken(token)) {
    return { ok: false, message: "El link no tiene un token válido." };
  }

  const { data: guest } = await supabase
    .from("guests")
    .select("token_hash")
    .eq("id", guestId.data)
    .eq("event_id", eventId.data)
    .maybeSingle();

  if (!guest) {
    return { ok: false, message: "El invitado no existe." };
  }

  if (guest.token_hash !== hashGuestToken(token)) {
    return { ok: false, message: "Ese link no corresponde a este invitado." };
  }

  const { error } = await supabase
    .from("guests")
    .update({ token_encrypted: encryptGuestToken(token) })
    .eq("id", guestId.data)
    .eq("event_id", eventId.data);

  if (error) {
    return { ok: false, message: `No se pudo habilitar el link: ${error.message}` };
  }

  revalidateEvent(eventId.data);
  revalidatePath(`/admin/events/${eventId.data}/guests/${guestId.data}`);
  revalidatePath(`/cliente/${eventId.data}/guests/${guestId.data}`);

  return { ok: true, message: "Link habilitado para email, WhatsApp y recordatorios." };
}

export async function createGroupAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  if (!eventId.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);
  const parsed = groupFormSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const { error } = await supabase.from("guest_groups").insert({
    event_id: eventId.data,
    name: parsed.data.name,
    notes: parsed.data.notes ?? null,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Ya existe un grupo con ese nombre." };
    }
    return { ok: false, message: `No se pudo crear el grupo: ${error.message}` };
  }

  revalidateEvent(eventId.data);
  redirect(`${resolveBasePath(formData, eventId.data)}/groups`);
}

export async function updateGroupAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const groupId = z.string().uuid().safeParse(formData.get("groupId"));
  if (!eventId.success || !groupId.success) {
    return { ok: false, message: "Grupo inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);
  const parsed = groupFormSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const { error } = await supabase
    .from("guest_groups")
    .update({ name: parsed.data.name, notes: parsed.data.notes ?? null })
    .eq("id", groupId.data)
    .eq("event_id", eventId.data);

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Ya existe un grupo con ese nombre." };
    }
    return { ok: false, message: `No se pudo actualizar el grupo: ${error.message}` };
  }

  revalidateEvent(eventId.data);
  revalidatePath(`/admin/events/${eventId.data}/guests/groups`);
  redirect(`/admin/events/${eventId.data}/guests/groups`);
}

export async function deleteGroupAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  const groupId = z.string().uuid().safeParse(formData.get("groupId"));
  if (!eventId.success || !groupId.success) {
    return { ok: false, message: "Grupo inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);
  const { error } = await supabase
    .from("guest_groups")
    .delete()
    .eq("id", groupId.data)
    .eq("event_id", eventId.data);

  if (error) {
    return { ok: false, message: `No se pudo eliminar el grupo: ${error.message}` };
  }

  revalidateEvent(eventId.data);
  redirect(`${resolveBasePath(formData, eventId.data)}/groups`);
}
