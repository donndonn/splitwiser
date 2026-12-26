/** When an expense happened, plus who added it if that wasn't the payer. */
export function expenseMetaLine(input: {
  spentAt: Date;
  payerId: string;
  creatorId: string;
  creatorName: string;
}): string {
  const date = input.spentAt.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return input.creatorId === input.payerId
    ? date
    : `${date} · Added by ${input.creatorName}`;
}
