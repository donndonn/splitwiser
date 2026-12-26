import { AppBottomNav } from "@/components/app-bottom-nav";
import { Bone, ListSkeleton, PageSkeleton } from "@/components/skeletons";

export default function ProfileLoading() {
  return (
    <>
      <PageSkeleton title="Profile">
        <div className="mb-6 flex items-center gap-3">
          <Bone className="size-14 rounded-full" />
          <Bone className="h-5 w-32" />
        </div>
        <Bone className="mx-1 mb-3.5 mt-2 h-4 w-20" />
        <ListSkeleton rows={4} className="mb-9">
          <SettingsRow />
        </ListSkeleton>
        <Bone className="mx-1 mb-3.5 mt-2 h-4 w-24" />
        <ListSkeleton rows={2}>
          <SettingsRow />
        </ListSkeleton>
      </PageSkeleton>
      <AppBottomNav />
    </>
  );
}

function SettingsRow() {
  return (
    <div className="flex h-12 items-center px-4">
      <Bone className="h-4 w-20" />
      <Bone className="ml-auto h-4 w-28" />
    </div>
  );
}
