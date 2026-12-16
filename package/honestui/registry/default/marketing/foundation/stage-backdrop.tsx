import { cn } from "@/lib/utils"

import { ThemedImage } from "./media-frame"
import "./marketing.css"

interface StageBackdropProps {
  /** @deprecated Kept for compatibility with earlier blocks. */
  ribSize?: number
  variant?: "folds" | "grid" | "paper"
  priority?: boolean
  className?: string
}

/** Layer behind a product preview. Replace the entire layer with a custom backdrop. */
function StageBackdrop({ variant = "folds", priority, className }: StageBackdropProps) {
  return (
    <div
      data-slot="stage-backdrop"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-1 overflow-hidden bg-(--mkt-wash)",
        variant === "grid" && "bg-[radial-gradient(ellipse_at_65%_75%,var(--mkt-accent-wash),transparent_85%)]",
        className
      )}
    >
      {variant === "folds" && (
        <ThemedImage
          image={{ src: "/marketing/folds.webp", alt: "" }}
          priority={priority}
          className="dark:brightness-[0.72]"
        />
      )}
      {variant === "grid" && (
        <div className="absolute inset-0 bg-[radial-gradient(circle,var(--mkt-line-strong)_0.8px,transparent_1px)] bg-size-[16px_16px] [mask-image:linear-gradient(120deg,transparent,black)]" />
      )}
      {variant === "paper" && (
        <div className="absolute -inset-1/3 rotate-[-28deg] bg-[repeating-linear-gradient(0deg,transparent,var(--mkt-frame)_21%,var(--mkt-line)_calc(21%+1px),transparent_25%)]" />
      )}
    </div>
  )
}

export { StageBackdrop }
export type { StageBackdropProps }
