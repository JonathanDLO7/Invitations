export type AppRole = "admin" | "staff" | "cliente";

export function isStaffRole(role: string | null | undefined): role is "admin" | "staff" {
  return role === "admin" || role === "staff";
}

export const roleLabels: Record<AppRole, string> = {
  admin: "Administrador",
  staff: "Staff",
  cliente: "Cliente",
};
