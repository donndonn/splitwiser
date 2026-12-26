import { Bone, ListSkeleton, PageSkeleton } from "@/components/skeletons";

export default function ActivityLoading() {
  return (
    <PageSkeleton>
      <ListSkeleton rows={6}>
        <div className="flex gap-3 px-4 py-3">
          <Bone className="size-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2 py-0.5">
            <Bone className="h-4 w-4/5" />
            <Bone className="h-3 w-24" />
          </div>
        </div>
      </ListSkeleton>
    </PageSkeleton>
  );
}
