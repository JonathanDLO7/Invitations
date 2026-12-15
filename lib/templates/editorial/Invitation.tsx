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
import { Gallery } from "@/components/invitation/sections/Gallery";
import { Rsvp } from "@/components/invitation/sections/Rsvp";
import { LiveRsvp } from "@/components/invitation/sections/live-rsvp";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { getEventCopy } from "@/lib/templates/event-copy";
import { EditorialHero } from "./EditorialHero";
import { EditorialCountdown } from "./sections/EditorialCountdown";
import { EditorialStory } from "./sections/EditorialStory";
import { EditorialVerse } from "./sections/EditorialVerse";
import { EditorialItinerary } from "./sections/EditorialItinerary";
import { EditorialDressCode } from "./sections/EditorialDressCode";
import { EditorialGifts } from "./sections/EditorialGifts";
import { EditorialLocation } from "./sections/EditorialLocation";
import { EditorialFooter } from "./sections/EditorialFooter";
import { editorialToneScheme } from "./tones";

export function EditorialInvitation({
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
  if (sections.story && config.story) visibleSectionKeys.push("story");
  if (sections.verse && config.verse) visibleSectionKeys.push("verse");
  if (sections.gallery && config.gallery.length > 0) visibleSectionKeys.push("gallery");
  if (sections.itinerary && config.itinerary.length > 0) visibleSectionKeys.push("itinerary");
  if (sections.dressCode && config.dressCode) visibleSectionKeys.push("dressCode");
  if (sections.gifts && hasValidGifts) visibleSectionKeys.push("gifts");
  if (sections.location && (event.ceremony || event.reception)) visibleSectionKeys.push("location");
  if (sections.rsvp) visibleSectionKeys.push("rsvp");

  const sectionTones = resolveSectionTones(
    visibleSectionKeys,
    toneSurfaces(config.palette),
    "base",
    editorialToneScheme,
  );

  const content = (
    <>
      <EditorialHero event={event} config={config} />

      {sections.countdown ? (
        <EditorialCountdown
          targetDate={event.eventDate}
          dateLabel={dateLabel}
          city={config.hero.city}
          tone={sectionTones.countdown}
        />
      ) : null}

      {sections.story && config.story ? (
        <EditorialStory
          title={config.story.title}
          body={config.story.body}
          tone={sectionTones.story}
        />
      ) : null}

      {sections.verse && config.verse ? (
        <EditorialVerse
          text={config.verse.text}
          reference={config.verse.reference}
          tone={sectionTones.verse}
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
        <EditorialItinerary items={config.itinerary} tone={sectionTones.itinerary} />
      ) : null}

      {sections.dressCode && config.dressCode ? (
        <EditorialDressCode
          title={config.dressCode.title}
          description={config.dressCode.description}
          tone={sectionTones.dressCode}
        />
      ) : null}

      {sections.gifts && config.gifts.length > 0 ? (
        <EditorialGifts gifts={config.gifts} tone={sectionTones.gifts} />
      ) : null}

      {sections.location && (event.ceremony || event.reception) ? (
        <EditorialLocation event={event} tone={sectionTones.location} />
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

      <EditorialFooter event={event} config={config} />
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
