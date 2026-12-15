import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { decryptGuestToken } from "@/lib/guests/token-crypto";
import { buildInvitationUrl } from "@/lib/guests/tokens";
import {
  buildInvitationWhatsAppMessage,
  buildReminderWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/lib/notifications/whatsapp";
import { SendGuestEmailButton } from "../notifications/send-guest-email-button";
import { AdoptGuestLinkForm } from "./adopt-guest-link-form";

type ShareGuest = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  token_encrypted: string | null;
};

export function GuestShareCard({
  eventId,
  coupleLabel,
  guest,
  canEmail,
}: {
  eventId: string;
  coupleLabel: string;
  guest: ShareGuest;
  canEmail: boolean;
}) {
  let link: string | null = null;
  if (guest.token_encrypted) {
    try {
      link = buildInvitationUrl(decryptGuestToken(guest.token_encrypted));
    } catch {
      link = null;
    }
  }

  const whatsappInvite =
    link && guest.phone
      ? buildWhatsAppUrl(
          guest.phone,
          buildInvitationWhatsAppMessage({
            guestName: guest.full_name,
            couple: coupleLabel,
            link,
          }),
        )
      : null;

  const whatsappReminder =
    link && guest.phone
      ? buildWhatsAppUrl(
          guest.phone,
          buildReminderWhatsAppMessage({
            guestName: guest.full_name,
            couple: coupleLabel,
            link,
          }),
        )
      : null;

  return (
    <div className="min-w-0 space-y-3 rounded-2xl border border-admin-border/80 bg-white p-4 shadow-[0_1px_2px_rgba(23,32,26,0.03)] sm:p-5">
      <p className="text-[0.6rem] font-medium uppercase tracking-[0.28em] text-sage-dark">
        Compartir y notificar
      </p>

      {!link ? (
        <div className="space-y-3 rounded-xl border border-admin-border bg-admin-bg p-3">
          <p className="text-xs leading-relaxed text-admin-muted">
            Este invitado aún no tiene un link cifrado para reenviar. Pega el link actual que ya
            compartiste o genera uno nuevo. Si generas uno nuevo, el anterior dejará de funcionar.
          </p>
          <AdoptGuestLinkForm eventId={eventId} guestId={guest.id} />
        </div>
      ) : null}

      {whatsappInvite ? (
        <div className="grid gap-2 sm:flex sm:flex-wrap">
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <a href={whatsappInvite} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" />
              Compartir por WhatsApp
            </a>
          </Button>
          {whatsappReminder ? (
            <Button asChild variant="ghost" className="w-full sm:w-auto">
              <a href={whatsappReminder} target="_blank" rel="noopener noreferrer">
                Recordar por WhatsApp
              </a>
            </Button>
          ) : null}
        </div>
      ) : link && !guest.phone ? (
        <p className="text-xs text-admin-muted">Sin teléfono registrado para WhatsApp.</p>
      ) : null}

      {canEmail ? (
        guest.email && link ? (
          <SendGuestEmailButton eventId={eventId} guestId={guest.id} />
        ) : (
          <p className="text-xs text-admin-muted">
            {!guest.email
              ? "Sin correo registrado para envío por email."
              : "Regenera el enlace para habilitar el envío por email."}
          </p>
        )
      ) : null}

      <p className="text-[0.65rem] leading-relaxed text-admin-muted">
        WhatsApp abre la app con el mensaje preparado; el envío es manual. El email usa la cola
        de notificaciones.
      </p>
    </div>
  );
}
