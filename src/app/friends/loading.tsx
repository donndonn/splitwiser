import { AppBottomNav } from "@/components/app-bottom-nav";
import { Bone, ListSkeleton, PageSkeleton } from "@/components/skeletons";

export default function FriendsLoading() {
  return (
    <>
      <PageSkeleton title="Friends">
        <Bone className="mb-2 h-5 w-24" />
        <ListSkeleton rows={4}>
          <div className="flex h-[4.25rem] items-center gap-3 px-4">
            <Bone className="size-8 rounded-full" />
            <div className="space-y-1.5">
              <Bone className="h-4 w-28" />
              <Bone className="h-3 w-20" />
            </div>
            <Bone className="ml-auto h-4 w-20" />
          </div>
        </ListSkeleton>
      </PageSkeleton>
      <AppBottomNav />
    </>
  );
}
