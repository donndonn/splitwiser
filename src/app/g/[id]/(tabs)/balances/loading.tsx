import { Bone, ListSkeleton, PageSkeleton } from "@/components/skeletons";

export default function BalancesLoading() {
  return (
    <PageSkeleton title="Balances">
      <ListSkeleton rows={4} className="mb-4">
        <div className="flex h-14 items-center gap-2.5 px-4">
          <Bone className="size-6 rounded-full" />
          <Bone className="h-4 w-24" />
          <Bone className="ml-auto h-4 w-20" />
        </div>
      </ListSkeleton>
      <Bone className="h-12 w-full rounded-xl" />
    </PageSkeleton>
  );
}
