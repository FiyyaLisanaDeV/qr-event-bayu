import { describe, expect, it } from "vitest";
import {
  buildAttendanceTotals,
  buildCategorySummary,
} from "@/services/dashboard.service";

describe("dashboard service utilities", () => {
  it("calculates attendance totals", () => {
    expect(
      buildAttendanceTotals({
        totalGuests: 20,
        confirmedRsvp: 14,
        checkedInGuests: 8,
        vipTotal: 5,
        vipCheckedIn: 3,
      }),
    ).toEqual({
      totalGuests: 20,
      confirmedRsvp: 14,
      checkedInGuests: 8,
      notCheckedInGuests: 12,
      attendanceRate: 0.4,
      vipTotal: 5,
      vipCheckedIn: 3,
    });
  });

  it("summarizes check-ins by category", () => {
    expect(
      buildCategorySummary([
        { category: "VIP", checkinStatus: "CHECKED_IN", _count: 2 },
        { category: "VIP", checkinStatus: "NOT_CHECKED_IN", _count: 1 },
        { category: "REGULAR", checkinStatus: "CHECKED_IN", _count: 3 },
      ]),
    ).toEqual({
      VIP: { total: 3, checkedIn: 2 },
      REGULAR: { total: 3, checkedIn: 3 },
    });
  });
});
