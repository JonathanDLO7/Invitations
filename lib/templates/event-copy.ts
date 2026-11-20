export const invitationEventTypes = [
  "wedding",
  "quince",
  "birthday",
  "corporate",
  "other",
] as const;

export type InvitationEventType = (typeof invitationEventTypes)[number];

type EventCopy = {
  eyebrow: string;
  tagline: string;
  locationTitle: string;
  ceremonyLabel: string;
  receptionLabel: string;
  closing: string;
};

const copies: Record<InvitationEventType, EventCopy> = {
  wedding: {
    eyebrow: "Nuestra boda",
    tagline: "¡Nos casamos!",
    locationTitle: "Ceremonia y festejo",
    ceremonyLabel: "Ceremonia",
    receptionLabel: "Festejo",
    closing: "Con cariño,",
  },
  quince: {
    eyebrow: "Mis XV años",
    tagline: "¡Celebremos mis XV!",
    locationTitle: "Misa y festejo",
    ceremonyLabel: "Misa",
    receptionLabel: "Festejo",
    closing: "Con cariño,",
  },
  birthday: {
    eyebrow: "Mi cumpleaños",
    tagline: "¡Celebremos juntos!",
    locationTitle: "Ubicaciones",
    ceremonyLabel: "Lugar",
    receptionLabel: "Festejo",
    closing: "Con cariño,",
  },
  corporate: {
    eyebrow: "Nuestro evento",
    tagline: "Acompáñanos",
    locationTitle: "Ubicaciones",
    ceremonyLabel: "Sede",
    receptionLabel: "Recepción",
    closing: "Con gusto,",
  },
  other: {
    eyebrow: "Nuestra celebración",
    tagline: "¡Celebremos juntos!",
    locationTitle: "Ubicaciones",
    ceremonyLabel: "Ubicación",
    receptionLabel: "Recepción",
    closing: "Con cariño,",
  },
};

export function isInvitationEventType(value: string | null | undefined): value is InvitationEventType {
  return invitationEventTypes.includes(value as InvitationEventType);
}

export function getEventCopy(eventType?: string | null): EventCopy {
  return copies[isInvitationEventType(eventType) ? eventType : "other"];
}

export function getEventPhrase(
  eventType: string | null | undefined,
  names: string,
): string {
  const recipients = names.trim();

  switch (eventType) {
    case "wedding":
      return `la boda de ${recipients}`;
    case "quince":
      return `los XV años de ${recipients}`;
    case "birthday":
      return `el cumpleaños de ${recipients}`;
    case "corporate":
      return `el evento de ${recipients}`;
    default:
      return `el festejo de ${recipients}`;
  }
}
