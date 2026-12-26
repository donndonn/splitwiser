import { Bone, PageSkeleton } from "@/components/skeletons";

export default function NewExpenseLoading() {
  return (
    <PageSkeleton title="Add expense">
      <Bone className="mb-2 h-5 w-20" />
      <div className="mb-4 flex gap-2">
        <Bone className="h-9 w-20 rounded-full" />
        <Bone className="h-9 w-20 rounded-full" />
        <Bone className="h-9 w-28 rounded-full" />
      </div>
      <Bone className="mb-2 h-4 w-36" />
      <Bone className="mb-4 h-48 w-full rounded-xl" />
      <Bone className="mb-2 h-11 w-full rounded-xl" />
      <Bone className="h-11 w-full rounded-xl" />
    </PageSkeleton>
  );
}
