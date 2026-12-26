"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

/** Submit button that shows a spinner while its form's action runs. */
export function SubmitButton(
  props: Omit<React.ComponentProps<typeof Button>, "type" | "asChild">,
) {
  const { pending } = useFormStatus();
  return <Button {...props} type="submit" loading={pending || props.loading} />;
}
