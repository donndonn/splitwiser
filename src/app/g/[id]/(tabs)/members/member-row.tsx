"use client";

import { useState, useTransition } from "react";
import { MoreVertical, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { sendFriendRequestAction } from "@/app/friends/actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { FriendStatus } from "@/lib/friends";
import type { LinkCandidate } from "@/lib/placeholder-links";
import { removeMemberAction, renameMemberAction } from "./actions";
import { LinkAccountDialog } from "./link-account-dialog";
import { errorMessage, unwrap } from "@/lib/action-result";

type MemberInfo = {
  id: string;
  displayName: string;
  isAdmin: boolean;
  isPlaceholder: boolean;
  userId: string | null;
  username: string | null;
  image: string | null;
  friendStatus: FriendStatus | null;
};

export function MemberRow({
  groupId,
  member,
  isSelf,
  canRename,
  canRemove,
  link,
}: {
  groupId: string;
  member: MemberInfo;
  isSelf: boolean;
  canRename: boolean;
  canRemove: boolean;
  /** Accounts an admin can link this placeholder to; absent otherwise. */
  link?: { suggested: LinkCandidate[]; others: LinkCandidate[] };
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [friendPending, startFriendTransition] = useTransition();

  const subtitle = [
    member.username ? `@${member.username}` : null,
    member.isAdmin ? "Admin" : null,
    member.isPlaceholder ? "Not joined" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  function handleFriendAction() {
    if (!member.userId || !member.friendStatus) return;
    const targetUserId = member.userId;
    const accepted = member.friendStatus === "incoming";

    startFriendTransition(async () => {
      try {
        unwrap(await sendFriendRequestAction(targetUserId));
        toast.success(
          accepted ? "Friend request accepted" : "Friend request sent",
        );
      } catch (err) {
        toast.error(
          errorMessage(err, "Could not update friendship"),
        );
      }
    });
  }

  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar size="sm">
          {member.image && (
            <AvatarImage src={member.image} alt={member.displayName} />
          )}
          <AvatarFallback>
            {member.displayName.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {member.displayName}
            {isSelf ? " (you)" : ""}
          </p>
          {subtitle && (
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          )}
          {link && link.suggested.length > 0 && (
            <button
              type="button"
              className="-mb-2 block truncate py-2 text-left text-xs text-primary underline-offset-2 hover:underline"
              onClick={() => setLinkOpen(true)}
            >
              Is this {link.suggested[0].displayName}?
            </button>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {!isSelf && member.userId && member.friendStatus === "none" && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            loading={friendPending}
            onClick={handleFriendAction}
          >
            <UserPlus />
            Add friend
          </Button>
        )}
        {!isSelf && member.userId && member.friendStatus === "incoming" && (
          <Button
            type="button"
            size="sm"
            loading={friendPending}
            onClick={handleFriendAction}
          >
            <UserPlus />
            Accept
          </Button>
        )}
        {!isSelf && member.userId && member.friendStatus === "outgoing" && (
          <span className="text-xs text-muted-foreground">Requested</span>
        )}

        {(canRename || canRemove || link) && (
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${member.displayName}`}
              >
                <MoreVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {link && (
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    setLinkOpen(true);
                  }}
                >
                  Link to account
                </DropdownMenuItem>
              )}
              {canRename && (
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    setRenameOpen(true);
                  }}
                >
                  Rename
                </DropdownMenuItem>
              )}
              {canRemove && (
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    setRemoveOpen(true);
                  }}
                >
                  Remove
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {link && (
        <LinkAccountDialog
          groupId={groupId}
          memberId={member.id}
          memberName={member.displayName}
          suggested={link.suggested}
          others={link.others}
          open={linkOpen}
          onOpenChange={setLinkOpen}
        />
      )}

      {canRename && (
        <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>Rename member</DialogTitle>
            </DialogHeader>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                startTransition(async () => {
                  try {
                    unwrap(await renameMemberAction(groupId, member.id, fd));
                    setRenameOpen(false);
                  } catch (err) {
                    toast.error(
                      errorMessage(err, "Could not rename"),
                    );
                  }
                });
              }}
            >
              <Input
                name="displayName"
                aria-label="Name"
                defaultValue={member.displayName}
                autoFocus
                required
              />
              <Button type="submit" loading={pending}>
                Save
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {canRemove && (
        <AlertDialog open={removeOpen} onOpenChange={setRemoveOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Remove {member.displayName}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                They lose access. Their expenses stay.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                loading={pending}
                onClick={(e) => {
                  e.preventDefault();
                  startTransition(async () => {
                    try {
                      unwrap(await removeMemberAction(groupId, member.id));
                      setRemoveOpen(false);
                    } catch (err) {
                      toast.error(
                        errorMessage(err, "Could not remove member"),
                      );
                    }
                  });
                }}
              >
                Remove
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </li>
  );
}
