import Image from "next/image";
import { CalendarDays, ChevronDown, MapPin } from "lucide-react";
import { capitalize, formatEventDate } from "@/lib/format";
import type { InvitationEvent } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import { resolveMonogram } from "@/lib/templates/wedding-classic/monogram";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";

export function EditorialHero({
  event,
  config,
}: {
  event: InvitationEvent;
  config: WeddingConfig;
}) {
  const date = formatEventDate(event.eventDate, event.timezone);
  const dateLabel = `${capitalize(date.weekday)} ${date.day} de ${date.month} de ${date.year}`;
  const eyebrow = config.hero.eyebrow?.trim() || getEventCopy(event.eventType).eyebrow;
  const monogram = resolveMonogram(config.couple);
  const hasLocation = Boolean(event.ceremony || event.reception);

  return (
    <section className="relative overflow-hidden bg-ivory">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(176,141,87,0.16),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-sage/10 blur-3xl"
        aria-hidden
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:min-h-[100svh] lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-16 lg:px-10 lg:py-20">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <div className="flex justify-center lg:justify-start">
            <span className="inline-flex items-center gap-3 rounded-full border border-gold/40 bg-cream/70 px-4 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.34em] text-sage-dark backdrop-blur">
              <span className="font-display text-sm tracking-normal text-gold">{monogram}</span>
              {eyebrow}
            </span>
          </div>

          <h1 className="mt-7 font-display text-[clamp(3.2rem,14vw,6.6rem)] font-light leading-[0.86] tracking-[-0.03em] text-ink">
            <span className="block">{config.couple.firstName}</span>
            {config.couple.secondName ? (
              <span className="mt-2 flex items-center justify-center gap-3 lg:justify-start">
                <span className="font-script text-[0.52em] leading-none text-gold">&amp;</span>
                <span className="block">{config.couple.secondName}</span>
              </span>
            ) : null}
          </h1>

          <p className="mt-6 font-script text-3xl leading-tight text-sage sm:text-4xl">
            {config.couple.tagline}
          </p>

          <div className="mx-auto mt-8 flex max-w-md flex-col gap-2.5 border-y border-ink/10 py-5 text-sm text-ink/85 sm:flex-row sm:items-center sm:justify-center sm:gap-6 lg:mx-0 lg:justify-start">
            <span className="flex items-center justify-center gap-2 lg:justify-start">
              <CalendarDays className="h-4 w-4 shrink-0 text-gold" />
              {dateLabel}
            </span>
            <span className="hidden h-4 w-px bg-ink/15 sm:block" aria-hidden />
            <span className="flex items-center justify-center gap-2 lg:justify-start">
              <MapPin className="h-4 w-4 shrink-0 text-gold" />
              {config.hero.city}
            </span>
          </div>

          <div className="mt-8 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <a
              href="#confirmar"
              className="inline-flex h-12 items-center justify-center rounded-full bg-sage-dark px-7 text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-cream shadow-[0_16px_34px_-22px_rgba(46,42,37,0.8)] transition hover:bg-ink"
            >
              Confirma tu asistencia
            </a>
            {hasLocation ? (
              <a
                href="#ubicacion"
                className="inline-flex h-12 items-center justify-center rounded-full border border-gold/45 bg-cream/50 px-7 text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-ink transition hover:border-gold hover:bg-gold/15"
              >
                Cómo llegar
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative order-1 mx-auto w-full max-w-[19rem] sm:max-w-sm lg:order-2 lg:max-w-md">
          <div
            className="absolute -right-3 -top-3 hidden h-full w-full rounded-[2rem] border border-gold/35 sm:block"
            aria-hidden
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-gold/25 bg-sand shadow-[0_36px_90px_-48px_rgba(46,42,37,0.65)]">
            {config.hero.heroImageUrl ? (
              <Image
                src={config.hero.heroImageUrl}
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 440px"
                className="object-cover"
              />
            ) : (
              <div className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden px-8 text-center">
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(176,141,87,0.28),transparent_55%)]"
                  aria-hidden
                />
                <span className="relative font-display text-7xl font-light tracking-tight text-sage-dark sm:text-8xl">
                  {config.couple.firstName.charAt(0)}
                  {config.couple.secondName ? (
                    <span className="font-script text-[0.62em] text-gold">
                      {" "}
                      &amp;{" "}
                    </span>
                  ) : null}
                  {config.couple.secondName.charAt(0)}
                </span>
                <span className="relative h-px w-14 bg-gold/60" aria-hidden />
                <span className="relative text-[0.65rem] font-semibold uppercase tracking-[0.36em] text-[var(--color-muted)]">
                  {config.hero.city}
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/55 to-transparent" aria-hidden />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-cream">
              <div>
                <p className="text-[0.55rem] font-semibold uppercase tracking-[0.28em] text-cream/75">
                  {date.month} {date.year}
                </p>
                <p className="mt-1 font-display text-2xl font-light leading-none">
                  {String(date.day).padStart(2, "0")} · {capitalize(date.weekday)}
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-cream/35 bg-ink/20 font-display text-sm text-cream backdrop-blur">
                {monogram}
              </span>
            </div>
          </div>
        </div>
      </div>

      <a
        href="#cuenta-regresiva"
        aria-label="Ver más"
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-sage/70 transition hover:text-sage lg:flex"
      >
        <span className="text-[0.55rem] uppercase tracking-[0.34em]">Desliza</span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
