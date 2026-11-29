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
import { ApprovalPanelScene } from "@/registry/default/marketing/scenes/approval-panel"

interface HeroSplitProductProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** One or two short facts under the actions. */
  facts?: string[]
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /** Replaces the default product scene. Positioned inside the stage. */
  visual?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "Book a demo", href: "#demo" },
]

/**
 * Five columns of message, seven of product. The headline starts on the same
 * line as the panel, so the picture answers the sentence beside it.
 */
export function HeroSplitProduct({
  title = "Approvals that don’t need chasing.",
  description = "Ask once. Recto keeps the version still, shows who has answered, and publishes when the last person says yes.",
  actions = DEFAULT_ACTIONS,
  facts = ["Reviewers are always free", "No card to start"],
  backdrop = <StageBackdrop />,
  visual,
  id,
  className,
}: HeroSplitProductProps) {
  const titleId = React.useId()

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(2rem, 1.4rem + 1.6vw, 3rem)" }}
    >
      <MarketingContainer size="wide">
        <div className="grid gap-x-[clamp(2rem,1rem+3vw,4rem)] gap-y-11 lg:grid-cols-12">
          <div className="flex flex-col lg:col-span-5 lg:pt-[8.25rem]">
            <MarketingHeading
              as="h1"
              size="product"
              id={titleId}
              className="mkt-enter -ms-[0.04em] pt-6 lg:pt-0"
            >
              {title}
            </MarketingHeading>
            <p
              className="mkt-enter mkt-lead mt-6 max-w-[30rem]"
              style={{ "--mkt-step": 1 } as React.CSSProperties}
            >
              {description}
            </p>
            <ActionGroup
              actions={actions}
              className="mkt-enter mt-8"
              style={{ "--mkt-step": 2 } as React.CSSProperties}
            />
            {facts.length > 0 && (
              <ul className="mkt-meta m-0 mt-5 flex list-none flex-wrap gap-x-6 gap-y-1 p-0">
                {facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            )}
          </div>

          <ProductStage
            backdrop={backdrop}
            priority
            className="px-5 py-10 sm:px-12 sm:py-16 lg:col-span-7 lg:h-[46rem] lg:max-h-[calc(100svh-8rem)] lg:min-h-[40rem] lg:px-0 lg:py-0"
          >
            {visual ?? (
              <ProductFrame
                label="An approval panel for a returns policy. Legal and Finance have approved. Support is due on Thursday at 17:00."
                className="mkt-settle mx-auto w-full max-w-[27rem] lg:absolute lg:start-1/2 lg:top-[7.75rem] lg:-ms-[13.5rem] lg:w-[27rem]"
              >
                <div className="[zoom:1.08]">
                  <ApprovalPanelScene />
                </div>
              </ProductFrame>
            )}
          </ProductStage>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HeroSplitProductProps }
