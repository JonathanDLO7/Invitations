import { CalendarClock, Church, MapPin, PartyPopper } from "lucide-react";
import { formatTime } from "@/lib/format";
import type { InvitationEvent, InvitationVenue } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../SectionHeading";

type VenueKind = "ceremony" | "reception";

function VenueCard({
  label,
  Icon,
  venue,
  timezone,
  className,
}: {
  label: string;
  Icon: typeof MapPin;
  venue: InvitationVenue;
  timezone: string;
  className?: string;
}) {
  const hasMapsUrl = venue.mapsUrl.startsWith("https://");

  return (
    <article
      className={cn(
        "flex flex-col rounded-[2rem] border border-gold/25 bg-ivory p-7 sm:p-8",
        className,
      )}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-gold">
        <Icon className="h-5 w-5" />
      </span>

      <p className="mt-5 text-[0.65rem] font-medium uppercase tracking-[0.32em] text-sage">
        {label}
      </p>
      <h3 className="mt-2 font-display text-2xl font-light text-ink">{venue.name || label}</h3>

      {venue.startsAt ? (
        <p className="mt-3 flex items-center gap-2 text-sm text-ink">
          <CalendarClock className="h-4 w-4 text-gold" />
          {formatTime(venue.startsAt, timezone)} h
        </p>
      ) : null}

      {venue.address ? (
        <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-taupe">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          {venue.address}
        </p>
      ) : null}

      {hasMapsUrl ? (
        <a
          href={venue.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex w-fit items-center justify-center rounded-full border border-gold/50 px-6 py-2.5 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-ink transition hover:bg-gold hover:text-cream"
        >
          Abrir en Google Maps
        </a>
      ) : null}
    </article>
  );
}

export function Location({
  event,
  tone = "cream",
}: {
  event: InvitationEvent;
  tone?: SectionTone;
}) {
  const copy = getEventCopy(event.eventType);
  const ceremonyIcon = event.eventType === "wedding" || event.eventType === "quince" ? Church : MapPin;
  const venues = [
    event.ceremony
      ? {
          kind: "ceremony" as const,
          label: copy.ceremonyLabel,
          Icon: ceremonyIcon,
          venue: event.ceremony,
        }
      : null,
    event.reception
      ? {
          kind: "reception" as const,
          label: copy.receptionLabel,
          Icon: PartyPopper,
          venue: event.reception,
        }
      : null,
  ].filter(
    (
      entry,
    ): entry is {
      kind: VenueKind;
      label: string;
      Icon: typeof MapPin;
      venue: InvitationVenue;
    } => entry !== null,
  );

  if (venues.length === 0) return null;

  const isSingle = venues.length === 1;

  return (
    <section id="ubicacion" className={cn("px-6 py-24 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-4xl">
        <SectionHeading eyebrow="Cómo llegar" title={copy.locationTitle} />

        <div
          className={cn(
            "mt-12 grid gap-4",
            isSingle ? "grid-cols-1 justify-items-center" : "sm:grid-cols-2",
          )}
        >
          {venues.map(({ kind, label, Icon, venue }) => (
            <VenueCard
              key={kind}
              label={label}
              Icon={Icon}
              venue={venue}
              timezone={event.timezone}
              className={isSingle ? "w-full max-w-md" : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
