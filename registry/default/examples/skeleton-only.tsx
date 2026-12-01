import { Skeleton } from "@/registry/default/ui/skeleton"

export default function SkeletonOnly() {
  return (
    <div
      aria-hidden="true"
      className="flex w-full max-w-md flex-wrap items-center gap-6"
    >
      <Skeleton className="size-12 rounded-full" />
      <div className="grid min-w-40 flex-1 gap-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
      <Skeleton className="h-9 w-24 rounded-md" />
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  )
}
