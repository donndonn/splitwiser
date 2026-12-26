import { ActivitySkeleton, PageSkeleton } from "@/components/skeletons";

export default function GroupActivityLoading() {
  return (
    <PageSkeleton title="Activity">
      <ActivitySkeleton />
    </PageSkeleton>
  );
}
