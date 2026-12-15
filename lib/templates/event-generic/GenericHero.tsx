import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { capitalize, formatEventDate } from "@/lib/format";
import type { InvitationEvent } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";

type GenericHeroProps = {
  event: InvitationEvent;
  config: WeddingConfig;
};

export function GenericHero({ event, config }: GenericHeroProps) {
  const date = formatEventDate(event.eventDate, event.timezone);
  const dateLabel = `${capitalize(date.weekday)} ${date.day} de ${date.month} de ${date.year}`;
  const eyebrow = config.hero.eyebrow?.trim() || getEventCopy(event.eventType).eyebrow;

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-cream px-6 py-16 sm:px-10 lg:px-16">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
        aria-hidden
      />
      <div className="mx-auto grid min-h-[calc(100svh-8rem)] w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="relative z-10 mx-auto w-full max-w-xl">
          <span className="inline-flex items-center rounded-full border border-gold/40 bg-cream/80 px-4 py-1.5 text-[0.65rem] font-medium uppercase tracking-[0.35em] text-sage">
            {eyebrow}
          </span>

          <h1 className="mt-8 font-display text-[clamp(2.8rem,9vw,5.5rem)] font-light leading-[0.95] tracking-tight text-ink">
            {config.couple.firstName}
            {config.couple.secondName ? (
              <span className="text-gold"> &amp; </span>
            ) : null}
            {config.couple.secondName}
          </h1>

          <p className="mt-6 font-script text-3xl text-sage sm:text-4xl">
            {config.couple.tagline}
          </p>

          <div className="mt-8 flex flex-wrap gap-3 text-sm text-ink/80">
            <span className="rounded-full bg-sand px-4 py-2">{dateLabel}</span>
            <span className="rounded-full bg-sand px-4 py-2">{config.hero.city}</span>
          </div>

          <a
            href="#confirmar"
            className="mt-10 inline-flex items-center justify-center rounded-full bg-sage-dark px-8 py-3 text-[0.7rem] font-medium uppercase tracking-[0.3em] text-cream transition hover:bg-sage"
          >
            Confirma tu asistencia
          </a>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-gold/25 bg-sand shadow-[0_30px_80px_-40px_rgba(46,42,37,0.55)]">
            {config.hero.heroImageUrl ? (
              <Image
                src={config.hero.heroImageUrl}
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 420px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="font-display text-6xl font-light text-sage-dark">
                  {config.couple.firstName.charAt(0)}
                  {config.couple.secondName.charAt(0)}
                </span>
                <span className="text-[0.7rem] uppercase tracking-[0.4em] text-muted">
                  {config.hero.city}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <a
        href="#cuenta-regresiva"
        aria-label="Ver más"
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-sage/70 transition hover:text-sage"
      >
        <span className="text-[0.6rem] uppercase tracking-[0.35em]">Desliza</span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
