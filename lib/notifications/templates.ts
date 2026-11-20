import { formatShortDate } from "@/lib/format";
import { getEventCopy, getEventPhrase } from "@/lib/templates/event-copy";
import type { InvitationEvent, InvitationGuest } from "@/lib/templates/types";
import type { WeddingConfig } from "@/lib/templates/wedding-classic/schema";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function coupleLabel(config: WeddingConfig) {
  return config.couple.secondName
    ? `${config.couple.firstName} & ${config.couple.secondName}`
    : config.couple.firstName;
}

function emailShell({
  config,
  title,
  guestName,
  body,
  link,
  cta,
  dateLabel,
}: {
  config: WeddingConfig;
  title: string;
  guestName: string;
  body: string;
  link: string;
  cta: string;
  dateLabel: string;
}) {
  const palette = config.palette;
  const names = coupleLabel(config);

  return `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:0;background:${palette.background};font-family:Arial,Helvetica,sans-serif;color:${palette.ink};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${palette.background};padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${palette.cream};border:1px solid ${palette.gold};border-radius:24px;overflow:hidden;">
            <tr>
              <td style="padding:40px 32px;text-align:center;">
                <p style="margin:0 0 12px;color:${palette.accent};font-size:11px;letter-spacing:3px;text-transform:uppercase;">${escapeHtml(title)}</p>
                <h1 style="margin:0;color:${palette.ink};font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:400;line-height:1.1;">${escapeHtml(names)}</h1>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px auto 0;border:1px solid ${palette.gold};border-radius:16px;background:${palette.background};">
                  <tr>
                    <td style="padding:14px 26px;text-align:center;">
                      <p style="margin:0;color:${palette.accent};font-size:10px;letter-spacing:2px;text-transform:uppercase;">Invitación personal para</p>
                      <p style="margin:6px 0 0;color:${palette.ink};font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.2;">${escapeHtml(guestName)}</p>
                    </td>
                  </tr>
                </table>
                <p style="margin:20px 0 0;color:${palette.muted};font-size:14px;line-height:1.6;">${escapeHtml(body)}</p>
                <p style="margin:22px 0 0;color:${palette.ink};font-size:14px;">${escapeHtml(dateLabel)}</p>
                <a href="${escapeHtml(link)}" style="display:inline-block;margin-top:24px;padding:14px 24px;border-radius:999px;background:${palette.accentDark};color:${palette.cream};font-size:11px;letter-spacing:2px;text-transform:uppercase;text-decoration:none;">${escapeHtml(cta)}</a>
                <p style="margin:24px 0 0;color:${palette.muted};font-size:11px;word-break:break-all;">${escapeHtml(link)}</p>
              </td>
            </tr>
          </table>
          <p style="margin:16px 0 0;color:${palette.muted};font-size:11px;">Enviado desde Invitaciones</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderInvitationEmail({
  event,
  guest,
  config,
  link,
}: {
  event: InvitationEvent;
  guest: InvitationGuest;
  config: WeddingConfig;
  link: string;
}) {
  const names = coupleLabel(config);
  const phrase = getEventPhrase(event.eventType, names);
  return {
    subject: `Invitación a ${phrase}`,
    html: emailShell({
      config,
      title: getEventCopy(event.eventType).eyebrow,
      guestName: guest.fullName,
      body: `Nos encantará compartir contigo ${phrase} el ${formatShortDate(event.eventDate, event.timezone)}. Confirma tu asistencia y el número de pases desde tu invitación.`,
      link,
      cta: "Ver mi invitación",
      dateLabel: formatShortDate(event.eventDate, event.timezone),
    }),
  };
}

export function renderReminderEmail({
  event,
  guest,
  config,
  link,
}: {
  event: InvitationEvent;
  guest: InvitationGuest;
  config: WeddingConfig;
  link: string;
}) {
  const names = coupleLabel(config);
  const phrase = getEventPhrase(event.eventType, names);
  return {
    subject: `Recordatorio: confirma tu asistencia a ${phrase}`,
    html: emailShell({
      config,
      title: "Recordatorio",
      guestName: guest.fullName,
      body: `Aún no hemos recibido tu confirmación para ${phrase}. La fecha límite es el ${formatShortDate(event.rsvpDeadline, event.timezone)}.`,
      link,
      cta: "Confirmar asistencia",
      dateLabel: formatShortDate(event.eventDate, event.timezone),
    }),
  };
}
