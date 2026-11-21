"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NavPending } from "../nav-pending";

const tabs = [
  { segment: "/guests", label: "Invitados" },
  { segment: "/design", label: "Diseño" },
  { segment: "/reports", label: "Reportes" },
];

export function ClientEventTabs({ eventId }: { eventId: string }) {
  const pathname = usePathname();
  const base = `/cliente/${eventId}`;

  return (
    <div className="overflow-x-auto border-b border-admin-border">
      <nav className="flex min-w-max gap-1" aria-label="Secciones del evento">
        {tabs.map((tab) => {
          const href = `${base}${tab.segment}`;
          const active = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Link
              key={tab.segment}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition",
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
