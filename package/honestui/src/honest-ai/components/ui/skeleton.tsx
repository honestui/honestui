import type { ComponentPropsWithoutRef } from "react"

import { cn } from "../../lib/utils.js"

function Skeleton({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "motion-safe:animate-[hui-skeleton_2s_linear_infinite] rounded-[var(--hui-radius-1)] shadow-[inset_0_0_0_1px_var(--hui-alpha-a1)] [--skeleton-highlight:--alpha(var(--color-white)/64%)] [background:linear-gradient(105deg,transparent_32%,var(--skeleton-highlight)_50%,transparent_68%)_var(--hui-color-background-neutral-secondary)_0_0_/_200%_100%_fixed] dark:[--skeleton-highlight:--alpha(var(--color-white)/4%)]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
