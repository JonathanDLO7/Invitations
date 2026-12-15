import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BotanicalCorner } from "@/components/invitation/BotanicalCorner";
import { Ornament } from "@/components/invitation/Ornament";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Acceso · Invitaciones",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  const { next } = await searchParams;

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-6 sm:py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(176,141,87,0.12),transparent_52%)]" aria-hidden />
      <BotanicalCorner className="pointer-events-none absolute -left-6 -top-4 h-44 w-44 text-sage/30 sm:h-52 sm:w-52" />
      <BotanicalCorner className="pointer-events-none absolute -bottom-4 -right-6 h-44 w-44 -scale-x-100 text-sage/30 sm:h-52 sm:w-52" />

      <div className="relative w-full max-w-md">
        <div className="text-center">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.5em] text-sage">
            Invitaciones
          </p>
          <h1 className="mt-5 font-display text-4xl font-light text-ink sm:text-[2.75rem]">Acceso al panel</h1>
          <Ornament className="mt-5" />
          <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-taupe">
            Ingresa con tu cuenta para administrar eventos e invitados.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-gold/30 bg-cream p-6 shadow-[0_30px_80px_-56px_rgba(46,42,37,0.75)] sm:p-9">
          <LoginForm nextPath={next} />
        </div>

        <p className="mt-6 text-center text-[0.6rem] uppercase tracking-[0.25em] text-sage/80">
          <Link href="/" className="inline-flex min-h-10 items-center transition hover:text-ink">
            Volver al inicio
          </Link>
        </p>
      </div>
    </main>
  );
}
