"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NavPending } from "../nav-pending";

const tabs = [
  { segment: "", label: "Resumen", exact: true },
  { segment: "/template", label: "Plantilla" },
  { segment: "/guests", label: "Invitados" },
  { segment: "/checkin", label: "Check-in" },
  { segment: "/reports", label: "Reportes" },
  { segment: "/edit", label: "Ajustes" },
];

export function EventTabs({ eventId }: { eventId: string }) {
  const pathname = usePathname();
  const base = `/admin/events/${eventId}`;

  return (
    <div className="scrollbar-none -mx-4 overflow-x-auto border-b border-admin-border px-4 sm:mx-0 sm:px-0">
      <nav className="flex min-w-max gap-1" aria-label="Secciones del evento">
        {tabs.map((tab) => {
          const href = `${base}${tab.segment}`;
          const active = tab.exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={tab.segment}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition sm:min-h-10",
                active
                  ? "border-sage-dark text-admin-ink"
                  : "border-transparent text-admin-muted hover:border-slate-300 hover:text-admin-ink",
              )}
            >
              {tab.label}
              <NavPending />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
