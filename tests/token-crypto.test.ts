import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptGuestToken, encryptGuestToken } from "@/lib/guests/token-crypto";

process.env.GUEST_TOKEN_ENCRYPTION_KEY = randomBytes(32).toString("base64");

describe("token encryption", () => {
  it("cifra y descifra un token", () => {
    const token = "abcDEF123_-token";
    const encrypted = encryptGuestToken(token);
    expect(encrypted).not.toContain(token);
    expect(decryptGuestToken(encrypted)).toBe(token);
  });

  it("rechaza un payload manipulado", () => {
    const encrypted = encryptGuestToken("token");
    const tampered = `${encrypted.slice(0, -2)}xx`;
    expect(() => decryptGuestToken(tampered)).toThrow();
  });
});
