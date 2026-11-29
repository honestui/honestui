import * as React from "react"

import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  ProductFrame,
  ProductStage,
  type StageGround,
} from "@/registry/default/marketing/foundation/product-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import { StageBackdrop } from "@/registry/default/marketing/foundation/stage-backdrop"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { DocumentReviewScene } from "@/registry/default/marketing/scenes/document-review"

interface HeroCenteredProductProps {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /** Your interface, or a picture of it. Sits inside the product frame. */
  preview?: React.ReactNode
  /** Describes the preview for people who cannot see it. */
  previewLabel?: string
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "See how it works", href: "#product" },
]

/** A short message on the center line, and a product shown much wider. */
export function HeroCenteredProduct({
  eyebrow = "Document approval for operations teams",
  title = "Get to the version everyone signed off.",
  description = "Recto puts comments, changes and approvals in one place, so a document moves from draft to done without the email thread.",
  actions = DEFAULT_ACTIONS,
  backdrop = <StageBackdrop />,
  preview,
  previewLabel = "A returns policy in Recto. Two edits are tracked in the text. Legal and Finance have approved, and Support is due on Thursday.",
  id,
  className,
}: HeroCenteredProductProps) {
  const titleId = React.useId()

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(3rem, 1.8rem + 4.6vw, 6.5rem)" }}
    >
      <MarketingContainer>
        <div className="mx-auto flex max-w-[52rem] flex-col items-center text-center">
          {eyebrow && <p className="mkt-enter mkt-meta mb-5 [font-weight:500]">{eyebrow}</p>}
          <MarketingHeading
            as="h1"
            size="product"
            id={titleId}
            className="mkt-enter max-w-[13.5em]"
          >
            {title}
          </MarketingHeading>
          {description && (
            <p
              className="mkt-enter mkt-lead mt-6 max-w-[36rem]"
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              {description}
            </p>
          )}
          {actions.length > 0 && (
            <ActionGroup
              actions={actions}
              align="center"
              className="mkt-enter mt-8"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            />
          )}
        </div>
      </MarketingContainer>

      <MarketingContainer
        size="wide"
        className="mkt-enter mt-[clamp(2.75rem,2rem+2.6vw,4.5rem)]"
        style={{ "--mkt-step": 3 } as React.CSSProperties}
      >
        <ProductStage
          backdrop={backdrop}
          priority
          className="px-3.5 pt-3.5 sm:px-8 sm:pt-8 lg:px-[5.5rem] lg:pt-16"
        >
          <ProductFrame
            label={previewLabel}
            className="mx-auto h-[34rem] max-w-[75rem] rounded-b-none sm:h-[32rem] lg:h-[35rem]"
          >
            {preview ?? <DocumentReviewScene />}
          </ProductFrame>
        </ProductStage>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroCenteredProductProps }
