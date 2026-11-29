import * as React from "react"

import { cn } from "@/lib/utils"

import { ThemedImage } from "./media-frame"
import type { MarketingImage } from "./types"

interface ProductFrameProps extends React.ComponentProps<"div"> {
  /** What the preview shows, for people who cannot see it. */
  label: string
}

/**
 * The elevated treatment for an interface preview. Its contents are a picture
 * of a product: they are announced as one image and cannot be focused.
 */
function ProductFrame({ label, className, children, ...props }: ProductFrameProps) {
  return (
    <div
      data-slot="product-frame"
      role="img"
      aria-label={label}
      className={cn("mkt-frame @container text-left", className)}
      {...props}
    >
      <div aria-hidden="true" inert className="h-full select-none">
        {children}
      </div>
    </div>
  )
}

type StageGround = MarketingImage | React.ReactElement | null

interface ProductStageProps extends React.ComponentProps<"div"> {
  /** An image or an element behind the preview. Without one, the stage is a flat tint. */
  backdrop?: StageGround
  priority?: boolean
}

/** The ground a product frame stands on. It crops whatever runs past it. */
function ProductStage({
  backdrop,
  priority,
  className,
  children,
  ...props
}: ProductStageProps) {
  return (
    <div
      data-slot="product-stage"
      className={cn(
        "relative isolate overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash)",
        className
      )}
      {...props}
    >
      {React.isValidElement(backdrop)
        ? backdrop
        : backdrop && (
            <ThemedImage
              image={backdrop as MarketingImage}
              priority={priority}
              className="-z-1"
            />
          )}
      {children}
    </div>
  )
}

export { ProductFrame, ProductStage }
export type { ProductFrameProps, ProductStageProps, StageGround }
