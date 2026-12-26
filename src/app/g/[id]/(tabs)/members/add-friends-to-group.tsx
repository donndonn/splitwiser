"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { addFriendAsMemberAction } from "./actions";
import { errorMessage, unwrap } from "@/lib/action-result";

type FriendOption = {
  id: string;
  displayName: string;
  username: string | null;
  email: string | null;
  image: string | null;
};

export function AddFriendsToGroup({
  groupId,
  friends,
}: {
  groupId: string;
  friends: FriendOption[];
}) {
  const [pending, startTransition] = useTransition();

  if (friends.length === 0) return null;

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <h2 className="text-sm font-medium">Add from friends</h2>
      <ul className="space-y-2">
        {friends.map((friend) => (
          <li key={friend.id} className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarImage src={friend.image ?? undefined} alt="" />
              <AvatarFallback>
                {friend.displayName.slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{friend.displayName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {friend.username ? `@${friend.username}` : friend.email}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={pending}
              onClick={() => {
                startTransition(async () => {
                  try {
                    unwrap(await addFriendAsMemberAction(groupId, friend.id));
                    toast.success(`Added ${friend.displayName}`);
                  } catch (err) {
                    toast.error(
                      errorMessage(err, "Could not add friend"),
                    );
                  }
                });
              }}
            >
              Add
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
