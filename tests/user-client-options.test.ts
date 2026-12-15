import { describe, expect, it } from "vitest";
import {
  isDemoClientName,
  pickDefaultClientId,
  sortClientOptions,
  type ClientOption,
} from "@/lib/users/client-options";

const base: Omit<ClientOption, "id" | "name"> = {
  eventCount: 0,
  hasWedding: false,
  hasActiveEvent: false,
};

describe("user client assignment options", () => {
  it("detects demo clients", () => {
    expect(isDemoClientName("Demo · Familia Valeria")).toBe(true);
    expect(isDemoClientName("Demo XV")).toBe(true);
    expect(isDemoClientName("Jonathan y Xitlalic")).toBe(false);
  });

  it("sorts demo clients last and wedding clients first", () => {
    const sorted = sortClientOptions([
      { ...base, id: "demo", name: "Demo · Familia Valeria", eventCount: 1, hasActiveEvent: true },
      { ...base, id: "otro", name: "Ana Pérez", eventCount: 1 },
      { ...base, id: "boda", name: "Jonathan y Xitlalic", eventCount: 1, hasWedding: true },
    ]);

    expect(sorted.map((client) => client.id)).toEqual(["boda", "otro", "demo"]);
  });

  it("picks the wedding client by default for unlinked users", () => {
    const clients = sortClientOptions([
      { ...base, id: "demo", name: "Demo · Familia Valeria", eventCount: 1 },
      { ...base, id: "otro", name: "Ana Pérez", eventCount: 1 },
      { ...base, id: "boda", name: "Jonathan y Xitlalic", eventCount: 1, hasWedding: true },
    ]);

    expect(pickDefaultClientId(clients)).toBe("boda");
  });

  it("keeps the currently linked client as selected", () => {
    const clients = sortClientOptions([
      { ...base, id: "demo", name: "Demo · Familia Valeria", eventCount: 1 },
      { ...base, id: "boda", name: "Jonathan y Xitlalic", eventCount: 1, hasWedding: true },
    ]);

    expect(pickDefaultClientId(clients, ["demo"])).toBe("demo");
  });

  it("falls back to a non-demo client when there is no wedding client", () => {
    const clients = sortClientOptions([
      { ...base, id: "demo", name: "Demo · Familia Valeria", eventCount: 1 },
      { ...base, id: "otro", name: "Ana Pérez", eventCount: 1 },
    ]);

    expect(pickDefaultClientId(clients)).toBe("otro");
  });
});
