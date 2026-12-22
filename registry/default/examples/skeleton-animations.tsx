import { Skeleton } from "@/registry/default/ui/skeleton"

const animations = [
  { animation: "shimmer", label: "Shimmer (default)" },
  { animation: "pulse", label: "Pulse" },
  { animation: "none", label: "None" },
] as const

export default function SkeletonAnimations() {
  return (
    <div className="grid w-full max-w-lg items-start gap-6 sm:grid-cols-3">
      {animations.map(({ animation, label }) => (
        <div key={animation} className="grid gap-3">
          <Skeleton animation={animation} className="h-20 w-full" />
          <Skeleton animation={animation} className="h-3 w-3/4" />
          <span className="text-xs text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  )
}
