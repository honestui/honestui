import * as React from "react"

import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"

interface CtaContainedPanelProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "Book a demo", href: "#demo" },
]

/** One contrasting panel: the line on the left, the actions on the right. */
export function CtaContainedPanel({
  title = "Try it on the document you are waiting on.",
  description = "Reviewers are free, and so are your first ten documents.",
  actions = DEFAULT_ACTIONS,
  id,
  className,
}: CtaContainedPanelProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div
          data-theme="dark"
          data-mkt-surface="inverse"
          className="flex flex-col gap-8 rounded-(--mkt-radius-panel) bg-(--mkt-inverse) p-7 text-(--mkt-ink) sm:p-11 lg:flex-row lg:items-end lg:justify-between lg:gap-14 lg:px-14 lg:py-16"
        >
          <div className="max-w-[38rem]">
            <MarketingHeading id={titleId}>{title}</MarketingHeading>
            {description && <p className="mkt-lead mt-4">{description}</p>}
          </div>
          <ActionGroup actions={actions} className="shrink-0" />
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaContainedPanelProps }
