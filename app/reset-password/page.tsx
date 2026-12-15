import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BotanicalCorner } from "@/components/invitation/BotanicalCorner";
import { Ornament } from "@/components/invitation/Ornament";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Nueva contraseña · Invitaciones",
};

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/forgot-password");
  }

  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-16">
      <BotanicalCorner className="pointer-events-none absolute -left-6 -top-4 h-48 w-48 text-sage/35" />
      <BotanicalCorner className="pointer-events-none absolute -bottom-4 -right-6 h-48 w-48 -scale-x-100 text-sage/35" />

      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.5em] text-sage">
            Invitaciones
          </p>
          <h1 className="mt-5 font-display text-4xl font-light text-ink">
            Nueva contraseña
          </h1>
          <Ornament className="mt-5" />
          <p className="mt-5 text-sm leading-relaxed text-taupe">
            Define una contraseña nueva para {user.email ?? "tu cuenta"}.
          </p>
        </div>

        <div className="mt-8 rounded-[2rem] border border-gold/30 bg-cream p-7 shadow-[0_30px_80px_-60px_rgba(46,42,37,0.8)] sm:p-9">
          <ResetPasswordForm />
        </div>
      </div>
    </main>
  );
}
