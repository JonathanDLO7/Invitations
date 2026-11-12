import Link from "next/link";
import { Ornament } from "@/components/invitation/Ornament";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-6 text-center">
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.5em] text-sage">
        Invitación no encontrada
      </p>
      <h1 className="mt-6 font-display text-4xl font-light text-ink sm:text-5xl">
        Este enlace no es válido
      </h1>
      <Ornament className="mt-6" />
      <p className="mt-6 max-w-md text-sm leading-relaxed text-taupe">
        Verifica el enlace que recibiste o contacta a los anfitriones para obtener tu invitación
        personalizada.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center justify-center rounded-full border border-gold/50 px-7 py-3 text-[0.65rem] font-medium uppercase tracking-[0.3em] text-ink transition hover:bg-gold hover:text-cream"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
