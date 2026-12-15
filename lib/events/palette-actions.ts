"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireEventAccess, requireStaff } from "@/lib/auth/guard";
import type { Json } from "@/lib/supabase/database.types";
import {
  paletteSchema,
  type Palette,
} from "@/lib/templates/wedding-classic/palette";
import type { ActionState } from "@/lib/validation/common";

function revalidateEventPalette(eventId: string) {
  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${eventId}`);
  revalidatePath(`/admin/events/${eventId}/template`);
  revalidatePath(`/admin/events/${eventId}/preview`);
  revalidatePath(`/cliente/${eventId}/design`);
  revalidatePath(`/cliente/${eventId}/preview`);
  revalidatePath("/cliente");
}

export async function saveEventPaletteAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const eventIdResult = z.string().uuid().safeParse(formData.get("eventId"));
  if (!eventIdResult.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const eventId = eventIdResult.data;
  const { supabase } = await requireEventAccess(eventId);
  const rawPalette = formData.get("palette");

  if (typeof rawPalette !== "string") {
    return { ok: false, message: "No se recibió la paleta." };
  }

  let json: unknown;
  try {
    json = JSON.parse(rawPalette);
  } catch {
    return { ok: false, message: "La paleta no es válida." };
  }

  const parsed = paletteSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, message: "Revisa los colores: hay valores inválidos." };
  }

  const { error } = await supabase.rpc("update_event_palette", {
    p_event_id: eventId,
    p_palette: parsed.data as Json,
  });

  if (error) {
    return { ok: false, message: `No se pudo guardar la paleta: ${error.message}` };
  }

  revalidateEventPalette(eventId);
  return { ok: true, message: "Colores guardados." };
}

export async function createPalettePresetAction(
  name: string,
  palette: Palette,
): Promise<ActionState> {
  const { supabase, user } = await requireStaff();
  const parsedName = z
    .string()
    .trim()
    .min(1, "Escribe un nombre")
    .max(60, "Máximo 60 caracteres")
    .safeParse(name);

  if (!parsedName.success) {
    return { ok: false, message: "El nombre debe tener entre 1 y 60 caracteres." };
  }

  const parsedPalette = paletteSchema.safeParse(palette);
  if (!parsedPalette.success) {
    return { ok: false, message: "La paleta no es válida." };
  }

  const { error } = await supabase.from("palette_presets").insert({
    name: parsedName.data,
    palette: parsedPalette.data as unknown as NonNullable<Json>,
    created_by: user.id,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Ya existe un preset con ese nombre." };
    }
    return {
      ok: false,
      message: `No se pudo guardar el preset: ${error.message}`,
    };
  }

  revalidatePath("/admin/events", "layout");
  return { ok: true, message: "Preset guardado." };
}

export async function deletePalettePresetAction(id: string): Promise<ActionState> {
  const { supabase } = await requireStaff();
  const parsed = z.string().uuid().safeParse(id);

  if (!parsed.success) {
    return { ok: false, message: "Preset inválido." };
  }

  const { error } = await supabase
    .from("palette_presets")
    .delete()
    .eq("id", parsed.data);

  if (error) {
    return { ok: false, message: `No se pudo eliminar el preset: ${error.message}` };
  }

  revalidatePath("/admin/events", "layout");
  return { ok: true, message: "Preset eliminado." };
}
