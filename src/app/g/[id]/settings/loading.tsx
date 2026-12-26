import { Bone, PageSkeleton } from "@/components/skeletons";

export default function SettingsLoading() {
  return (
    <PageSkeleton title="Settings">
      <Bone className="h-4 w-24" />
      <Bone className="mt-2 mb-4 h-11 w-full rounded-xl" />
      <Bone className="h-4 w-20" />
      <Bone className="mt-2 mb-4 h-11 w-full rounded-xl" />
      <Bone className="h-11 w-full rounded-xl" />
    </PageSkeleton>
  );
}
