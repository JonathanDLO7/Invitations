import { formatEventDate } from "@/lib/format";
import type { InvitationEvent } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import { resolveMonogram } from "@/lib/templates/wedding-classic/monogram";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";
import { Monogram } from "@/components/invitation/Monogram";

type FooterModernProps = {
  event: InvitationEvent;
  config: WeddingConfig;
};

export function FooterModern({ event, config }: FooterModernProps) {
  const date = formatEventDate(event.eventDate, event.timezone);
  const hostsLabel = config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;
  const closing = config.footer.closing?.trim() || getEventCopy(event.eventType).closing;
  const monogram = resolveMonogram(config.couple);

  return (
    <footer className="bg-sage-dark px-6 py-16 text-cream">
      <div className="mx-auto max-w-4xl">
        <div className="h-1.5 w-full bg-gold/70" />

        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.35em] text-gold">
              Gracias por acompañarnos
            </p>
            <p className="mt-3 font-display text-4xl font-light leading-none sm:text-6xl">
              {hostsLabel}
            </p>
          </div>

          <div className="text-sm text-cream/70">
            <p>
              {date.day} · {date.month} · {date.year}
            </p>
            <p className="mt-1">
              {closing} {hostsLabel}
            </p>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-between border-t border-cream/10 pt-6">
          <Monogram
            text={monogram}
            monogramStyle={config.couple.monogramStyle}
            variant="footer"
            size="sm"
          />
          <span className="text-[0.55rem] uppercase tracking-[0.3em] text-cream/40">
            Invitaciones
          </span>
        </div>
      </div>
    </footer>
  );
}
