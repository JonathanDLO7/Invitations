"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AppRole } from "@/lib/auth/roles";
import { SidebarNav } from "./sidebar-nav";
import { SignOutButton } from "./SignOutButton";

export function MobileNav({
  role,
  displayName,
  roleLabel,
}: {
  role: AppRole;
  displayName: string;
  roleLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Abrir menú"
        onClick={() => setOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 flex">
          <button
            type="button"
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setOpen(false)}
          />
          <aside className="relative flex w-72 flex-col border-r border-admin-border bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sage-dark text-sm font-semibold text-white">
                  I
                </span>
                <div>
                  <p className="text-sm font-semibold text-admin-ink">Invitaciones</p>
                  <p className="text-[0.6rem] uppercase tracking-[0.2em] text-admin-muted">
                    Panel interno
                  </p>
                </div>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-6 flex-1">
              <SidebarNav role={role} onNavigate={() => setOpen(false)} />
            </div>

            <div className="border-t border-admin-border pt-4">
              <p className="truncate text-sm font-medium text-admin-ink">{displayName}</p>
              <p className="mt-1 text-[0.6rem] uppercase tracking-[0.2em] text-admin-muted">
                {roleLabel}
              </p>
              <div className="mt-3">
                <SignOutButton />
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
