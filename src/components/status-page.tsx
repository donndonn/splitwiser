import type { ReactNode } from "react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";

/** Full page for a missing or broken screen, always with a way out. */
export function StatusPage({
  title,
  message,
  children,
}: {
  title: string;
  message: string;
  /** An action to offer before going home. */
  children?: ReactNode;
}) {
  return (
    <AppShell title="Splitwiser" backHref="/">
      <div className="mx-auto max-w-sm space-y-6 py-16 text-center">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        <div className="grid gap-2">
          {children}
          <Button asChild variant={children ? "outline" : "default"} size="lg">
            <Link href="/">Go to home</Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
