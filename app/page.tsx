import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BotanicalCorner } from "@/components/invitation/BotanicalCorner";
import { Ornament } from "@/components/invitation/Ornament";

export default function Home() {
  return (
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-20">
      <BotanicalCorner className="pointer-events-none absolute -left-6 -top-4 h-48 w-48 text-sage/35" />
      <BotanicalCorner className="pointer-events-none absolute -bottom-4 -right-6 h-48 w-48 -scale-x-100 text-sage/35" />

      <div className="w-full max-w-xl text-center">
        <p className="text-[0.65rem] font-medium uppercase tracking-[0.5em] text-sage">
          Invitaciones
        </p>

        <h1 className="mt-6 font-display text-5xl font-light tracking-tight text-ink sm:text-6xl">
          Invitaciones web para eventos
        </h1>

        <Ornament className="mt-6" />

        <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-taupe">
          Bodas, XV años y celebraciones con links personalizados, control de pases y
          confirmaciones en tiempo real.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-full bg-sage-dark px-7 py-3 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-cream transition hover:bg-ink"
          >
            Acceso al panel
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <p className="mt-12 text-[0.6rem] uppercase tracking-[0.25em] text-sage/70">
          Herramienta interna · Los invitados acceden por su link personalizado
        </p>
      </div>
    </main>
  );
}
