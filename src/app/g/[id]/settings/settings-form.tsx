"use client";

import { useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { updateGroupSettingsAction } from "./actions";

const CURRENCIES = ["USD", "CAD", "EUR", "GBP", "AUD", "JPY", "TWD", "HKD"];

export function SettingsForm({
  groupId,
  name,
  currency,
}: {
  groupId: string;
  name: string;
  currency: string;
}) {
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        await updateGroupSettingsAction(groupId, formData);
        toast.success("Settings saved");
      } catch {
        toast.error("Could not save settings");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="mb-8 space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Group name</Label>
        <Input id="name" name="name" defaultValue={name} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="currency">Currency</Label>
        <NativeSelect id="currency" name="currency" defaultValue={currency}>
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" className="w-full" loading={pending}>
        Save
      </Button>
    </form>
  );
}
