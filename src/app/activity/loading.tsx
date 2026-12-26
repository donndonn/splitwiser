import { AppBottomNav } from "@/components/app-bottom-nav";
import { ActivitySkeleton, PageSkeleton } from "@/components/skeletons";

export default function ActivityLoading() {
  return (
    <>
      <PageSkeleton title="Activity">
        <ActivitySkeleton />
      </PageSkeleton>
      <AppBottomNav />
    </>
  );
}
