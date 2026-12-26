import { Bone, PageSkeleton } from "@/components/skeletons";

/** Title, amount, date, then who paid and each share. */
export default function ExpenseLoading() {
  return (
    <PageSkeleton>
      <Bone className="h-7 w-40" />
      <Bone className="mt-1 h-9 w-32" />
      <Bone className="mt-1 h-5 w-36" />
      <div className="mt-6 flex items-center gap-3">
        <Bone className="size-10 rounded-full" />
        <Bone className="h-5 w-40" />
      </div>
      <div className="mt-6 ml-9 space-y-3">
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-center gap-2.5">
            <Bone className="size-6 rounded-full" />
            <Bone className="h-4 w-32" />
          </div>
        ))}
      </div>
    </PageSkeleton>
  );
}
