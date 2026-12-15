"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import type { AppRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";
import { SidebarNav } from "./sidebar-nav";
import { SignOutButton } from "./SignOutButton";

const SIDEBAR_COOKIE = "inv_sidebar_collapsed";

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function Brand({
  href,
  collapsed = false,
  onNavigate,
}: {
  href: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-primary/15",
        collapsed && "justify-center",
      )}
      aria-label="Ir al inicio del panel"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-dark text-sm font-semibold text-white shadow-[0_6px_16px_-10px_rgba(70,83,63,0.9)]">
        I
      </span>
      <span className={cn("min-w-0", collapsed && "sr-only")}>
        <span className="block truncate text-sm font-semibold tracking-tight text-admin-ink">
          Invitaciones
        </span>
        <span className="block text-[0.6rem] uppercase tracking-[0.2em] text-admin-muted">
          Panel interno
        </span>
      </span>
    </Link>
  );
}

function UserBlock({
  displayName,
  roleLabel,
  compact = false,
}: {
  displayName: string;
  roleLabel: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <div className="flex justify-center">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-admin-bg text-xs font-semibold text-admin-ink"
          title={`${displayName} · ${roleLabel}`}
        >
          {initials(displayName) || "U"}
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-admin-bg text-xs font-semibold text-admin-ink">
        {initials(displayName) || "U"}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-admin-ink">{displayName}</p>
        <p className="truncate text-[0.6rem] uppercase tracking-[0.18em] text-admin-muted">
          {roleLabel}
        </p>
      </div>
    </div>
  );
}

export function DashboardShell({
  role,
  displayName,
  roleLabel,
  homeHref,
  initialCollapsed,
  children,
}: {
  role: AppRole;
  displayName: string;
  roleLabel: string;
  homeHref: string;
  initialCollapsed: boolean;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleCollapsed() {
    setCollapsed((current) => {
      const next = !current;
      document.cookie = `${SIDEBAR_COOKIE}=${next ? "1" : "0"}; path=/; max-age=31536000; samesite=lax`;
      return next;
    });
  }

  return (
    <div
      className="min-h-dvh bg-admin-bg lg:grid lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]"
      style={{ "--sidebar-width": collapsed ? "5rem" : "16.5rem" } as CSSProperties}
    >
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh min-w-0 flex-col border-r border-admin-border bg-white pt-safe lg:flex",
          collapsed ? "items-stretch" : "",
        )}
      >
        <div
          className={cn(
            "flex h-[4.5rem] shrink-0 items-center border-b border-admin-border px-5",
            collapsed && "justify-center px-2",
          )}
        >
          <Brand href={homeHref} collapsed={collapsed} />
        </div>

        <div className={cn("min-h-0 flex-1 overflow-y-auto py-4", collapsed ? "px-2.5" : "px-3")}>
          <SidebarNav role={role} collapsed={collapsed} />
        </div>

        <div
          className={cn(
            "shrink-0 border-t border-admin-border pb-safe",
            collapsed ? "flex flex-col items-center gap-2 p-2" : "p-4",
          )}
        >
          <UserBlock displayName={displayName} roleLabel={roleLabel} compact={collapsed} />
          <div className={cn(collapsed ? "flex justify-center" : "mt-3")}>
            <SignOutButton compact={collapsed} />
          </div>
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-admin-border/80 bg-white/85 pt-safe backdrop-blur-xl">
          <div className="flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Abrir menú"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hidden lg:inline-flex"
              aria-label={collapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
              title={collapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
              onClick={toggleCollapsed}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-[1.125rem] w-[1.125rem]" />
              ) : (
                <PanelLeftClose className="h-[1.125rem] w-[1.125rem]" />
              )}
            </Button>

            <Link
              href={homeHref}
              className="flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-primary/15 lg:hidden"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-dark text-xs font-semibold text-white">
                I
              </span>
              <span className="truncate text-sm font-semibold tracking-tight text-admin-ink">
                Invitaciones
              </span>
            </Link>

            <div className="min-w-0 flex-1" />

            <span className="hidden rounded-full border border-admin-border bg-admin-bg/60 px-3 py-1 text-[0.65rem] font-medium text-admin-muted sm:inline-flex">
              {roleLabel}
            </span>
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-admin-bg text-xs font-semibold text-admin-ink ring-1 ring-admin-border/70">
                {initials(displayName) || "U"}
              </span>
              <span className="hidden max-w-36 truncate text-sm font-medium text-admin-ink md:block">
                {displayName}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-7 lg:px-8 lg:pt-8">
          {children}
        </main>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="lg:hidden">
          <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
          <SheetDescription className="sr-only">
            Accede a las secciones del panel y cierra sesión.
          </SheetDescription>

          <div className="flex shrink-0 items-center border-b border-admin-border px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 pr-14">
            <Brand href={homeHref} onNavigate={() => setMobileOpen(false)} />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
            <SidebarNav role={role} onNavigate={() => setMobileOpen(false)} />
          </div>

          <div className="shrink-0 border-t border-admin-border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <UserBlock displayName={displayName} roleLabel={roleLabel} />
            <div className="mt-3">
              <SignOutButton className="w-full justify-start" />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
