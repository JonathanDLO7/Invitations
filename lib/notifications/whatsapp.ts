export function normalizePhone(phone: string, defaultCountry = "52") {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `${defaultCountry}${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string) {
  const number = normalizePhone(phone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function buildInvitationWhatsAppMessage({
  guestName,
  couple,
  link,
}: {
  guestName: string;
  couple: string;
  link: string;
}) {
  return `Hola ${guestName}, te compartimos la invitación de ${couple}: ${link}`;
}

export function buildReminderWhatsAppMessage({
  guestName,
  couple,
  link,
}: {
  guestName: string;
  couple: string;
  link: string;
}) {
  return `Hola ${guestName}, te recordamos confirmar tu asistencia a la boda de ${couple}: ${link}`;
}
