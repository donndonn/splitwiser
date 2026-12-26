import { describe, expect, it } from "vitest";
import { expenseMetaLine } from "./expense-meta";

const base = {
  spentAt: new Date(2026, 11, 25, 12),
  payerId: "alex",
  creatorId: "alex",
  creatorName: "Alex",
};

describe("expenseMetaLine", () => {
  it("shows the day the expense happened", () => {
    expect(expenseMetaLine(base)).toBe("December 25, 2026");
  });

  it("names whoever added it for someone else", () => {
    expect(
      expenseMetaLine({ ...base, creatorId: "vince", creatorName: "Vince" }),
    ).toBe("December 25, 2026 · Added by Vince");
  });
});
