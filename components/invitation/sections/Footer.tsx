import { formatEventDate } from "@/lib/format";
import type { InvitationEvent } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import { resolveMonogram } from "@/lib/templates/wedding-classic/monogram";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";
import { Monogram } from "../Monogram";
import { Ornament } from "../Ornament";

type FooterProps = {
  event: InvitationEvent;
  config: WeddingConfig;
};

export function Footer({ event, config }: FooterProps) {
  const date = formatEventDate(event.eventDate, event.timezone);
  const hostsLabel = config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;
  const closing = config.footer.closing?.trim() || getEventCopy(event.eventType).closing;
  const monogram = resolveMonogram(config.couple);

  return (
    <footer className="border-t border-gold/20 bg-sage-dark px-6 py-16 text-center text-ivory">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <Monogram
          text={monogram}
          monogramStyle={config.couple.monogramStyle}
          variant="footer"
          size="md"
        />
        <p className="mt-4 font-display text-2xl font-light">{hostsLabel}</p>
        <p className="mt-2 text-[0.65rem] uppercase tracking-[0.38em] text-ivory/60">
          {date.day} · {date.month} · {date.year}
        </p>
        <Ornament className="mt-6 text-gold/70" />
        <p className="mt-6 text-xs leading-relaxed text-ivory/50">
          {closing} {hostsLabel}
        </p>
      </div>
    </footer>
  );
}
