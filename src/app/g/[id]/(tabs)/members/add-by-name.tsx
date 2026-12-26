"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage, unwrap } from "@/lib/action-result";
import { addPlaceholderAction } from "./actions";

/** Adds someone without an account. A taken name keeps what you typed. */
export function AddByName({ groupId }: { groupId: string }) {
  const [name, setName] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <h2 className="text-sm font-medium">Add by name</h2>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(async () => {
            try {
              const added = unwrap(
                await addPlaceholderAction(groupId, formData),
              );
              setName("");
              toast.success(`Added ${added.displayName}`);
            } catch (err) {
              toast.error(errorMessage(err, "Could not add person"));
            }
          });
        }}
      >
        <Input
          name="displayName"
          aria-label="Name"
          placeholder="Name"
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
        <Button type="submit" variant="secondary" loading={pending}>
          Add
        </Button>
      </form>
    </div>
  );
}
