import { describe, expect, it } from "vitest";
import { checkRateLimit, clearRateLimitBuckets } from "@/lib/rate-limit";

describe("rate limit utilities", () => {
  it("allows requests until the configured limit is reached", () => {
    clearRateLimitBuckets();

    expect(
      checkRateLimit("device-a", { limit: 2, windowMs: 60_000 }).allowed,
    ).toBe(true);
    expect(
      checkRateLimit("device-a", { limit: 2, windowMs: 60_000 }).allowed,
    ).toBe(true);
    expect(
      checkRateLimit("device-a", { limit: 2, windowMs: 60_000 }).allowed,
    ).toBe(false);
  });
});
