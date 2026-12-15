import { MapPin, PartyPopper, Church, CalendarClock } from "lucide-react";
import { formatTime } from "@/lib/format";
import type { InvitationEvent, InvitationVenue } from "@/lib/templates/types";
import { getEventCopy } from "@/lib/templates/event-copy";
import {
  sectionToneClass,
  type SectionTone,
} from "@/lib/templates/wedding-classic/section-tones";
import { cn } from "@/lib/utils";
import { ModernHeading } from "./ModernHeading";

function ModernVenue({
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
    <article className="overflow-hidden rounded-2xl border border-ink/10 bg-cream">
      <div className="flex items-stretch">
        <div className="flex w-28 shrink-0 flex-col items-center justify-center bg-sage-dark px-3 py-6 text-center text-cream sm:w-32">
          <Icon className="h-5 w-5 text-gold" />
          {venue.startsAt ? (
            <>
              <span className="mt-2 font-display text-2xl font-light">
                {formatTime(venue.startsAt, timezone)}
              </span>
              <span className="text-[0.55rem] uppercase tracking-[0.2em] text-cream/60">
                hrs
              </span>
            </>
          ) : (
            <CalendarClock className="mt-2 h-4 w-4 text-cream/50" />
          )}
        </div>

        <div className="flex-1 p-5 sm:p-6">
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-sage">
            {label}
          </p>
          <h3 className="mt-1 font-display text-xl font-light text-ink">
            {venue.name || label}
          </h3>

          {venue.address ? (
            <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-taupe">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
              {venue.address}
            </p>
          ) : null}

          {hasMapsUrl ? (
            <a
              href={venue.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-sage underline-offset-4 hover:underline"
            >
              Abrir en Google Maps
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function LocationModern({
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
      kind: "ceremony" | "reception";
      label: string;
      Icon: typeof MapPin;
      venue: InvitationVenue;
    } => entry !== null,
  );

  if (venues.length === 0) return null;

  return (
    <section id="ubicacion" className={cn("px-6 py-20 sm:py-28", sectionToneClass(tone))}>
      <div className="mx-auto max-w-4xl">
        <ModernHeading eyebrow="Cómo llegar" title={copy.locationTitle} />

        <div
          className={cn(
            "mt-10 grid gap-4",
            venues.length === 1 ? "mx-auto max-w-xl" : "sm:grid-cols-2",
          )}
        >
          {venues.map(({ kind, label, Icon, venue }) => (
            <ModernVenue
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
