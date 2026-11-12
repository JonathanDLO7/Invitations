import { describe, expect, it } from "vitest";
import { isoToZonedInput, zonedInputToIso } from "@/lib/events/dates";

describe("zonedInputToIso", () => {
  it("convierte datetime-local de Ciudad Juárez a UTC", () => {
    expect(zonedInputToIso("2027-10-02T17:00", "America/Ciudad_Juarez")).toBe(
      "2027-10-02T23:00:00.000Z",
    );
  });

  it("convierte datetime-local de Ciudad de México a UTC", () => {
    expect(zonedInputToIso("2027-10-02T17:00", "America/Mexico_City")).toBe(
      "2027-10-02T23:00:00.000Z",
    );
  });

  it("devuelve null para valores vacíos", () => {
    expect(zonedInputToIso("", "America/Mexico_City")).toBeNull();
  });
});

describe("isoToZonedInput", () => {
  it("hace round-trip a la zona del evento", () => {
    const iso = "2027-10-02T23:00:00.000Z";
    expect(isoToZonedInput(iso, "America/Ciudad_Juarez")).toBe("2027-10-02T17:00");
  });

  it("devuelve cadena vacía si no hay valor", () => {
    expect(isoToZonedInput(null, "America/Mexico_City")).toBe("");
  });
});
