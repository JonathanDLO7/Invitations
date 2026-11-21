import type { CSSProperties } from "react";
import type { InvitationEvent, InvitationGuest } from "@/lib/templates/types";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";
import { capitalize, formatEventDate } from "@/lib/format";
import { paletteToCssVars, toneSurfaces } from "@/lib/templates/wedding-classic/palette";
import { resolveMonogram } from "@/lib/templates/wedding-classic/monogram";
import {
  resolveSectionTones,
  type ContentSectionKey,
} from "@/lib/templates/wedding-classic/section-tones";
import { SectionHeading } from "@/components/invitation/SectionHeading";
import { EnvelopeIntro } from "@/components/invitation/envelope-intro";
import { Hero } from "@/components/invitation/sections/Hero";
import { Countdown } from "@/components/invitation/sections/Countdown";
import { Story } from "@/components/invitation/sections/Story";
import { Verse } from "@/components/invitation/sections/Verse";
import { Gallery } from "@/components/invitation/sections/Gallery";
import { Itinerary } from "@/components/invitation/sections/Itinerary";
import { DressCode } from "@/components/invitation/sections/DressCode";
import { GiftTables } from "@/components/invitation/sections/GiftTables";
import { Location } from "@/components/invitation/sections/Location";
import { Rsvp } from "@/components/invitation/sections/Rsvp";
import { LiveRsvp } from "@/components/invitation/sections/live-rsvp";
import { Footer } from "@/components/invitation/sections/Footer";
import { MusicPlayer } from "@/components/invitation/MusicPlayer";
import { getEventCopy } from "@/lib/templates/event-copy";
import type { LiveRsvpState } from "@/lib/guests/rsvp-state";

type WeddingInvitationProps = {
  event: InvitationEvent;
  guest: InvitationGuest;
  config: WeddingConfig;
  token: string;
  demo?: boolean;
  preview?: boolean;
  rsvpAction?: (state: LiveRsvpState, formData: FormData) => Promise<LiveRsvpState>;
  deadlinePassed?: boolean;
};

export function WeddingInvitation({
  event,
  guest,
  config,
  token,
  demo = false,
  preview = false,
  rsvpAction,
  deadlinePassed = false,
}: WeddingInvitationProps) {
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
  if (sections.itinerary && config.itinerary.length > 0) {
    visibleSectionKeys.push("itinerary");
  }
  if (sections.dressCode && config.dressCode) visibleSectionKeys.push("dressCode");
  if (sections.gifts && hasValidGifts) visibleSectionKeys.push("gifts");
  if (sections.location && (event.ceremony || event.reception)) {
    visibleSectionKeys.push("location");
  }
  if (sections.rsvp) visibleSectionKeys.push("rsvp");

  const sectionTones = resolveSectionTones(visibleSectionKeys, toneSurfaces(config.palette));

  const content = (
    <>
      <Hero event={event} config={config} />

      {sections.countdown ? (
        <section id="cuenta-regresiva" className="bg-sage-dark px-6 py-20 text-center sm:py-24">
          <div className="mx-auto max-w-2xl">
            <SectionHeading
              eyebrow="Cuenta regresiva"
              title="Falta poco"
              tone="light"
              description="Cada día nos acerca a celebrar juntos."
            />
            <Countdown targetDate={event.eventDate} />
          </div>
        </section>
      ) : null}

      {sections.story && config.story ? (
        <Story title={config.story.title} body={config.story.body} tone={sectionTones.story} />
      ) : null}

      {sections.verse && config.verse ? (
        <Verse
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
        />
      ) : null}

      {sections.itinerary && config.itinerary.length > 0 ? (
        <Itinerary items={config.itinerary} tone={sectionTones.itinerary} />
      ) : null}

      {sections.dressCode && config.dressCode ? (
        <DressCode
          title={config.dressCode.title}
          description={config.dressCode.description}
          tone={sectionTones.dressCode}
        />
      ) : null}

      {sections.gifts && config.gifts.length > 0 ? (
        <GiftTables gifts={config.gifts} tone={sectionTones.gifts} />
      ) : null}

      {sections.location && (event.ceremony || event.reception) ? (
        <Location event={event} tone={sectionTones.location} />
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
          />
        )
      ) : null}

      <Footer event={event} config={config} />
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
