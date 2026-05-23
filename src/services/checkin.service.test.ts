import { describe, expect, it } from "vitest";
import { validateOfflineSyncItem } from "@/services/checkin.service";

describe("check-in service utilities", () => {
  it("rejects offline sync items for a different event", () => {
    expect(
      validateOfflineSyncItem("event-a", {
        localCheckinId: "local-1",
        eventId: "event-b",
        guestId: "guest-1",
        qrToken: "TOKEN",
        checkedInAt: "2026-05-21T10:00:00.000Z",
      }),
    ).toEqual({
      localCheckinId: "local-1",
      reason: "Check-in eventId does not match sync event.",
    });
  });

  it("rejects offline sync items with invalid check-in dates", () => {
    expect(
      validateOfflineSyncItem("event-a", {
        localCheckinId: "local-1",
        eventId: "event-a",
        guestId: "guest-1",
        qrToken: "TOKEN",
        checkedInAt: "not-a-date",
      }),
    ).toEqual({
      localCheckinId: "local-1",
      reason: "checkedInAt is invalid.",
    });
  });
});
