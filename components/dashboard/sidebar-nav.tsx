"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, Users } from "lucide-react";
import { isStaffRole, type AppRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const staffItems = [
  { href: "/admin", label: "Panel", icon: LayoutDashboard, exact: true },
  { href: "/admin/clients", label: "Clientes", icon: Users, exact: false },
  { href: "/admin/events", label: "Eventos", icon: CalendarDays, exact: false },
];

const clientItems = [
  { href: "/cliente", label: "Mis eventos", icon: CalendarDays, exact: false },
];

export function SidebarNav({
  role,
  onNavigate,
}: {
  role: AppRole;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = isStaffRole(role) ? staffItems : clientItems;

  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
              active
                ? "bg-slate-100 text-admin-ink"
                : "text-admin-muted hover:bg-slate-50 hover:text-admin-ink",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
