"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { parseAmountToCents } from "@/lib/money";
import { recordSettlementAction } from "./actions";
import { errorMessage, unwrap } from "@/lib/action-result";

type MemberOption = { id: string; displayName: string };

/** In a group of two, the other person is the only choice. */
function onlyOther(members: MemberOption[], id: string) {
  const others = members.filter((m) => m.id !== id);
  return id && others.length === 1 ? others[0].id : "";
}

function isPositiveAmount(value: string) {
  try {
    return parseAmountToCents(value) > 0;
  } catch {
    return false;
  }
}

export function RecordPaymentForm({
  groupId,
  members,
  currency,
  currentMemberId,
  defaults,
  onSuccess,
}: {
  groupId: string;
  members: MemberOption[];
  currency: string;
  currentMemberId?: string;
  defaults?: { fromMemberId?: string; toMemberId?: string; amount?: string };
  onSuccess?: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [fromId, setFromId] = useState(
    defaults?.fromMemberId ?? currentMemberId ?? "",
  );
  const [toId, setToId] = useState(
    defaults?.toMemberId ?? onlyOther(members, fromId),
  );
  const [amountError, setAmountError] = useState<string | null>(null);

  function changeFrom(id: string) {
    setFromId(id);
    if (!toId || toId === id) setToId(onlyOther(members, id));
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        if (!isPositiveAmount(String(fd.get("amount") ?? ""))) {
          setAmountError("Enter an amount like 12.50.");
          return;
        }
        startTransition(async () => {
          try {
            unwrap(await recordSettlementAction(groupId, fd));
            toast.success("Payment recorded");
            onSuccess?.();
          } catch (err) {
            toast.error(errorMessage(err, "Could not record payment"));
          }
        });
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="fromMemberId">From</Label>
          <NativeSelect
            id="fromMemberId"
            name="fromMemberId"
            value={fromId}
            onChange={(e) => changeFrom(e.target.value)}
            required
          >
            <option value="">Who paid</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName}
                {m.id === currentMemberId ? " (you)" : ""}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="toMemberId">To</Label>
          <NativeSelect
            id="toMemberId"
            name="toMemberId"
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            required
          >
            <option value="">Who received</option>
            {members
              .filter((m) => m.id !== fromId)
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName}
                  {m.id === currentMemberId ? " (you)" : ""}
                </option>
              ))}
          </NativeSelect>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="amount">Amount ({currency})</Label>
        <Input
          id="amount"
          name="amount"
          inputMode="decimal"
          required
          defaultValue={defaults?.amount}
          placeholder="0.00"
          aria-invalid={amountError ? true : undefined}
          aria-describedby={amountError ? "amount-error" : undefined}
          onChange={() => setAmountError(null)}
        />
        {amountError ? (
          <p
            id="amount-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {amountError}
          </p>
        ) : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="note">Note (optional)</Label>
        <Input id="note" name="note" placeholder="Venmo, cash…" />
      </div>
      <Button type="submit" className="w-full" loading={pending}>
        Record payment
      </Button>
    </form>
  );
}
