import { Bone, ListSkeleton, PageSkeleton } from "@/components/skeletons";
import { Card, CardHeader } from "@/components/ui/card";

/** Group home: balance card, then date / title / share expense rows. */
export default function GroupHomeLoading() {
  return (
    <PageSkeleton>
      <Card className="mb-6">
        <CardHeader>
          <Bone className="h-5 w-24" />
          <Bone className="h-8 w-56" />
          <Bone className="h-5 w-32" />
        </CardHeader>
      </Card>
      <Bone className="mb-2 h-5 w-32" />
      <ListSkeleton rows={4}>
        <div className="flex h-[3.75rem] items-center gap-3 px-3">
          <Bone className="h-8 w-9 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Bone className="h-4 w-36" />
            <Bone className="h-3 w-24" />
          </div>
          <Bone className="h-8 w-14" />
        </div>
      </ListSkeleton>
    </PageSkeleton>
  );
}
