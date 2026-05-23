import { describe, expect, it } from "vitest";
import { formatPercent } from "@/lib/utils";

describe("formatPercent", () => {
  it("formats decimal values as rounded percentages", () => {
    expect(formatPercent(0.756)).toBe("76%");
  });
});
