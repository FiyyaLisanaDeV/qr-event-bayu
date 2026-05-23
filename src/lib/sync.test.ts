import { describe, expect, it } from "vitest";
import { emptySyncSummary } from "@/lib/sync";

describe("sync utilities", () => {
  it("returns an empty sync summary", () => {
    expect(emptySyncSummary()).toEqual({
      pending: 0,
      synced: 0,
      conflicts: 0,
      failed: 0,
    });
  });
});
