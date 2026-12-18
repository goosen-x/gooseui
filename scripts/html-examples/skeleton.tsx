import {
  Skeleton,
  SkeletonGroup,
  SkeletonText,
} from "@/registry/gooseui/ui/skeleton"

export default function Example() {
  return (
    <SkeletonGroup
      variant="shimmer"
      label="Loading profile…"
      className="flex gap-3"
    >
      <Skeleton shape="circle" className="size-12" />
      <div className="flex-1 space-y-2">
        <Skeleton shape="text" className="w-2/5" />
        <SkeletonText lines={2} />
      </div>
    </SkeletonGroup>
  )
}
