import { formatEventDate } from "@/lib/format";
import type { InvitationEvent } from "@/lib/templates/types";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";
import { Ornament } from "../Ornament";

type FooterProps = {
  event: InvitationEvent;
  config: WeddingConfig;
};

export function Footer({ event, config }: FooterProps) {
  const date = formatEventDate(event.eventDate, event.timezone);
  const coupleLabel = config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;

  return (
    <footer className="bg-sage-dark px-6 py-16 text-center text-ivory">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <span className="font-script text-5xl text-gold">
          {config.couple.monogram ??
            (config.couple.secondName
              ? `${config.couple.firstName.charAt(0)} & ${config.couple.secondName.charAt(0)}`
              : config.couple.firstName.charAt(0))}
        </span>
        <p className="mt-4 font-display text-2xl font-light">{coupleLabel}</p>
        <p className="mt-2 text-[0.65rem] uppercase tracking-[0.38em] text-ivory/60">
          {date.day} · {date.month} · {date.year}
        </p>
        <Ornament className="mt-6 text-gold/70" />
        <p className="mt-6 text-xs leading-relaxed text-ivory/50">Con amor, {coupleLabel}</p>
      </div>
    </footer>
  );
}
