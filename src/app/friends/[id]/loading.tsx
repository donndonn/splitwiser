import { AppBottomNav } from "@/components/app-bottom-nav";
import { Bone, ListSkeleton, PageSkeleton } from "@/components/skeletons";

export default function FriendLoading() {
  return (
    <>
      <PageSkeleton title="Friend">
        <div className="mb-8 flex items-center gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/[0.07]">
          <Bone className="size-16 rounded-full" />
          <div className="space-y-2">
            <Bone className="h-5 w-32" />
            <Bone className="h-4 w-20" />
            <Bone className="h-4 w-28" />
          </div>
        </div>
        <Bone className="mb-3 h-5 w-28" />
        <ListSkeleton rows={2}>
          <div className="flex h-14 items-center px-4">
            <Bone className="h-4 w-32" />
            <Bone className="ml-auto h-4 w-20" />
          </div>
        </ListSkeleton>
      </PageSkeleton>
      <AppBottomNav />
    </>
  );
}
