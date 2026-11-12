import { CalendarClock, Church, MapPin, PartyPopper } from "lucide-react";
import { formatTime } from "@/lib/format";
import type { InvitationEvent, InvitationVenue } from "@/lib/templates/types";
import { cn } from "@/lib/utils";
import { SectionHeading } from "../SectionHeading";

type VenueKind = "ceremony" | "reception";

const venueMeta = {
  ceremony: { label: "Ceremonia", Icon: Church },
  reception: { label: "Festejo", Icon: PartyPopper },
} as const;

function VenueCard({
  kind,
  venue,
  timezone,
}: {
  kind: VenueKind;
  venue: InvitationVenue;
  timezone: string;
}) {
  const { label, Icon } = venueMeta[kind];
  const hasMapsUrl = venue.mapsUrl.startsWith("https://");

  return (
    <article className="flex flex-col rounded-[2rem] border border-gold/25 bg-ivory p-7 sm:p-8">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-gold">
        <Icon className="h-5 w-5" />
      </span>

      <p className="mt-5 text-[0.65rem] font-medium uppercase tracking-[0.32em] text-sage">
        {label}
      </p>
      <h3 className="mt-2 font-display text-2xl font-light text-ink">{venue.name}</h3>

      <p className="mt-3 flex items-center gap-2 text-sm text-ink">
        <CalendarClock className="h-4 w-4 text-gold" />
        {formatTime(venue.startsAt, timezone)} h
      </p>

      <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-taupe">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        {venue.address}
      </p>

      {hasMapsUrl ? (
        <a
          href={venue.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex w-fit items-center justify-center rounded-full border border-gold/50 px-6 py-2.5 text-[0.6rem] font-medium uppercase tracking-[0.28em] text-ink transition hover:bg-gold hover:text-cream"
        >
          Abrir en mapas
        </a>
      ) : null}
    </article>
  );
}

export function Location({ event }: { event: InvitationEvent }) {
  const venues = [
    event.ceremony ? { kind: "ceremony" as const, venue: event.ceremony } : null,
    event.reception ? { kind: "reception" as const, venue: event.reception } : null,
  ].filter((entry): entry is { kind: VenueKind; venue: InvitationVenue } => entry !== null);

  if (venues.length === 0) return null;

  return (
    <section id="ubicacion" className="bg-cream px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-4xl">
        <SectionHeading eyebrow="Cómo llegar" title="Ceremonia y festejo" />

        <div className={cn("mt-12 grid gap-4", venues.length > 1 && "sm:grid-cols-2")}>
          {venues.map(({ kind, venue }) => (
            <VenueCard key={kind} kind={kind} venue={venue} timezone={event.timezone} />
          ))}
        </div>
      </div>
    </section>
  );
}
