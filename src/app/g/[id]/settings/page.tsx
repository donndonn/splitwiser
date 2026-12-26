import { eq } from "drizzle-orm";
import { AppShell } from "@/components/app-shell";
import { SubmitButton } from "@/components/submit-button";
import { db } from "@/db";
import { groups, members } from "@/db/schema";
import { requireMember } from "@/lib/auth-guards";
import { groupedListClass } from "@/lib/utils";
import { promoteAdminAction } from "./actions";
import { DangerActions } from "./danger-actions";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { member: me } = await requireMember(id);

  const [group] = await db
    .select()
    .from(groups)
    .where(eq(groups.id, id))
    .limit(1);

  if (!group) return null;

  const roster = await db
    .select()
    .from(members)
    .where(eq(members.groupId, id))
    .orderBy(members.createdAt);

  // Same rule leaveGroupAction enforces.
  const mustPromoteFirst =
    me.isAdmin && roster.length > 1 && !roster.some((m) => m.isAdmin && m.id !== me.id);

  return (
    <AppShell title="Settings" backHref={`/g/${id}`}>
      {me.isAdmin && (
        <SettingsForm
          groupId={id}
          name={group.name}
          currency={group.currency}
        />
      )}

      {me.isAdmin && (
        <div className="mb-8 space-y-2">
          <h2 className="text-sm font-medium">Admins</h2>
          <div className={groupedListClass}>
            <ul className="divide-y divide-border">
              {roster
                .filter((m) => m.userId != null)
                .map((m) => (
                  <li
                    key={m.id}
                    className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 text-sm"
                  >
                    <span className="min-w-0 truncate font-medium">
                      {m.displayName}
                    </span>
                    {m.isAdmin ? (
                      <span className="text-xs text-muted-foreground">
                        Admin
                      </span>
                    ) : (
                      <form action={promoteAdminAction.bind(null, id, m.id)}>
                        <SubmitButton size="sm" variant="secondary">
                          Make admin
                        </SubmitButton>
                      </form>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        </div>
      )}

      <DangerActions
        groupId={id}
        groupName={group.name}
        isAdmin={me.isAdmin}
        mustPromoteFirst={mustPromoteFirst}
      />
    </AppShell>
  );
}
