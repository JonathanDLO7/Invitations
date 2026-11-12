import { createHash, randomBytes } from "node:crypto";

export const GUEST_TOKEN_BYTES = 32;

export function hashGuestToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function generateGuestToken() {
  const token = randomBytes(GUEST_TOKEN_BYTES).toString("base64url");
  return {
    token,
    tokenHash: hashGuestToken(token),
    tokenHint: token.slice(-4),
  };
}

export function buildInvitationUrl(token: string) {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  return `${base.replace(/\/+$/, "")}/i/${token}`;
}

export function isValidGuestToken(token: string) {
  return /^[A-Za-z0-9_-]{20,200}$/.test(token);
}
