import type { CSSProperties } from "react";
import type { TemplateInvitationProps } from "@/lib/templates/types";
import { capitalize, formatEventDate } from "@/lib/format";
import { paletteToCssVars, toneSurfaces } from "@/lib/templates/wedding-classic/palette";
import { resolveMonogram } from "@/lib/templates/wedding-classic/monogram";
import {
  resolveSectionTones,
  type ContentSectionKey,
} from "@/lib/templates/wedding-classic/section-tones";
import { EnvelopeIntro } from "@/components/invitation/envelope-intro";
import { Countdown } from "@/components/invitation/sections/Countdown";
import { Gallery } from "@/components/invitation/sections/Gallery";
import { Rsvp } from "@/components/invitation/sections/Rsvp";
import { LiveRsvp } from "@/components/invitation/sections/live-rsvp";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { getEventCopy } from "@/lib/templates/event-copy";
import { GenericHero } from "./GenericHero";
import { StoryModern } from "./sections/StoryModern";
import { VerseModern } from "./sections/VerseModern";
import { ItineraryModern } from "./sections/ItineraryModern";
import { DressCodeModern } from "./sections/DressCodeModern";
import { GiftsModern } from "./sections/GiftsModern";
import { LocationModern } from "./sections/LocationModern";
import { FooterModern } from "./sections/FooterModern";
import { modernToneScheme } from "./modern-tones";

export function GenericInvitation({
  event,
  guest,
  config,
  token,
  demo = false,
  preview = false,
  rsvpAction,
  deadlinePassed = false,
}: TemplateInvitationProps) {
  const { sections } = config;
  const date = formatEventDate(event.eventDate, event.timezone);
  const dateLabel = `${capitalize(date.weekday)} ${date.day} de ${date.month} de ${date.year}`;
  const names = config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;
  const monogramText = resolveMonogram(config.couple);
  const sealText = config.intro.sealText?.trim() || monogramText;
  const eyebrow = config.hero.eyebrow?.trim() || getEventCopy(event.eventType).eyebrow;
  const music =
    config.music.enabled && config.music.url
      ? { src: config.music.url, title: config.music.title }
      : null;

  const hasValidGifts = config.gifts.some((gift) => gift.url.startsWith("https://"));
  const visibleSectionKeys: ContentSectionKey[] = [];

  if (sections.countdown) visibleSectionKeys.push("countdown");
  if (sections.verse && config.verse) visibleSectionKeys.push("verse");
  if (sections.story && config.story) visibleSectionKeys.push("story");
  if (sections.gallery && config.gallery.length > 0) visibleSectionKeys.push("gallery");
  if (sections.itinerary && config.itinerary.length > 0) {
    visibleSectionKeys.push("itinerary");
  }
  if (sections.location && (event.ceremony || event.reception)) {
    visibleSectionKeys.push("location");
  }
  if (sections.dressCode && config.dressCode) visibleSectionKeys.push("dressCode");
  if (sections.gifts && hasValidGifts) visibleSectionKeys.push("gifts");
  if (sections.rsvp) visibleSectionKeys.push("rsvp");

  const sectionTones = resolveSectionTones(
    visibleSectionKeys,
    toneSurfaces(config.palette),
    "base",
    modernToneScheme,
  );

  const content = (
    <>
      <GenericHero event={event} config={config} />

      {sections.countdown ? (
        <section
          id="cuenta-regresiva"
          className="bg-sage-dark px-6 py-16 text-cream sm:px-10 sm:py-20 lg:px-16"
        >
          <div className="mx-auto grid max-w-6xl items-center gap-10 sm:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-gold">
                <span className="h-1.5 w-6 bg-gold" aria-hidden />
                Cuenta regresiva
              </p>
              <p className="mt-4 font-display text-4xl font-light leading-tight sm:text-5xl">
                {dateLabel}
              </p>
              <p className="mt-2 text-sm text-cream/60">{config.hero.city}</p>
            </div>
            <Countdown targetDate={event.eventDate} variant="modern" />
          </div>
        </section>
      ) : null}

      {sections.verse && config.verse ? (
        <VerseModern
          text={config.verse.text}
          reference={config.verse.reference}
          tone={sectionTones.verse}
        />
      ) : null}

      {sections.story && config.story ? (
        <StoryModern
          title={config.story.title}
          body={config.story.body}
          tone={sectionTones.story}
        />
      ) : null}

      {sections.gallery && config.gallery.length > 0 ? (
        <Gallery
          images={config.gallery}
          tone={sectionTones.gallery}
          layout={config.galleryLayout}
          variant="modern"
        />
      ) : null}

      {sections.itinerary && config.itinerary.length > 0 ? (
        <ItineraryModern items={config.itinerary} tone={sectionTones.itinerary} />
      ) : null}

      {sections.location && (event.ceremony || event.reception) ? (
        <LocationModern event={event} tone={sectionTones.location} />
      ) : null}

      {sections.dressCode && config.dressCode ? (
        <DressCodeModern
          title={config.dressCode.title}
          description={config.dressCode.description}
          tone={sectionTones.dressCode}
        />
      ) : null}

      {sections.gifts && config.gifts.length > 0 ? (
        <GiftsModern gifts={config.gifts} tone={sectionTones.gifts} />
      ) : null}

      {sections.rsvp ? (
        rsvpAction ? (
          <LiveRsvp
            guest={guest}
            deadline={event.rsvpDeadline}
            timezone={event.timezone}
            note={config.rsvp.note}
            contact={{
              name: config.rsvp.contactName,
              phone: config.rsvp.contactPhone,
            }}
            deadlinePassed={deadlinePassed}
            action={rsvpAction}
            tone={sectionTones.rsvp}
            variant="modern"
          />
        ) : (
          <Rsvp
            token={token}
            guest={guest}
            deadline={event.rsvpDeadline}
            timezone={event.timezone}
            note={config.rsvp.note}
            contact={{
              name: config.rsvp.contactName,
              phone: config.rsvp.contactPhone,
            }}
            demo={demo}
            preview={preview}
            tone={sectionTones.rsvp}
            variant="modern"
          />
        )
      ) : null}

      <FooterModern event={event} config={config} />
    </>
  );

  return (
    <main style={paletteToCssVars(config.palette) as CSSProperties}>
      {music ? <MusicPlayer src={music.src} title={music.title} /> : null}

      {config.intro.enabled ? (
        <EnvelopeIntro
          prompt={config.intro.prompt}
          sealText={sealText}
          eyebrow={eyebrow}
          names={names}
          dateLabel={dateLabel}
          monogramStyle={config.couple.monogramStyle}
        >
          {content}
        </EnvelopeIntro>
      ) : (
        content
      )}
    </main>
  );
}
