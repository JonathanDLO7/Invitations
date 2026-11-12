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
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-16">
      <BotanicalCorner className="pointer-events-none absolute -left-6 -top-4 h-48 w-48 text-sage/35" />
      <BotanicalCorner className="pointer-events-none absolute -bottom-4 -right-6 h-48 w-48 -scale-x-100 text-sage/35" />

      <div className="w-full max-w-md">
        <div className="text-center">
          <p className="text-[0.65rem] font-medium uppercase tracking-[0.5em] text-sage">
            Invitaciones
          </p>
          <h1 className="mt-5 font-display text-4xl font-light text-ink">Acceso al panel</h1>
          <Ornament className="mt-5" />
          <p className="mt-5 text-sm leading-relaxed text-taupe">
            Ingresa con tu cuenta para administrar eventos e invitados.
          </p>
        </div>

        <div className="mt-8 rounded-[2rem] border border-gold/30 bg-cream p-7 shadow-[0_30px_80px_-60px_rgba(46,42,37,0.8)] sm:p-9">
          <LoginForm nextPath={next} />
        </div>

        <p className="mt-6 text-center text-[0.6rem] uppercase tracking-[0.25em] text-sage/80">
          <Link href="/" className="transition hover:text-ink">
            Volver al inicio
          </Link>
        </p>
      </div>
    </main>
  );
}
