import type { ComponentPropsWithoutRef } from "react"

import { cn } from "../../lib/utils.js"

const ANIMATIONS = {
  shimmer:
    "motion-safe:animate-[hui-skeleton_2s_linear_infinite] [--skeleton-highlight:--alpha(var(--color-white)/52%)] motion-safe:bg-[image:linear-gradient(105deg,transparent_32%,var(--skeleton-highlight)_50%,transparent_68%)] motion-safe:bg-[length:200%_100%] motion-safe:bg-fixed dark:[--skeleton-highlight:--alpha(var(--color-white)/4%)]",
  // Cheaper to paint than the shimmer, for a long table or a whole page.
  pulse: "motion-safe:animate-pulse",
  none: "",
}

function Skeleton({
  className,
  animation = "shimmer",
  ...props
}: ComponentPropsWithoutRef<"div"> & {
  animation?: keyof typeof ANIMATIONS
}) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "rounded-[var(--hui-radius-1)] bg-[var(--hui-color-background-track,var(--hui-color-background-neutral-secondary))] forced-colors:bg-[GrayText] forced-colors:opacity-30 forced-colors:[forced-color-adjust:none]",
        ANIMATIONS[animation],
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
