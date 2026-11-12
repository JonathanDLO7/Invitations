import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildInvitationUrl,
  generateGuestToken,
  hashGuestToken,
  isValidGuestToken,
} from "@/lib/guests/tokens";

describe("guest tokens", () => {
  it("genera tokens base64url de 32 bytes", () => {
    const { token, tokenHash, tokenHint } = generateGuestToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{40,}$/);
    expect(isValidGuestToken(token)).toBe(true);
    expect(tokenHash).toBe(createHash("sha256").update(token, "utf8").digest("hex"));
    expect(tokenHint).toBe(token.slice(-4));
  });

  it("hashea de forma determinista", () => {
    expect(hashGuestToken("abc")).toBe(hashGuestToken("abc"));
    expect(hashGuestToken("abc")).not.toBe(hashGuestToken("abd"));
  });

  it("construye el link con la URL base", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.com/";
    expect(buildInvitationUrl("token123")).toBe("https://example.com/i/token123");
  });
});
