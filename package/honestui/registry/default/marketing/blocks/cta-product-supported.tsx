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
import { WorkflowStepsScene } from "@/registry/default/marketing/scenes/workflow-steps"

interface CtaProductSupportedProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /** Replaces the default product scene. */
  visual?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "Book a demo", href: "#demo" },
]

/** The closing message beside the thing it asks you to set up. */
export function CtaProductSupported({
  title = "Set up your first approval in ten minutes.",
  description = "Choose a document, name the people, pick a date. Recto does the asking.",
  actions = DEFAULT_ACTIONS,
  backdrop = <StageBackdrop />,
  visual,
  id,
  className,
}: CtaProductSupportedProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash) lg:grid-cols-12">
          <div className="flex flex-col p-7 sm:p-11 lg:col-span-5 lg:p-14 lg:pe-8">
            <MarketingHeading id={titleId}>{title}</MarketingHeading>
            <p className="mkt-lead mt-5">{description}</p>
            <ActionGroup actions={actions} className="mt-8 lg:mt-auto lg:pt-14" />
          </div>
          <ProductStage
            backdrop={backdrop}
            className="flex items-center rounded-none px-5 py-10 sm:px-14 lg:col-span-7 lg:min-h-[33rem]"
          >
            {visual ?? (
              <ProductFrame
                label="The five steps of an approval, from draft to publish. Three are complete and Support is due on Thursday."
                className="mx-auto w-full max-w-[27rem]"
              >
                <WorkflowStepsScene />
              </ProductFrame>
            )}
          </ProductStage>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaProductSupportedProps }
