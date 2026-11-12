import { describe, expect, it } from "vitest";
import { passesAvailable, isDeadlinePassed, isValidPassSelection } from "@/lib/guests/rules";

describe("guest rules", () => {
  it("calcula pases disponibles", () => {
    expect(passesAvailable(4, 2)).toBe(2);
    expect(passesAvailable(2, 4)).toBe(0);
  });

  it("detecta deadline", () => {
    const deadline = "2027-10-02T23:00:00.000Z";
    expect(isDeadlinePassed(deadline, new Date("2027-10-02T22:59:59.000Z"))).toBe(false);
    expect(isDeadlinePassed(deadline, new Date("2027-10-03T00:00:00.000Z"))).toBe(true);
  });

  it("valida la selección de pases", () => {
    expect(isValidPassSelection(2, 4, "confirmed")).toBe(true);
    expect(isValidPassSelection(0, 4, "confirmed")).toBe(false);
    expect(isValidPassSelection(5, 4, "confirmed")).toBe(false);
    expect(isValidPassSelection(0, 4, "declined")).toBe(true);
    expect(isValidPassSelection(2, 4, "declined")).toBe(false);
  });
});
