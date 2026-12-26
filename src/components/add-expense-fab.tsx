"use client";

import Link from "next/link";
import { ChevronRight, Receipt } from "lucide-react";
import {
  AddExpenseFabSlot,
  AddExpensePill,
  addExpenseFabButtonClass,
} from "@/components/add-expense-pill";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  resolveAddExpenseEntry,
  type AddExpenseGroup,
} from "@/lib/add-expense-entry";
import { cn } from "@/lib/utils";

export function AddExpenseFab({ groups }: { groups: AddExpenseGroup[] }) {
  const entry = resolveAddExpenseEntry(groups);

  if (entry.type === "direct") {
    return (
      <AddExpenseFabSlot fixed>
        <AddExpensePill href={`/g/${entry.groupId}/expenses/new`} />
      </AddExpenseFabSlot>
    );
  }

  const empty = entry.type === "empty";

  return (
    <AddExpenseFabSlot fixed>
      <Sheet>
        <SheetTrigger asChild>
          <Button type="button" size="lg" className={addExpenseFabButtonClass}>
            <Receipt />
            Add expense
          </Button>
        </SheetTrigger>
        <SheetContent
          side="bottom"
          aria-describedby={undefined}
          className={cn(
            "mx-auto max-h-[min(32rem,85vh)] max-w-lg rounded-t-3xl border-border/70",
            "pb-[max(1.25rem,env(safe-area-inset-bottom))]",
          )}
        >
          {empty ? (
            <>
              <SheetHeader className="pr-12">
                <SheetTitle>Create a group first</SheetTitle>
              </SheetHeader>
              <div className="px-4 pb-2">
                <Button asChild size="lg" className="w-full">
                  <Link href="/new">Create group</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <SheetHeader className="pr-12">
                <SheetTitle>Choose a group</SheetTitle>
              </SheetHeader>
              <ul className="max-h-[min(24rem,50vh)] divide-y divide-border overflow-y-auto">
                {groups.map((group) => (
                  <li key={group.id}>
                    <Link
                      href={`/g/${group.id}/expenses/new`}
                      className="flex min-h-14 items-center justify-between gap-3 px-4 text-sm font-medium transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                    >
                      <span className="truncate">{group.name}</span>
                      <ChevronRight
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AddExpenseFabSlot>
  );
}
