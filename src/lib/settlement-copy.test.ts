import { describe, expect, it } from "vitest";
import {
  memberBalanceLabel,
  memberLabel,
  paymentActionLabel,
  rowIdForSuggestion,
} from "./settlement-copy";

describe("memberLabel", () => {
  it("returns You for the current member", () => {
    expect(memberLabel("a", "a", "Vince")).toBe("You");
    expect(memberLabel("b", "a", "Alex")).toBe("Alex");
  });
});

describe("paymentActionLabel", () => {
  it("uses pay when the current member is sending", () => {
    expect(paymentActionLabel("a", "b", "a", "Vince", "Alex")).toBe(
      "You pay Alex",
    );
  });

  it("uses pays when someone else is sending", () => {
    expect(paymentActionLabel("b", "a", "a", "Alex", "Vince")).toBe(
      "Alex pays you",
    );
    expect(paymentActionLabel("c", "d", "a", "Alex", "Sam")).toBe(
      "Alex pays Sam",
    );
  });
});

describe("rowIdForSuggestion", () => {
  it("pins Record to the other person when you are involved", () => {
    expect(
      rowIdForSuggestion(
        { fromMemberId: "you", toMemberId: "alex", amountCents: 100 },
        "you",
      ),
    ).toBe("alex");
    expect(
      rowIdForSuggestion(
        { fromMemberId: "alex", toMemberId: "you", amountCents: 100 },
        "you",
      ),
    ).toBe("alex");
  });

  it("pins third-party transfers to the payer", () => {
    expect(
      rowIdForSuggestion(
        { fromMemberId: "alex", toMemberId: "sam", amountCents: 100 },
        "you",
      ),
    ).toBe("alex");
  });
});

describe("memberBalanceLabel", () => {
  it("speaks to the viewer on their own row and about everyone else", () => {
    expect(memberBalanceLabel(1250, "USD", true)).toBe("You're owed $12.50");
    expect(memberBalanceLabel(-1250, "USD", true)).toBe("You owe $12.50");
    expect(memberBalanceLabel(1250, "USD")).toBe("Is owed $12.50");
    expect(memberBalanceLabel(-1250, "USD")).toBe("Owes $12.50");
    expect(memberBalanceLabel(0, "USD", true)).toBe("Settled up");
  });
});
