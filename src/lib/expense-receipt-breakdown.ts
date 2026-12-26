import {
  calculateItemizedExpense,
  lineTotalCents,
  type ItemizedExpenseItemInput,
} from "@/lib/itemized-expense";
import { formatMoney, type SplitMode, type SplitResult } from "@/lib/money";

export type ExpenseReceiptLine = {
  description: string;
  quantity: number;
  unitAmountLabel: string;
  lineTotalLabel: string;
  sharedByNames: string[];
};

export type ExpenseReceiptAdjustment = {
  label: string;
  amountLabel: string;
};

export type ExpenseReceiptPersonRollup = {
  memberId: string;
  displayName: string;
  itemsLabel: string;
  totalLabel: string;
};

export type ItemizedReceiptBreakdown = {
  kind: "itemized";
  caption: string;
  lines: ExpenseReceiptLine[];
  itemSubtotalLabel: string;
  adjustments: ExpenseReceiptAdjustment[];
  totalLabel: string;
  allocationNote: string;
  personRollups: ExpenseReceiptPersonRollup[];
};

export type SimpleReceiptBreakdown = {
  kind: "simple";
  caption: string;
  shares: Array<{
    memberId: string;
    displayName: string;
    amountLabel: string;
    detail?: string;
  }>;
};

export type ExpenseReceiptBreakdown =
  | ItemizedReceiptBreakdown
  | SimpleReceiptBreakdown;

const SIMPLE_CAPTIONS: Record<SplitMode, string> = {
  equal: "Split equally",
  exact: "Split by exact amounts",
  percent: "Split by percentage",
  shares: "Split by shares",
};

export function buildItemizedReceiptBreakdown(input: {
  currency: string;
  taxCents: number;
  tipCents: number;
  items: Array<
    ItemizedExpenseItemInput & {
      sharedByNames: string[];
    }
  >;
  memberNames: Map<string, string>;
  /** Every member of the group; an even item shared by all of them reads "Everyone". */
  groupMemberIds?: string[];
  /** Final owed amounts from expense_splits — preferred for rollup totals. */
  storedSplits?: Array<{ memberId: string; amountCents: number }>;
}): ItemizedReceiptBreakdown {
  const calculation = calculateItemizedExpense({
    items: input.items,
    taxCents: input.taxCents,
    tipCents: input.tipCents,
  });

  const money = (cents: number) => formatMoney(cents, input.currency);
  const adjustments: ExpenseReceiptAdjustment[] = [];
  if (input.taxCents > 0) {
    adjustments.push({
      label: "Tax",
      amountLabel: money(input.taxCents),
    });
  }
  if (input.tipCents > 0) {
    adjustments.push({
      label: "Tip",
      amountLabel: money(input.tipCents),
    });
  }

  const itemSubtotalByMember = new Map(
    calculation.memberItemSubtotals.map((row) => [
      row.memberId,
      row.amountCents,
    ]),
  );

  const rollupSource =
    input.storedSplits && input.storedSplits.length > 0
      ? input.storedSplits
      : calculation.splits;

  return {
    kind: "itemized",
    caption: "Split by item",
    lines: input.items.map((item, index) => ({
      description: item.description.trim(),
      quantity: item.quantity,
      unitAmountLabel: money(item.amountCents),
      lineTotalLabel: money(lineTotalCents(item.amountCents, item.quantity)),
      sharedByNames:
        item.splitMode && item.splitMode !== "equal"
          ? unevenShareLabels(
              item.splitMode,
              item.memberIds,
              calculation.itemSplits[index],
              input.memberNames,
              money,
            )
          : sharedByEveryone(item.memberIds, input.groupMemberIds)
            ? ["Everyone"]
            : item.sharedByNames,
    })),
    itemSubtotalLabel: money(calculation.itemSubtotalCents),
    adjustments,
    totalLabel: money(calculation.calculatedTotalCents),
    allocationNote:
      input.taxCents > 0 || input.tipCents > 0
        ? "Tax and tip are shared in proportion to each person’s item totals."
        : input.items.some(
              (item) => item.splitMode && item.splitMode !== "equal",
            )
          ? "Each item is split among its people as shown."
          : "Each item is split evenly among the people assigned to it.",
    personRollups: rollupSource.map((split) => ({
      memberId: split.memberId,
      displayName: input.memberNames.get(split.memberId) ?? "Someone",
      itemsLabel: money(itemSubtotalByMember.get(split.memberId) ?? 0),
      totalLabel: money(split.amountCents),
    })),
  };
}

function sharedByEveryone(memberIds: string[], groupMemberIds?: string[]) {
  if (!groupMemberIds || groupMemberIds.length < 2) return false;
  const assigned = new Set(memberIds);
  return groupMemberIds.every((memberId) => assigned.has(memberId));
}

/** "Ana $6.00 (60%)" for items split by amount, percentage, or shares. */
function unevenShareLabels(
  mode: SplitMode,
  memberIds: string[],
  splits: SplitResult[],
  memberNames: Map<string, string>,
  money: (cents: number) => string,
) {
  const byMember = new Map(splits.map((split) => [split.memberId, split]));
  return memberIds.flatMap((memberId) => {
    const split = byMember.get(memberId);
    if (!split) return [];
    const name = memberNames.get(split.memberId) ?? "Someone";
    const amount = money(split.amountCents);
    if (mode === "percent") return `${name} ${amount} (${split.weight}%)`;
    if (mode === "shares") {
      return `${name} ${amount} (${split.weight} ${
        split.weight === 1 ? "share" : "shares"
      })`;
    }
    return `${name} ${amount}`;
  });
}

export function buildSimpleReceiptBreakdown(input: {
  currency: string;
  amountCents: number;
  splitMode: SplitMode;
  shares: Array<{
    memberId: string;
    displayName: string;
    amountCents: number;
    weight: number;
  }>;
}): SimpleReceiptBreakdown {
  const money = (cents: number) => formatMoney(cents, input.currency);
  return {
    kind: "simple",
    caption: SIMPLE_CAPTIONS[input.splitMode],
    shares: input.shares.map((share) => {
      let detail: string | undefined;
      if (input.splitMode === "percent") {
        detail = `${share.weight}%`;
      } else if (input.splitMode === "shares") {
        detail = `${share.weight} ${share.weight === 1 ? "share" : "shares"}`;
      }
      return {
        memberId: share.memberId,
        displayName: share.displayName,
        amountLabel: money(share.amountCents),
        detail,
      };
    }),
  };
}
