import { cn, groupedListClass } from "@/lib/utils";

/** One pulsing block. Size it like the text or control it stands in for. */
export function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

/** Matches AppShell's header and main padding. */
export function PageSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="mx-auto flex min-h-full w-full max-w-lg flex-col"
      aria-busy="true"
      aria-label="Loading"
    >
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-center border-b border-border/60 bg-background/90 px-4 py-2">
        <Bone className="h-4 w-28" />
      </header>
      <main className="flex-1 px-4 py-5">{children}</main>
    </div>
  );
}

/** Grouped list card whose rows come from `row`. */
export function ListSkeleton({
  rows,
  children,
  className,
}: {
  rows: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(groupedListClass, className)}>
      <ul className="divide-y divide-border">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i}>{children}</li>
        ))}
      </ul>
    </div>
  );
}
