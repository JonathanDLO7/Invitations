import type { AppRole } from "@/lib/auth/roles";

export type RoleGuardResult = { ok: true } | { ok: false; message: string };

export function canChangeRole(input: {
  actorId: string;
  targetId: string;
  targetRole: AppRole;
  nextRole: AppRole;
  adminCount: number;
}): RoleGuardResult {
  if (input.actorId === input.targetId) {
    return { ok: false, message: "No puedes cambiar tu propio rol." };
  }

  if (
    input.targetRole === "admin" &&
    input.nextRole !== "admin" &&
    input.adminCount <= 1
  ) {
    return { ok: false, message: "Debe quedar al menos un administrador." };
  }

  return { ok: true };
}

export function canDeleteUser(input: {
  actorId: string;
  targetId: string;
  targetRole: AppRole;
  adminCount: number;
}): RoleGuardResult {
  if (input.actorId === input.targetId) {
    return { ok: false, message: "No puedes eliminar tu propia cuenta." };
  }

  if (input.targetRole === "admin" && input.adminCount <= 1) {
    return { ok: false, message: "Debe quedar al menos un administrador." };
  }

  return { ok: true };
}
