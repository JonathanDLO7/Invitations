import { describe, expect, it } from "vitest";
import {
  buildInvitationWhatsAppMessage,
  buildWhatsAppUrl,
  normalizePhone,
} from "@/lib/notifications/whatsapp";

describe("WhatsApp click-to-chat", () => {
  it("normaliza teléfonos de 10 dígitos con lada de México", () => {
    expect(normalizePhone("656 123 4567")).toBe("526561234567");
    expect(normalizePhone("+52 656 123 4567")).toBe("526561234567");
  });

  it("construye un link wa.me codificado", () => {
    const url = buildWhatsAppUrl("6561234567", "Hola & bienvenido");
    expect(url).toBe("https://wa.me/526561234567?text=Hola%20%26%20bienvenido");
  });

  it("devuelve null sin teléfono", () => {
    expect(buildWhatsAppUrl("", "Hola")).toBeNull();
  });

  it("incluye nombre y link en el mensaje", () => {
    const message = buildInvitationWhatsAppMessage({
      guestName: "Ana",
      couple: "Jonathan & Xitlalic",
      link: "https://example.com/i/token",
    });
    expect(message).toContain("Ana");
    expect(message).toContain("Jonathan & Xitlalic");
    expect(message).toContain("https://example.com/i/token");
  });
});
