import { Bone, ListSkeleton, PageSkeleton } from "@/components/skeletons";

export default function MembersLoading() {
  return (
    <PageSkeleton title="Members">
      <ListSkeleton rows={4}>
        <div className="flex h-[3.75rem] items-center gap-2.5 px-4">
          <Bone className="size-6 rounded-full" />
          <div className="space-y-1.5">
            <Bone className="h-4 w-24" />
            <Bone className="h-3 w-20" />
          </div>
        </div>
      </ListSkeleton>
    </PageSkeleton>
  );
}
