"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  dismissSettlePromptAction,
  markGroupSettledAction,
} from "@/app/g/[id]/settle/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { errorMessage, unwrap } from "@/lib/action-result";

export function MarkAsSettledPrompt({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [hidden, setHidden] = useState(false);
  const [pending, startTransition] = useTransition();

  if (hidden) return null;

  function dismiss() {
    setHidden(true);
    startTransition(async () => {
      try {
        await dismissSettlePromptAction(groupId);
        router.refresh();
      } catch (err) {
        setHidden(false);
        toast.error(
          errorMessage(err, "Could not dismiss"),
        );
      }
    });
  }

  function confirm() {
    setHidden(true);
    startTransition(async () => {
      try {
        unwrap(await markGroupSettledAction(groupId));
        toast.success("Marked as settled");
        router.refresh();
      } catch (err) {
        setHidden(false);
        toast.error(
          errorMessage(err, "Could not mark as settled"),
        );
      }
    });
  }

  return (
    <Card className="mb-4" size="sm">
      <CardHeader>
        <CardTitle>Everyone&apos;s settled up</CardTitle>
        <CardDescription>
          Mark as settled to move these expenses into history.
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={dismiss}
        >
          Not now
        </Button>
        <Button type="button" size="sm" disabled={pending} onClick={confirm}>
          Mark as settled
        </Button>
      </CardFooter>
    </Card>
  );
}
