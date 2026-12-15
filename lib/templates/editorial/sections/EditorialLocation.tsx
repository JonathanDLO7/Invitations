import { ArrowUpRight, CalendarClock, Church, MapPin, PartyPopper } from "lucide-react";
import { formatTime } from "@/lib/format";
import type { InvitationEvent, InvitationVenue } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { cn } from "@/lib/utils";
import { EditorialHeading } from "../EditorialHeading";

function EditorialVenue({
  label,
  Icon,
  venue,
  timezone,
}: {
  label: string;
  Icon: typeof MapPin;
  venue: InvitationVenue;
  timezone: string;
}) {
  const hasMapsUrl = venue.mapsUrl.startsWith("https://");

  return (
    <article className="relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sand text-gold">
          <Icon className="h-5 w-5" />
        </span>
        {venue.startsAt ? (
          <div className="text-right">
            <p className="flex items-center justify-end gap-1.5 font-display text-2xl font-light leading-none text-ink">
              <CalendarClock className="h-4 w-4 text-gold" />
              {formatTime(venue.startsAt, timezone)}
            </p>
            <p className="mt-1 text-[0.55rem] font-semibold uppercase tracking-[0.24em] text-[var(--color-muted)]">
              hrs
            </p>
          </div>
        ) : null}
      </div>

      <p className="mt-5 text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-sage-dark">
        {label}
      </p>
      <h3 className="mt-1.5 font-display text-[1.7rem] font-light leading-tight text-ink">
        {venue.name || label}
      </h3>

      {venue.address ? (
        <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-[var(--color-muted)]">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          {venue.address}
        </p>
      ) : null}

      {hasMapsUrl ? (
        <a
          href={venue.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-gold/45 px-5 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-ink transition hover:bg-gold hover:text-cream sm:min-h-10"
        >
          Abrir en Google Maps
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      ) : null}
    </article>
  );
}

export function EditorialLocation({
  event,
  tone = "base",
}: {
  event: InvitationEvent;
  tone?: SectionTone;
}) {
  const copy = getEventCopy(event.eventType);
  const ceremonyIcon =
    event.eventType === "wedding" || event.eventType === "quince" ? Church : MapPin;

  const venues = [
    event.ceremony
      ? { kind: "ceremony", label: copy.ceremonyLabel, Icon: ceremonyIcon, venue: event.ceremony }
      : null,
    event.reception
      ? { kind: "reception", label: copy.receptionLabel, Icon: PartyPopper, venue: event.reception }
      : null,
  ].filter(
    (
      entry,
    ): entry is {
      kind: "ceremony" | "reception";
      label: string;
      Icon: typeof MapPin;
      venue: InvitationVenue;
    } => entry !== null,
  );

  if (venues.length === 0) return null;

  return (
    <section id="ubicacion" className={cn("px-5 py-20 sm:px-8 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-4xl">
        <EditorialHeading
          eyebrow="Cómo llegar"
          title={copy.locationTitle}
          description="Te esperamos en cada momento de esta celebración."
        />
        <div className={cn("mt-10 grid gap-4", venues.length === 1 ? "mx-auto max-w-xl" : "sm:grid-cols-2")}>
          {venues.map(({ kind, label, Icon, venue }) => (
            <EditorialVenue
              key={kind}
              label={label}
              Icon={Icon}
              venue={venue}
              timezone={event.timezone}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
