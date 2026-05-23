import { describe, expect, it } from "vitest";
import { normalizeSlug } from "@/lib/slug";

describe("event service utilities", () => {
  it("normalizes slugs", () => {
    expect(normalizeSlug(" Corporate Gathering 2026! ")).toBe(
      "corporate-gathering-2026",
    );
  });

  it("removes leading and trailing separators", () => {
    expect(normalizeSlug("---VIP Night---")).toBe("vip-night");
  });
});
