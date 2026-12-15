import { formatEventDate } from "@/lib/format";
import type { InvitationEvent } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import { resolveMonogram } from "@/lib/templates/wedding-classic/monogram";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";
import { Monogram } from "@/components/invitation/Monogram";

export function EditorialFooter({
  event,
  config,
}: {
  event: InvitationEvent;
  config: WeddingConfig;
}) {
  const date = formatEventDate(event.eventDate, event.timezone);
  const hosts = config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;
  const closing = config.footer.closing?.trim() || getEventCopy(event.eventType).closing;
  const monogram = resolveMonogram(config.couple);

  return (
    <footer className="relative overflow-hidden bg-sage-dark px-5 py-16 text-cream sm:px-8 sm:py-20">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(176,141,87,0.22),transparent_52%)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-4xl">
        <div className="flex flex-col items-center text-center">
          <Monogram
            text={monogram}
            monogramStyle={config.couple.monogramStyle}
            variant="footer"
            size="md"
          />
          <p className="mt-5 text-[0.62rem] font-semibold uppercase tracking-[0.34em] text-gold">
            Gracias por acompañarnos
          </p>
          <p className="mt-3 font-display text-[clamp(2.5rem,9vw,4.6rem)] font-light leading-none tracking-tight">
            {hosts}
          </p>
          <p className="mt-5 text-sm text-cream/70">
            {date.day} · {date.month} · {date.year}
          </p>
          <p className="mt-2 text-sm text-cream/70">
            {closing} {hosts}
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-cream/10 pt-6 text-center sm:flex-row sm:text-left">
          <span className="text-[0.55rem] uppercase tracking-[0.3em] text-cream/45">
            {config.hero.city}
          </span>
          <span className="text-[0.55rem] uppercase tracking-[0.3em] text-cream/45">
            Invitaciones
          </span>
        </div>
      </div>
    </footer>
  );
}
