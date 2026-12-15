import { ImageResponse } from "next/og";
import { headers } from "next/headers";
import { formatShortDate } from "@/lib/format";
import { mapInvitationPayload } from "@/lib/guests/invitation";
import { getEventCopy } from "@/lib/templates/event-copy";
import { getClientIp, publicRateLimits, rateLimit } from "@/lib/security/rate-limit";
import { getPublicInvitation } from "./loader";

export const alt = "Invitación";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fallbackPalette = {
  background: "#f9f5ec",
  cream: "#fffdf8",
  accent: "#7d8768",
  accentDark: "#47513f",
  gold: "#b08d57",
  ink: "#2e2a25",
  muted: "#7b7268",
};

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const headerList = await headers();
  const ip = getClientIp(headerList);
  const limit = await rateLimit({
    key: `og:${ip}`,
    ...publicRateLimits.opengraph,
  });

  if (!limit.success) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: fallbackPalette.background,
            color: fallbackPalette.ink,
            fontSize: 40,
          }}
        >
          Invitación
        </div>
      ),
      { ...size },
    );
  }

  const payload = await getPublicInvitation(token);
  const mapped = payload ? mapInvitationPayload(payload) : null;

  const palette = mapped?.config.palette ?? fallbackPalette;
  const names = mapped?.config
    ? mapped.config.couple.secondName
      ? `${mapped.config.couple.firstName} & ${mapped.config.couple.secondName}`
      : mapped.config.couple.firstName
    : "Invitación";
  const eyebrow = mapped?.event
    ? getEventCopy(mapped.event.eventType).eyebrow
    : "Invitación";
  const dateLabel = mapped?.event
    ? formatShortDate(mapped.event.eventDate, mapped.event.timezone)
    : "";
  const city = mapped?.config.hero.city;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: palette.background,
          padding: 48,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: `2px solid ${palette.gold}`,
            borderRadius: 32,
            background: palette.cream,
            padding: 64,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 8,
              color: palette.accent,
            }}
          >
            {eyebrow.toUpperCase()}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 84,
              color: palette.ink,
              textAlign: "center",
              lineHeight: 1.05,
            }}
          >
            {names}
          </div>
          {dateLabel ? (
            <div
              style={{
                display: "flex",
                marginTop: 28,
                fontSize: 28,
                color: palette.muted,
              }}
            >
              {dateLabel}
            </div>
          ) : null}
          {city ? (
            <div
              style={{
                display: "flex",
                marginTop: 8,
                fontSize: 22,
                color: palette.muted,
              }}
            >
              {city}
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              marginTop: 40,
              fontSize: 18,
              letterSpacing: 6,
              color: palette.accentDark,
            }}
          >
            INVITACIÓN
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
