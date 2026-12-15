"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, LayoutTemplate, UserCog, Users } from "lucide-react";
import { isStaffRole, type AppRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";
import { NavPending } from "./nav-pending";

const staffItems = [
  { href: "/admin", label: "Panel", icon: LayoutDashboard, exact: true },
  { href: "/admin/clients", label: "Clientes", icon: Users, exact: false },
  { href: "/admin/events", label: "Eventos", icon: CalendarDays, exact: false },
  { href: "/admin/templates", label: "Plantillas", icon: LayoutTemplate, exact: false },
];

const adminItems = [
  { href: "/admin/settings/users", label: "Usuarios", icon: UserCog, exact: false },
];

const clientItems = [
  { href: "/cliente", label: "Mis eventos", icon: CalendarDays, exact: false },
];

export function SidebarNav({
  role,
  onNavigate,
  collapsed = false,
}: {
  role: AppRole;
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const items = isStaffRole(role)
    ? role === "admin"
      ? [...staffItems, ...adminItems]
      : staffItems
    : clientItems;

  return (
    <nav className="space-y-1.5" aria-label="Navegación principal">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            aria-label={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors sm:min-h-10",
              collapsed && "justify-center px-0",
              active
                ? "bg-sage-dark/[0.09] text-sage-dark"
                : "text-admin-muted hover:bg-admin-bg hover:text-admin-ink",
            )}
          >
            {active ? (
              <span
                aria-hidden
                className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-sage-dark"
              />
            ) : null}
            <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
            <span className={cn("truncate", collapsed && "sr-only")}>{item.label}</span>
            {!collapsed ? <NavPending className="ml-auto" /> : null}
          </Link>
        );
      })}
    </nav>
  );
}
