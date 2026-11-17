import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { capitalize, formatEventDate } from "@/lib/format";
import type { InvitationEvent } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";
import { BotanicalCorner } from "../BotanicalCorner";
import { Ornament } from "../Ornament";

type HeroProps = {
  event: InvitationEvent;
  config: WeddingConfig;
};

export function Hero({ event, config }: HeroProps) {
  const date = formatEventDate(event.eventDate, event.timezone);
  const eyebrow = config.hero.eyebrow?.trim() || getEventCopy(event.eventType).eyebrow;

  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(176,141,87,0.14),_transparent_58%)]"
        aria-hidden
      />

      {config.hero.heroImageUrl ? (
        <Image
          src={config.hero.heroImageUrl}
          alt=""
          fill
          priority
          className="pointer-events-none object-cover opacity-15"
        />
      ) : null}

      <BotanicalCorner className="pointer-events-none absolute -left-4 -top-2 h-44 w-44 text-sage/45 sm:h-64 sm:w-64" />
      <BotanicalCorner className="pointer-events-none absolute -bottom-2 -right-4 h-44 w-44 -scale-x-100 text-sage/45 sm:h-64 sm:w-64" />

      <div className="animate-fade-up relative">
        <p className="text-[0.7rem] font-medium uppercase tracking-[0.55em] text-sage">
          {eyebrow}
        </p>

        <h1 className="mt-8 font-display text-[clamp(3.2rem,13vw,7.5rem)] font-light leading-[0.85] tracking-tight text-ink">
          {config.couple.firstName}
        </h1>

        {config.couple.secondName ? (
          <>
            <div className="my-2 flex items-center justify-center gap-4">
              <span className="h-px w-10 bg-gold/50" />
              <span className="font-script text-4xl text-gold sm:text-5xl">&amp;</span>
              <span className="h-px w-10 bg-gold/50" />
            </div>

            <h1 className="font-display text-[clamp(3.2rem,13vw,7.5rem)] font-light leading-[0.85] tracking-tight text-ink">
              {config.couple.secondName}
            </h1>
          </>
        ) : null}

        <Ornament className="mt-10" />

        <p className="mt-8 font-display text-xl font-light text-ink/90 sm:text-2xl">
          {capitalize(date.weekday)} {date.day} de {date.month} de {date.year}
        </p>
        <p className="mt-3 text-[0.7rem] uppercase tracking-[0.4em] text-taupe">
          {config.hero.city}
        </p>
        <p className="mt-6 font-script text-3xl text-sage">{config.couple.tagline}</p>

        <a
          href="#confirmar"
          className="mt-10 inline-flex items-center justify-center rounded-full border border-gold/60 bg-cream/60 px-8 py-3 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-ink transition hover:bg-gold hover:text-cream"
        >
          Confirma tu asistencia
        </a>
      </div>

      <a
        href="#cuenta-regresiva"
        aria-label="Ver más"
        className="absolute bottom-8 flex flex-col items-center gap-2 text-sage/70 transition hover:text-sage"
      >
        <span className="text-[0.6rem] uppercase tracking-[0.35em]">Desliza</span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
