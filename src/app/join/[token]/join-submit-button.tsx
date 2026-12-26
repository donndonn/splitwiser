"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

/** Every way of joining shares one form, so they all lock once one is tapped. */
export function JoinSubmitButton(
  props: Omit<ComponentProps<typeof Button>, "type" | "asChild">,
) {
  const { pending } = useFormStatus();
  return <Button {...props} type="submit" disabled={pending} />;
}
