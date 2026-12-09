import { cn } from "@/lib/utils"

import "./marketing.css"

interface StageBackdropProps {
  /** @deprecated The backdrop is a flat wash now; this has no effect. */
  ribSize?: number
  className?: string
}

/**
 * The flat neutral wash a product frame stands on. Pass any element as a
 * block's `backdrop` to replace it, or `null` for none.
 */
function StageBackdrop({ className }: StageBackdropProps) {
  return (
    <div
      data-slot="stage-backdrop"
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 -z-1 bg-(--mkt-wash)", className)}
    />
  )
}

export { StageBackdrop }
export type { StageBackdropProps }
