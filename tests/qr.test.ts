import { describe, expect, it } from "vitest";
import { signGuestQr, verifyGuestQr } from "@/lib/guests/qr";

process.env.QR_SIGNING_SECRET = "test-secret";

describe("guest QR", () => {
  it("firma y verifica el payload", () => {
    const guestId = "34cfab63-c610-4631-9ff4-85c9ea509cf9";
    const payload = signGuestQr(guestId);
    expect(payload.startsWith(`guest:${guestId}:`)).toBe(true);
    expect(verifyGuestQr(payload)).toEqual({ guestId });
  });

  it("rechaza payloads manipulados", () => {
    const guestId = "34cfab63-c610-4631-9ff4-85c9ea509cf9";
    const payload = signGuestQr(guestId);
    expect(verifyGuestQr(`${payload}x`)).toBeNull();
    expect(verifyGuestQr(`otro:${guestId}:firma`)).toBeNull();
  });
});
