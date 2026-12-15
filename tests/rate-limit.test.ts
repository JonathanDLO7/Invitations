import { afterEach, describe, expect, it } from "vitest";
import {
  getClientIp,
  hashRateKey,
  rateLimit,
  resetMemoryRateLimits,
} from "@/lib/security/rate-limit";

afterEach(() => {
  resetMemoryRateLimits();
});

describe("rateLimit (memory)", () => {
  it("allows requests up to the limit and then blocks", async () => {
    const now = 1_000;
    const first = await rateLimit({ key: "a", limit: 2, windowMs: 1000, now });
    const second = await rateLimit({ key: "a", limit: 2, windowMs: 1000, now: now + 1 });
    const third = await rateLimit({ key: "a", limit: 2, windowMs: 1000, now: now + 2 });

    expect(first.success).toBe(true);
    expect(second.success).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.success).toBe(false);
  });

  it("resets the bucket after the window elapses", async () => {
    const now = 5_000;
    await rateLimit({ key: "b", limit: 1, windowMs: 1000, now });
    const blocked = await rateLimit({ key: "b", limit: 1, windowMs: 1000, now: now + 500 });
    const allowed = await rateLimit({ key: "b", limit: 1, windowMs: 1000, now: now + 1500 });

    expect(blocked.success).toBe(false);
    expect(allowed.success).toBe(true);
  });

  it("tracks keys independently", async () => {
    await rateLimit({ key: "c1", limit: 1, windowMs: 1000, now: 1 });
    const other = await rateLimit({ key: "c2", limit: 1, windowMs: 1000, now: 1 });

    expect(other.success).toBe(true);
  });
});

describe("getClientIp", () => {
  it("uses the first forwarded address", () => {
    const headers = { get: (name: string) => (name === "x-forwarded-for" ? "1.2.3.4, 5.6.7.8" : null) };
    expect(getClientIp(headers)).toBe("1.2.3.4");
  });

  it("falls back to x-real-ip", () => {
    const headers = { get: (name: string) => (name === "x-real-ip" ? "9.9.9.9" : null) };
    expect(getClientIp(headers)).toBe("9.9.9.9");
  });

  it("returns unknown when no headers are present", () => {
    const headers = { get: () => null };
    expect(getClientIp(headers)).toBe("unknown");
  });
});

describe("hashRateKey", () => {
  it("does not expose the raw value", () => {
    const hash = hashRateKey("super-secret-token");
    expect(hash).not.toContain("super-secret-token");
    expect(hash).toHaveLength(32);
  });
});
