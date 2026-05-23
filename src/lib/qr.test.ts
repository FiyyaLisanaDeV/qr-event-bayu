import { describe, expect, it } from "vitest";
import { createGuestQrToken, createQrTokenPrefix } from "@/lib/qr";

describe("qr utilities", () => {
  it("creates a stable event token prefix", () => {
    expect(createQrTokenPrefix("corporate-gathering-2026")).toBe(
      "EVT-CORPORATE-GATHERING-2026",
    );
  });

  it("creates unique guest QR tokens containing only token data", () => {
    const first = createGuestQrToken("event-a");
    const second = createGuestQrToken("event-a");

    expect(first).toMatch(/^EVT-EVENT-A-GST-[A-F0-9]{12}$/);
    expect(second).toMatch(/^EVT-EVENT-A-GST-[A-F0-9]{12}$/);
    expect(first).not.toBe(second);
  });
});
