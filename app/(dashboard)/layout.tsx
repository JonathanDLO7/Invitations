import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth/viewer";
import { isStaffRole, roleLabels, type AppRole } from "@/lib/auth/roles";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { SignOutButton } from "@/components/dashboard/SignOutButton";

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getViewer();

  if (!user) {
    redirect("/login");
  }

  const role = (profile?.role ?? "cliente") as AppRole;
  const displayName = profile?.full_name ?? user.email ?? "Usuario";
  const staff = isStaffRole(role);

  return (
    <div className="min-h-screen bg-admin-bg">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-admin-border bg-white lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-admin-border px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sage-dark text-sm font-semibold text-white">
            I
          </span>
          <div>
            <Link href={staff ? "/admin" : "/cliente"} className="text-sm font-semibold text-admin-ink">
              Invitaciones
            </Link>
            <p className="text-[0.6rem] uppercase tracking-[0.2em] text-admin-muted">
              Panel interno
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav role={role} />
        </div>

        <div className="border-t border-admin-border p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-admin-ink">
              {initials(displayName) || "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-admin-ink">{displayName}</p>
              <p className="text-[0.6rem] uppercase tracking-[0.2em] text-admin-muted">
                {roleLabels[role]}
              </p>
            </div>
          </div>
          <div className="mt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-admin-border bg-white/90 px-4 backdrop-blur lg:px-8">
          <MobileNav role={role} displayName={displayName} roleLabel={roleLabels[role]} />
          <div className="min-w-0 flex-1" />
          <span className="hidden rounded-full border border-admin-border px-3 py-1 text-[0.65rem] font-medium text-admin-muted sm:block">
            {roleLabels[role]}
          </span>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-admin-ink">
              {initials(displayName) || "U"}
            </span>
            <span className="hidden max-w-40 truncate text-sm font-medium text-admin-ink sm:block">
              {displayName}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
