"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireEventAccess } from "@/lib/auth/guard";
import { buildInvitationUrl, generateGuestToken } from "@/lib/guests/tokens";
import { encryptGuestToken } from "@/lib/guests/token-crypto";
import {
  importRowSchema,
  parseImportFile,
  toCsvValue,
  type ImportRow,
  type ImportRowError,
} from "@/lib/guests/import";

export type ImportPreviewState = {
  ok: boolean;
  message?: string;
  rows?: ImportRow[];
  errors?: ImportRowError[];
  total?: number;
  fileName?: string;
};

export type ImportResultState = {
  ok: boolean;
  message?: string;
  imported?: number;
  skipped?: number;
  errors?: ImportRowError[];
  linksCsv?: string;
};

const rowsSchema = z.array(importRowSchema).min(1).max(1000);

export async function previewImportAction(
  _state: ImportPreviewState,
  formData: FormData,
): Promise<ImportPreviewState> {
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  if (!eventId.success) {
    return { ok: false, message: "Evento inválido." };
  }

  await requireEventAccess(eventId.data);

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Selecciona un archivo CSV o XLSX." };
  }

  try {
    const parsed = await parseImportFile(file);
    if (parsed.rows.length === 0) {
      return {
        ok: false,
        message: "No se encontraron filas válidas.",
        errors: parsed.errors,
        total: parsed.total,
        fileName: file.name,
      };
    }

    return {
      ok: true,
      rows: parsed.rows,
      errors: parsed.errors,
      total: parsed.total,
      fileName: file.name,
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "No se pudo leer el archivo.",
    };
  }
}

export async function importGuestsAction(
  _state: ImportResultState,
  formData: FormData,
): Promise<ImportResultState> {
  const eventId = z.string().uuid().safeParse(formData.get("eventId"));
  if (!eventId.success) {
    return { ok: false, message: "Evento inválido." };
  }

  const { supabase } = await requireEventAccess(eventId.data);

  const raw = formData.get("rows");
  if (typeof raw !== "string") {
    return { ok: false, message: "No se recibieron filas." };
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, message: "Datos de importación inválidos." };
  }

  const parsed = rowsSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, message: "Las filas de importación no son válidas." };
  }

  const rows = parsed.data;

  const { data: existing } = await supabase
    .from("guests")
    .select("email")
    .eq("event_id", eventId.data);

  const existingEmails = new Set(
    (existing ?? [])
      .map((guest) => guest.email?.trim().toLowerCase())
      .filter(Boolean) as string[],
  );

  const seen = new Set<string>();
  const accepted: ImportRow[] = [];
  const errors: ImportRowError[] = [];

  rows.forEach((row, index) => {
    const email = row.email?.trim().toLowerCase();
    if (email && (existingEmails.has(email) || seen.has(email))) {
      errors.push({ row: index + 2, message: `Correo duplicado: ${row.email}` });
      return;
    }
    if (email) seen.add(email);
    accepted.push(row);
  });

  if (accepted.length === 0) {
    return {
      ok: false,
      message: "No hay invitados nuevos para importar.",
      skipped: rows.length,
      errors,
    };
  }

  const { data: groups } = await supabase
    .from("guest_groups")
    .select("id, name")
    .eq("event_id", eventId.data);

  const groupMap = new Map(
    (groups ?? []).map((group) => [group.name.trim().toLowerCase(), group.id]),
  );

  const missingGroups = [
    ...new Set(
      accepted
        .map((row) => row.group_name?.trim())
        .filter((name): name is string => Boolean(name)),
    ),
  ].filter((name) => !groupMap.has(name.toLowerCase()));

  if (missingGroups.length > 0) {
    const { data: created, error: groupError } = await supabase
      .from("guest_groups")
      .insert(missingGroups.map((name) => ({ event_id: eventId.data, name })))
      .select("id, name");

    if (groupError) {
      return { ok: false, message: `No se pudieron crear los grupos: ${groupError.message}` };
    }

    for (const group of created ?? []) {
      groupMap.set(group.name.trim().toLowerCase(), group.id);
    }
  }

  const prepared = accepted.map((row) => ({ row, token: generateGuestToken() }));
  const batchSize = 100;

  for (let index = 0; index < prepared.length; index += batchSize) {
    const batch = prepared.slice(index, index + batchSize);
    const { error } = await supabase.from("guests").insert(
      batch.map(({ row, token }) => ({
        event_id: eventId.data,
        group_id: row.group_name
          ? groupMap.get(row.group_name.trim().toLowerCase()) ?? null
          : null,
        full_name: row.full_name,
        email: row.email ?? null,
        phone: row.phone ?? null,
        token_hash: token.tokenHash,
        token_hint: token.tokenHint,
        token_encrypted: encryptGuestToken(token.token),
        passes_granted: row.passes_granted,
        table_name: row.table_name ?? null,
        notes: row.notes ?? null,
      })),
    );

    if (error) {
      return {
        ok: false,
        message: `Error al importar: ${error.message}`,
        imported: index,
        errors,
      };
    }
  }

  revalidatePath(`/admin/events/${eventId.data}`);
  revalidatePath(`/admin/events/${eventId.data}/guests`);
  revalidatePath(`/cliente/${eventId.data}/guests`);
  revalidatePath("/admin");
  revalidatePath("/cliente");

  const lines = [
    "nombre,email,link",
    ...prepared.map(({ row, token }) =>
      [
        toCsvValue(row.full_name),
        toCsvValue(row.email ?? ""),
        toCsvValue(buildInvitationUrl(token.token)),
      ].join(","),
    ),
  ];

  return {
    ok: true,
    imported: prepared.length,
    skipped: rows.length - prepared.length,
    errors,
    linksCsv: lines.join("\n"),
  };
}
