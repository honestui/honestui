import { Skeleton } from "@/registry/default/ui/skeleton"

export default function SkeletonChatList() {
  return (
    <div aria-busy="true" className="grid w-full max-w-xs gap-4">
      <span className="sr-only" role="status">
        Loading conversations
      </span>
      {["w-2/3", "w-1/2", "w-3/4"].map((width) => (
        <div key={width} aria-hidden="true" className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className={`h-3 ${width}`} />
          </div>
        </div>
      ))}
    </div>
  )
}
