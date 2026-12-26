import { cn, groupedListClass } from "@/lib/utils";

/** One pulsing block. Size it like the text or control it stands in for. */
export function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

/** Matches AppShell's header and main padding. */
export function PageSkeleton({
  children,
  title,
}: {
  children: React.ReactNode;
  /** The page's real title, when it's the same for everyone. */
  title?: string;
}) {
  return (
    <div
      className="mx-auto flex min-h-full w-full max-w-lg flex-col"
      aria-busy="true"
      aria-label="Loading"
    >
      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-center border-b border-border/60 bg-background/90 px-4 py-2">
        {title ? (
          <h1 className="text-base font-semibold tracking-tight">{title}</h1>
        ) : (
          <Bone className="h-4 w-28" />
        )}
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

export function ActivitySkeleton() {
  return (
    <ListSkeleton rows={6}>
      <div className="flex gap-3 px-4 py-3">
        <Bone className="size-11 shrink-0 rounded-xl" />
        <div className="flex-1 space-y-2 py-0.5">
          <Bone className="h-4 w-4/5" />
          <Bone className="h-3 w-24" />
        </div>
      </div>
    </ListSkeleton>
  );
}
