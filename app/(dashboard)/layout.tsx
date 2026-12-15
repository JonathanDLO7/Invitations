import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth/viewer";
import { isStaffRole, roleLabels, type AppRole } from "@/lib/auth/roles";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getViewer();

  if (!user) {
    redirect("/login");
  }

  const role = (profile?.role ?? "cliente") as AppRole;
  const displayName = profile?.full_name ?? user.email ?? "Usuario";
  const staff = isStaffRole(role);
  const cookieStore = await cookies();
  const initialCollapsed = cookieStore.get("inv_sidebar_collapsed")?.value === "1";

  return (
    <DashboardShell
      role={role}
      displayName={displayName}
      roleLabel={roleLabels[role]}
      homeHref={staff ? "/admin" : "/cliente"}
      initialCollapsed={initialCollapsed}
    >
      {children}
    </DashboardShell>
  );
}
