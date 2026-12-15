"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guard";
import { roleLabels } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { formToObject, toFieldErrors } from "@/lib/validation/common";
import { reportError } from "@/lib/observability/logger";
import { canChangeRole, canDeleteUser } from "@/lib/users/rules";
import {
  createUserSchema,
  deleteUserSchema,
  linkClientUserSchema,
  updateUserRoleSchema,
  type UserActionState,
} from "@/lib/validation/user";

async function countAdmins() {
  const admin = createAdminClient();
  const { count } = await admin
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");
  return count ?? 0;
}

export async function createUserAction(
  _state: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  await requireAdmin();

  const parsed = createUserSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: "Revisa los campos marcados.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const { email, full_name, role, password } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name },
  });

  if (error || !data.user) {
    reportError("users.create", error, { email });
    const message =
      error?.message?.toLowerCase().includes("already")
        ? "Ya existe un usuario con ese correo."
        : "No se pudo crear el usuario. Revisa los datos e intenta de nuevo.";
    return { ok: false, message };
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({ role, full_name })
    .eq("id", data.user.id);

  if (profileError) {
    reportError("users.create.profile", profileError, { userId: data.user.id });
    return { ok: false, message: "El usuario se creó, pero no se pudo asignar el rol." };
  }

  revalidatePath("/admin/settings/users");
  return {
    ok: true,
    message: `Usuario ${email} creado como ${roleLabels[role]}. Comparte la contraseña temporal por WhatsApp.`,
  };
}

export async function updateUserRoleAction(
  _state: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const { user } = await requireAdmin();

  const parsed = updateUserRoleSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Datos inválidos." };
  }

  const { userId, role } = parsed.data;

  const admin = createAdminClient();
  const { data: target } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (!target) {
    return { ok: false, message: "Usuario no encontrado." };
  }

  const guard = canChangeRole({
    actorId: user.id,
    targetId: userId,
    targetRole: target.role,
    nextRole: role,
    adminCount: await countAdmins(),
  });

  if (!guard.ok) {
    return guard;
  }

  const { error } = await admin.from("profiles").update({ role }).eq("id", userId);
  if (error) {
    reportError("users.update-role", error, { userId });
    return { ok: false, message: "No se pudo actualizar el rol." };
  }

  revalidatePath("/admin/settings/users");
  return { ok: true, message: `Rol actualizado a ${roleLabels[role]}.` };
}

export async function deleteUserAction(
  _state: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const { user } = await requireAdmin();

  const rawUserId = formData.get("userId") ?? formData.get("id");
  const parsed = deleteUserSchema.safeParse({
    userId: typeof rawUserId === "string" ? rawUserId : "",
  });
  if (!parsed.success) {
    return { ok: false, message: "Usuario inválido." };
  }

  const admin = createAdminClient();
  const { data: target } = await admin
    .from("profiles")
    .select("role")
    .eq("id", parsed.data.userId)
    .maybeSingle();

  if (!target) {
    return { ok: false, message: "Usuario no encontrado." };
  }

  const guard = canDeleteUser({
    actorId: user.id,
    targetId: parsed.data.userId,
    targetRole: target.role,
    adminCount: await countAdmins(),
  });

  if (!guard.ok) {
    return guard;
  }

  const { error } = await admin.auth.admin.deleteUser(parsed.data.userId);
  if (error) {
    reportError("users.delete", error, { userId: parsed.data.userId });
    return { ok: false, message: "No se pudo eliminar el usuario." };
  }

  revalidatePath("/admin/settings/users");
  return { ok: true, message: "Usuario eliminado." };
}

export async function linkClientUserAction(
  _state: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  await requireAdmin();

  const parsed = linkClientUserSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Datos inválidos." };
  }

  const { userId, clientId } = parsed.data;
  const admin = createAdminClient();

  const { data: targetClient, error: targetError } = await admin
    .from("clients")
    .select("id, name, user_id")
    .eq("id", clientId)
    .maybeSingle();

  if (targetError || !targetClient) {
    return { ok: false, message: "El cliente seleccionado no existe." };
  }

  const previousOwnerId =
    targetClient.user_id && targetClient.user_id !== userId ? targetClient.user_id : null;

  const { data: previousClients } = await admin
    .from("clients")
    .select("id")
    .eq("user_id", userId)
    .neq("id", clientId);

  const previousClientIds = (previousClients ?? []).map((client) => client.id);

  if (previousClientIds.length > 0) {
    const { data: previousEvents } = await admin
      .from("events")
      .select("id")
      .in("client_id", previousClientIds);
    const previousEventIds = (previousEvents ?? []).map((event) => event.id);

    if (previousEventIds.length > 0) {
      const { error: unassignMembersError } = await admin
        .from("event_members")
        .delete()
        .eq("user_id", userId)
        .eq("role", "cliente")
        .in("event_id", previousEventIds);

      if (unassignMembersError) {
        reportError("users.link-client.unassign-members", unassignMembersError, {
          userId,
          clientId,
        });
        return { ok: false, message: "No se pudo retirar el acceso anterior del usuario." };
      }
    }

    const { error: unlinkError } = await admin
      .from("clients")
      .update({ user_id: null })
      .in("id", previousClientIds);

    if (unlinkError) {
      reportError("users.link-client.unlink-previous", unlinkError, { userId, clientId });
      return { ok: false, message: "No se pudo desvincular el cliente anterior." };
    }
  }

  if (previousOwnerId) {
    const { data: targetEvents } = await admin
      .from("events")
      .select("id")
      .eq("client_id", clientId);
    const targetEventIds = (targetEvents ?? []).map((event) => event.id);

    if (targetEventIds.length > 0) {
      const { error: previousOwnerError } = await admin
        .from("event_members")
        .delete()
        .eq("user_id", previousOwnerId)
        .eq("role", "cliente")
        .in("event_id", targetEventIds);

      if (previousOwnerError) {
        reportError("users.link-client.previous-owner", previousOwnerError, {
          userId,
          clientId,
        });
        return { ok: false, message: "No se pudo reemplazar el usuario anterior del cliente." };
      }
    }
  }

  const { error } = await admin
    .from("clients")
    .update({ user_id: userId })
    .eq("id", clientId);

  if (error) {
    reportError("users.link-client", error, { userId, clientId });
    return { ok: false, message: "No se pudo vincular el cliente." };
  }

  const { data: events } = await admin
    .from("events")
    .select("id")
    .eq("client_id", clientId);

  const rows = (events ?? []).map((event) => ({
    event_id: event.id,
    user_id: userId,
    role: "cliente" as const,
  }));

  if (rows.length > 0) {
    const { error: memberError } = await admin
      .from("event_members")
      .upsert(rows, { onConflict: "event_id,user_id" });

    if (memberError) {
      reportError("users.link-client.members", memberError, { userId, clientId });
      return {
        ok: false,
        message: "Cliente vinculado, pero no se pudo dar acceso a sus eventos.",
      };
    }
  }

  revalidatePath("/admin/settings/users");
  revalidatePath("/admin/clients");
  revalidatePath("/admin/events");
  revalidatePath("/cliente");
  return {
    ok: true,
    message: `Cliente “${targetClient.name}” asignado. Sus eventos ya están disponibles en el portal del cliente.`,
  };
}
