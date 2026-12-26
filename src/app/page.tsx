import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { AddExpenseFab } from "@/components/add-expense-fab";
import { UsersPlusIcon } from "@/components/users-plus-icon";
import { AppBottomNav } from "@/components/app-bottom-nav";
import { AppShell } from "@/components/app-shell";
import { InstallCoach } from "@/components/install-coach";
import { Bone, ListSkeleton } from "@/components/skeletons";
import { SignInProviders } from "@/components/sign-in-providers";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getOptionalUser } from "@/lib/auth-guards";
import { listViewerGroupSummaries } from "@/lib/balances";
import { formatMoney } from "@/lib/money";
import { cn, groupedListClass } from "@/lib/utils";

export default async function HomePage() {
  const sessionUser = await getOptionalUser();

  if (!sessionUser) {
    return (
      <div className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center gap-8 px-6 py-16">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-foreground text-2xl font-bold text-background">
            S
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Splitwiser</h1>
          <p className="text-muted-foreground">
            Create a group, invite friends and family, and split spending
            fairly.
          </p>
        </div>
        <SignInProviders redirectTo="/" />
        <p className="text-center text-sm text-muted-foreground">
          New accounts need a group invitation link.
        </p>
      </div>
    );
  }

  if (!sessionUser.onboarded) {
    redirect("/onboarding");
  }

  const groups = listViewerGroupSummaries(sessionUser.id);

  return (
    <>
      <AppShell
        title="Your groups"
        withBottomNav
        className="pb-[calc(10rem+env(safe-area-inset-bottom))]"
        actions={
          <Button asChild variant="ghost" size="icon">
            <Link href="/new" aria-label="Create group">
              <UsersPlusIcon className="size-5" />
            </Link>
          </Button>
        }
      >
        <InstallCoach venue="home" />
        {/* Waits here, not in a loading.tsx, which signed-out visitors would see. */}
        <Suspense fallback={<GroupListSkeleton />}>
          <GroupList groups={groups} />
        </Suspense>
      </AppShell>
      <Suspense>
        <GroupsFab groups={groups} />
      </Suspense>
      <AppBottomNav />
    </>
  );
}

type GroupSummaries = ReturnType<typeof listViewerGroupSummaries>;

async function GroupsFab({ groups }: { groups: GroupSummaries }) {
  return (
    <AddExpenseFab
      groups={(await groups).map((g) => ({ id: g.groupId, name: g.groupName }))}
    />
  );
}

function GroupListSkeleton() {
  return (
    <ListSkeleton rows={4}>
      <div className="flex h-14 items-center px-4">
        <Bone className="h-4 w-32" />
        <Bone className="ml-auto h-4 w-24" />
      </div>
    </ListSkeleton>
  );
}

async function GroupList({ groups }: { groups: GroupSummaries }) {
  const withBalances = await groups;
  return withBalances.length === 0 ? (
    <Card>
      <CardHeader>
        <CardTitle>No groups yet</CardTitle>
        <CardDescription>
          Create a group, or open an invite link.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild className="w-full">
          <Link href="/new">Create group</Link>
        </Button>
      </CardContent>
    </Card>
  ) : (
    <div className={groupedListClass}>
      <ul className="divide-y divide-border">
        {withBalances.map((g) => (
          <li key={g.groupId}>
            <Link
              href={`/g/${g.groupId}`}
              className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:bg-muted/40 focus-visible:outline-none"
            >
              <p className="min-w-0 flex-1 truncate text-sm font-medium">
                {g.groupName}
              </p>
              <p
                className={cn(
                  "shrink-0 text-sm",
                  g.netCents > 0
                    ? "font-medium text-balance-positive"
                    : g.netCents < 0
                      ? "font-medium text-balance-negative"
                      : "text-muted-foreground",
                )}
              >
                {g.netCents === 0
                  ? "Settled up"
                  : g.netCents > 0
                    ? `You're owed ${formatMoney(g.netCents, g.currency)}`
                    : `You owe ${formatMoney(-g.netCents, g.currency)}`}
              </p>
              <ChevronRight
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
