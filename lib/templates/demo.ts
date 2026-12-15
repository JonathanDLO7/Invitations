import { getTemplateCatalogEntry, isTemplateKey } from "@/lib/templates/catalog";
import {
  champagnePalette,
  defaultPalette,
  verdePalette,
  type Palette,
} from "@/lib/templates/wedding-classic/palette";
import { createDefaultWeddingConfig } from "@/lib/templates/wedding-classic/defaults";
import type { InvitationEvent, InvitationGuest, TemplateInvitationProps } from "@/lib/templates/types";

const demoGuest: InvitationGuest = {
  id: "demo-guest",
  fullName: "Familia Ejemplo",
  passesGranted: 2,
  passesConfirmed: 0,
  rsvpStatus: "pending",
};

const paletteByTemplate: Record<string, Palette> = {
  "wedding-classic": defaultPalette,
  "event-generic": verdePalette,
  editorial: champagnePalette,
};

export type TemplateDemo = TemplateInvitationProps & {
  templateKey: string;
  name: string;
  description: string;
};

export function createTemplateDemo(templateKey: string): TemplateDemo | null {
  if (!isTemplateKey(templateKey)) return null;
  const entry = getTemplateCatalogEntry(templateKey);
  if (!entry) return null;

  const isQuinceDemo = templateKey === "event-generic";
  const city = "Ciudad de México";
  const base = isQuinceDemo
    ? createDefaultWeddingConfig("Valeria", city, "quince")
    : createDefaultWeddingConfig("Jonathan y Xitlalic", city, "wedding");
  const palette = paletteByTemplate[templateKey] ?? defaultPalette;

  const event: InvitationEvent = {
    id: "template-demo",
    title: isQuinceDemo ? "XV Años de Valeria" : "Boda de Jonathan y Xitlalic",
    eventDate: "2027-06-12T18:00:00-06:00",
    timezone: "America/Mexico_City",
    rsvpDeadline: "2027-05-31T23:59:00-06:00",
    eventType: isQuinceDemo ? "quince" : "wedding",
    ceremony: {
      name: "Parroquia de San Miguel",
      address: "Centro Histórico, Ciudad de México",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Parroquia+de+San+Miguel",
      startsAt: "2027-06-12T17:00:00-06:00",
    },
    reception: {
      name: "Salón Jardín Real",
      address: "Av. de los Jardines 120, Ciudad de México",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Salon+Jardin+Real",
      startsAt: "2027-06-12T19:30:00-06:00",
    },
  };

  const config = {
    ...base,
    couple: {
      ...base.couple,
      firstName: isQuinceDemo ? "Valeria" : "Jonathan",
      secondName: isQuinceDemo ? "" : "Xitlalic",
      monogram: isQuinceDemo ? "V" : "J & X",
      tagline: isQuinceDemo ? "¡Celebremos mis XV!" : "¡Nos casamos!",
    },
    hero: {
      ...base.hero,
      city,
      eyebrow: isQuinceDemo ? "Mis XV años" : "Nuestra boda",
      heroImageUrl: "/images/galeria-1.svg",
    },
    story: isQuinceDemo
      ? {
          title: "Mis XV",
          body: "Una noche para celebrar con la familia y los amigos que han estado en cada paso de mi historia.",
        }
      : {
          title: "Nuestra historia",
          body: "Nos conocimos entre pláticas que no queríamos terminar y, desde entonces, cada plan ha sido mejor juntos. Hoy queremos celebrar contigo el inicio de esta nueva etapa.",
        },
    gallery: [
      { src: "/images/galeria-1.svg", alt: "Recuerdo especial" },
      { src: "/images/galeria-2.svg", alt: "Un momento especial" },
      { src: "/images/galeria-3.svg", alt: "Celebración con seres queridos" },
    ],
    galleryLayout: "carousel" as const,
    itinerary: [
      {
        time: "17:00",
        title: isQuinceDemo ? "Misa de acción de gracias" : "Ceremonia",
        description: "Parroquia de San Miguel",
      },
      { time: "19:30", title: "Recepción", description: "Salón Jardín Real" },
      {
        time: "21:00",
        title: isQuinceDemo ? "Vals y celebración" : "Baile y celebración",
        description: "¡A disfrutar la noche!",
      },
    ],
    dressCode: {
      title: "Código de vestimenta",
      description: isQuinceDemo
        ? "Formal. Te pedimos evitar el color reservado para la festejada."
        : "Formal. Te pedimos evitar colores reservados para los festejados.",
    },
    gifts: [
      {
        label: "Mesa de regalos",
        url: "https://www.example.com/mesa-de-regalos",
        description: "Si deseas acompañarnos con un detalle, lo puedes hacer aquí.",
      },
    ],
    rsvp: {
      note: "Confirma tu asistencia antes del 31 de mayo.",
      contactName: isQuinceDemo ? "Valeria" : "Jonathan y Xitlalic",
      contactPhone: "+52 55 0000 0000",
    },
    palette,
    intro: {
      enabled: true,
      prompt: "Toca o desliza para abrir",
      sealText: isQuinceDemo ? "V" : "J & X",
    },
    sections: {
      countdown: true,
      story: true,
      verse: true,
      gallery: true,
      itinerary: true,
      dressCode: true,
      gifts: true,
      location: true,
      rsvp: true,
    },
  };

  return {
    templateKey,
    name: entry.name,
    description: entry.description,
    event,
    guest: demoGuest,
    config,
    token: "template-demo",
    demo: true,
    preview: true,
  };
}
