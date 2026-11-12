"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="inline-flex items-center gap-1.5 rounded-full border border-admin-border px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-admin-muted transition hover:border-admin-border/60 hover:text-admin-ink"
    >
      <LogOut className="h-3.5 w-3.5" />
      Salir
    </button>
  );
}
