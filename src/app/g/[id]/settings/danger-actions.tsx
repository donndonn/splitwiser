"use client";

import { SubmitButton } from "@/components/submit-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteGroupAction, leaveGroupAction } from "./actions";

/** Leave and delete, each behind a confirmation. */
export function DangerActions({
  groupId,
  groupName,
  isAdmin,
  mustPromoteFirst,
}: {
  groupId: string;
  groupName: string;
  isAdmin: boolean;
  /** The only admin can't leave while other members remain. */
  mustPromoteFirst: boolean;
}) {
  return (
    <div className="space-y-3">
      <ConfirmButton
        label="Leave group"
        title={`Leave “${groupName}”?`}
        description="Your expenses stay in the group. You'll need a new link to rejoin."
        confirmLabel="Leave"
        variant="outline"
        disabled={mustPromoteFirst}
        action={leaveGroupAction.bind(null, groupId)}
      />
      {mustPromoteFirst ? (
        <p className="text-center text-xs text-muted-foreground">
          Make someone else an admin before leaving.
        </p>
      ) : null}
      {isAdmin ? (
        <ConfirmButton
          label="Delete group"
          title={`Delete “${groupName}”?`}
          description="All expenses and payments are deleted for everyone. This can't be undone."
          confirmLabel="Delete"
          variant="destructive"
          action={deleteGroupAction.bind(null, groupId)}
        />
      ) : null}
    </div>
  );
}

function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
  variant,
  disabled,
  action,
}: {
  label: string;
  title: string;
  description: string;
  confirmLabel: string;
  variant: "outline" | "destructive";
  disabled?: boolean;
  action: () => Promise<void>;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant={variant}
          className="w-full"
          disabled={disabled}
        >
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {/* The form is the footer's grid cell, so both buttons line up. */}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <form action={action} className="grid">
            <SubmitButton variant="destructive">{confirmLabel}</SubmitButton>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
