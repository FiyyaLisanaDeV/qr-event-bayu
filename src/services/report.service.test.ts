import { describe, expect, it } from "vitest";
import { buildReportSummary } from "@/services/report.service";

describe("report service utilities", () => {
  it("builds report summary from report rows", () => {
    expect(
      buildReportSummary([
        { category: "VIP", checkinStatus: "CHECKED_IN" },
        { category: "VIP", checkinStatus: "NOT_CHECKED_IN" },
        { category: "REGULAR", checkinStatus: "CHECKED_IN" },
      ]),
    ).toEqual({
      totalGuests: 3,
      checkedIn: 2,
      notCheckedIn: 1,
      attendanceRate: 2 / 3,
      categorySummary: {
        VIP: 2,
        REGULAR: 1,
      },
    });
  });
});
