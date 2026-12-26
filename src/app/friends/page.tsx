import Link from "next/link";
import { eq } from "drizzle-orm";
import { ChevronRight, UserPlus } from "lucide-react";
import { AppBottomNav } from "@/components/app-bottom-nav";
import { AppShell } from "@/components/app-shell";
import { SubmitButton } from "@/components/submit-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/auth-guards";
import {
  friendBalancePhrase,
  friendNetsForUsers,
  type CurrencyNet,
} from "@/lib/friend-balances";
import {
  listFriends,
  listIncomingRequests,
  listOutgoingRequests,
} from "@/lib/friends";
import { cn } from "@/lib/utils";
import {
  acceptFriendRequestAction,
  cancelFriendRequestAction,
  declineFriendRequestAction,
} from "./actions";
import { FriendSearch } from "./friend-search";

export default async function FriendsPage() {
  const sessionUser = await requireUser("/friends");
  const [[dbUser], friends, incoming, outgoing, balanceNets] = await Promise.all([
    db.select().from(users).where(eq(users.id, sessionUser.id)).limit(1),
    listFriends(sessionUser.id),
    listIncomingRequests(sessionUser.id),
    listOutgoingRequests(sessionUser.id),
    friendNetsForUsers(sessionUser.id),
  ]);

  const hasUsername = Boolean(dbUser?.username);

  return (
    <>
      <AppShell
        title="Friends"
        withBottomNav
        actions={
          <FriendSearch hasUsername={hasUsername}>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Find friends"
            >
              <UserPlus className="size-5" />
            </Button>
          </FriendSearch>
        }
      >
        <div className="space-y-6">

        {incoming.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-medium">Friend requests</h2>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/[0.07]">
              {incoming.map((req) => (
                <li
                  key={req.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <Avatar>
                    <AvatarImage src={req.user.image ?? undefined} alt="" />
                    <AvatarFallback>
                      {req.user.displayName.slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {req.user.displayName}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {req.user.username
                        ? `@${req.user.username}`
                        : req.user.email}
                    </p>
                  </div>
                  <form action={acceptFriendRequestAction.bind(null, req.id)}>
                    <SubmitButton size="sm">
                      Accept
                    </SubmitButton>
                  </form>
                  <form action={declineFriendRequestAction.bind(null, req.id)}>
                    <SubmitButton size="sm" variant="ghost">
                      Decline
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}

        {outgoing.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-medium">Sent requests</h2>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/[0.07]">
              {outgoing.map((req) => (
                <li
                  key={req.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <Avatar>
                    <AvatarImage src={req.user.image ?? undefined} alt="" />
                    <AvatarFallback>
                      {req.user.displayName.slice(0, 1).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {req.user.displayName}
                    </p>
                  </div>
                  <form action={cancelFriendRequestAction.bind(null, req.id)}>
                    <SubmitButton size="sm" variant="ghost">
                      Cancel
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}

        {friends.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No friends yet</CardTitle>
            </CardHeader>
            <CardContent>
              <FriendSearch hasUsername={hasUsername}>
                <Button type="button" className="w-full">
                  Find friends
                </Button>
              </FriendSearch>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            <h2 className="text-sm font-medium">Your friends</h2>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl bg-card shadow-sm shadow-foreground/[0.04] ring-1 ring-foreground/[0.07]">
              {friends.map((friend) => (
                <li key={friend.id}>
                  <Link
                    href={`/friends/${friend.id}`}
                    className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <Avatar>
                      <AvatarImage src={friend.image ?? undefined} alt="" />
                      <AvatarFallback>
                        {friend.displayName.slice(0, 1).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{friend.displayName}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {friend.username
                          ? `@${friend.username}`
                          : friend.email}
                      </p>
                    </div>
                    <FriendBalance nets={balanceNets.get(friend.id) ?? []} />
                    <ChevronRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>
      </AppShell>
      <AppBottomNav />
    </>
  );
}

function FriendBalance({ nets }: { nets: CurrencyNet[] }) {
  if (nets.length === 0) {
    return <p className="text-sm text-muted-foreground">Settled up</p>;
  }

  return (
    <div className="text-right">
      {nets.map((net) => (
        <p
          key={net.currency}
          className={cn(
            "text-sm font-medium tabular-nums",
            net.netCents > 0
              ? "text-balance-positive"
              : "text-balance-negative",
          )}
        >
          {friendBalancePhrase(net)}
        </p>
      ))}
    </div>
  );
}
