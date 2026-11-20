import { describe, expect, it } from "vitest";
import {
  renderInvitationEmail,
  renderReminderEmail,
} from "@/lib/notifications/templates";
import { getEventPhrase } from "@/lib/templates/event-copy";
import type { InvitationEvent, InvitationGuest } from "@/lib/templates/types";
import { createDefaultWeddingConfig } from "@/lib/templates/wedding-classic/defaults";

const event: InvitationEvent = {
  id: "00000000-0000-0000-0000-000000000000",
  title: "Boda de Jonathan y Xitlalic",
  eventDate: "2027-10-02T17:00:00-06:00",
  timezone: "America/Ciudad_Juarez",
  rsvpDeadline: "2027-09-01T23:59:00-06:00",
  eventType: "wedding",
};

const guest: InvitationGuest = {
  id: "00000000-0000-0000-0000-000000000001",
  fullName: "Familia Ortiz",
  passesGranted: 2,
  passesConfirmed: 0,
  rsvpStatus: "pending",
};

function configFor(
  hostNames: string,
  eventType: InvitationEvent["eventType"] = "wedding",
) {
  return createDefaultWeddingConfig(hostNames, "Cd. Juárez", eventType);
}

describe("getEventPhrase", () => {
  it("arma la frase según el tipo de evento", () => {
    expect(getEventPhrase("wedding", "Jonathan & Xitlalic")).toBe(
      "la boda de Jonathan & Xitlalic",
    );
    expect(getEventPhrase("quince", "Xitlalic")).toBe("los XV años de Xitlalic");
    expect(getEventPhrase("birthday", "Xitlalic")).toBe(
      "el cumpleaños de Xitlalic",
    );
    expect(getEventPhrase("corporate", "Acme")).toBe("el evento de Acme");
    expect(getEventPhrase("other", "La familia")).toBe(
      "el festejo de La familia",
    );
    expect(getEventPhrase(undefined, "La familia")).toBe(
      "el festejo de La familia",
    );
  });
});

describe("renderInvitationEmail", () => {
  it("usa la frase de boda, el asunto y el badge del invitado", () => {
    const email = renderInvitationEmail({
      event,
      guest,
      config: configFor("Jonathan y Xitlalic"),
      link: "https://example.com/i/token",
    });

    expect(email.subject).toBe("Invitación a la boda de Jonathan & Xitlalic");
    expect(email.html).toContain("la boda de Jonathan &amp; Xitlalic");
    expect(email.html).toContain("Invitación personal para");
    expect(email.html).toContain("Familia Ortiz");
    expect(email.html).not.toContain("Boda de Jonathan y Xitlalic");
  });

  it("adapta el correo a XV años sin mencionar boda", () => {
    const email = renderInvitationEmail({
      event: { ...event, eventType: "quince", title: "XV de Xitlalic" },
      guest,
      config: configFor("Xitlalic", "quince"),
      link: "https://example.com/i/token",
    });

    expect(email.subject).toBe("Invitación a los XV años de Xitlalic");
    expect(email.html).toContain("los XV años de Xitlalic");
    expect(email.html).toContain("Mis XV años");
    expect(email.html).not.toContain("la boda");
  });

  it("escapa el nombre del invitado", () => {
    const email = renderInvitationEmail({
      event,
      guest: { ...guest, fullName: "Ana <Luis>" },
      config: configFor("Jonathan y Xitlalic"),
      link: "https://example.com/i/token",
    });

    expect(email.html).toContain("Ana &lt;Luis&gt;");
    expect(email.html).not.toContain("Ana <Luis>");
  });
});

describe("renderReminderEmail", () => {
  it("menciona la frase del evento y al invitado", () => {
    const email = renderReminderEmail({
      event,
      guest,
      config: configFor("Jonathan y Xitlalic"),
      link: "https://example.com/i/token",
    });

    expect(email.subject).toBe(
      "Recordatorio: confirma tu asistencia a la boda de Jonathan & Xitlalic",
    );
    expect(email.html).toContain("la boda de Jonathan &amp; Xitlalic");
    expect(email.html).toContain("Familia Ortiz");
  });
});
