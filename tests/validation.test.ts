import { describe, expect, it } from "vitest";
import { clientFormSchema } from "@/lib/validation/client";
import { eventFormSchema } from "@/lib/validation/event";

const baseEvent = {
  client_id: "34cfab63-c610-4631-9ff4-85c9ea509cf9",
  title: "Boda de Jonathan y Xitlalic",
  host_names: "Jonathan y Xitlalic",
  event_type: "wedding",
  status: "draft",
  event_date: "2027-10-02T23:00:00.000Z",
  timezone: "America/Ciudad_Juarez",
  rsvp_deadline: "2027-09-02T23:59:00.000Z",
  template_key: "wedding-classic",
};

describe("clientFormSchema", () => {
  it("acepta un cliente válido y convierte campos vacíos", () => {
    const result = clientFormSchema.safeParse({
      name: "Jonathan y Xitlalic",
      email: "contacto@correo.com",
      phone: "",
      company: "",
      notes: "",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBeUndefined();
      expect(result.data.email).toBe("contacto@correo.com");
    }
  });

  it("rechaza email inválido", () => {
    const result = clientFormSchema.safeParse({ name: "Cliente", email: "no-es-email" });
    expect(result.success).toBe(false);
  });
});

describe("eventFormSchema", () => {
  it("acepta un evento válido", () => {
    expect(eventFormSchema.safeParse(baseEvent).success).toBe(true);
  });

  it("rechaza un deadline posterior al evento", () => {
    const result = eventFormSchema.safeParse({
      ...baseEvent,
      rsvp_deadline: "2027-11-01T00:00:00.000Z",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza URLs de mapas sin https", () => {
    const result = eventFormSchema.safeParse({
      ...baseEvent,
      ceremony_maps_url: "http://maps.google.com",
    });
    expect(result.success).toBe(false);
  });
});
