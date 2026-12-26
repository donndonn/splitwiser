"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { SearchHit } from "@/lib/friends";
import { cn } from "@/lib/utils";
import { sendFriendRequestAction } from "./actions";
import { searchFriendsAction } from "./search-action";
import { errorMessage, unwrap } from "@/lib/action-result";

export function FriendSearch({
  hasUsername,
  children,
}: {
  hasUsername: boolean;
  /** The button that opens the search. */
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchHit | null | undefined>(undefined);

  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      {/* Top sheet: a bottom sheet sits under the iOS keyboard, which does
          not resize the layout viewport. */}
      <SheetContent
        side="top"
        {...(hasUsername ? { "aria-describedby": undefined } : {})}
        className={cn(
          "mx-auto max-h-[min(32rem,85vh)] max-w-lg gap-3 rounded-b-3xl border-border/70 pb-5",
          "pt-[env(safe-area-inset-top)] [&>[data-slot=sheet-close]]:top-[calc(env(safe-area-inset-top)+0.75rem)]",
        )}
      >
        <SheetHeader className="pr-12">
          <SheetTitle>Find friends</SheetTitle>
          {!hasUsername ? (
            <SheetDescription>
              Set a username on your{" "}
              <Link href="/profile" className="underline underline-offset-2">
                profile
              </Link>{" "}
              so others can find you.
            </SheetDescription>
          ) : null}
        </SheetHeader>
        <form
          className="flex gap-2 px-4"
          onSubmit={(e) => {
            e.preventDefault();
            const q = query.trim();
            if (!q) return;
            startTransition(async () => {
              try {
                const hit = await searchFriendsAction(q);
                setResult(hit);
              } catch (err) {
                toast.error(errorMessage(err, "Search failed"));
              }
            });
          }}
        >
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setResult(undefined);
            }}
            placeholder="Email, phone, or @username"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            aria-label="Email, phone, or @username"
          />
          <Button type="submit" loading={pending} variant="secondary">
            Search
          </Button>
        </form>

        {result === null ? (
          <p role="status" className="px-4 text-sm text-muted-foreground">
            No user found
          </p>
        ) : null}

        {result && (
          <div className="mx-4 flex items-center gap-3 rounded-lg border px-3 py-2">
            <Avatar className="size-9">
              <AvatarImage src={result.image ?? undefined} alt="" />
              <AvatarFallback>
                {result.displayName.slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {result.displayName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {result.username ? `@${result.username}` : result.email}
              </p>
            </div>
            {result.status === "friends" ? (
              <span className="text-xs text-muted-foreground">Friends</span>
            ) : result.status === "outgoing" ? (
              <span className="text-xs text-muted-foreground">Requested</span>
            ) : (
              <Button
                size="sm"
                disabled={pending}
                onClick={() => {
                  startTransition(async () => {
                    try {
                      unwrap(await sendFriendRequestAction(result.id));
                      if (result.status === "incoming") {
                        toast.success("Friend request accepted");
                        setResult({ ...result, status: "friends" });
                      } else {
                        toast.success("Friend request sent");
                        setResult({ ...result, status: "outgoing" });
                      }
                    } catch (err) {
                      toast.error(errorMessage(err, "Could not send"));
                    }
                  });
                }}
              >
                {result.status === "incoming" ? "Accept" : "Add"}
              </Button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
