import * as React from "react"

import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"

interface CtaEditorialStatementProps {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/** A large closing line, one action, and a lot of quiet around them. */
export function CtaEditorialStatement({
  title = "Send the next one for approval, not for feedback.",
  description = "Bring one document and the people who sign it. Most teams publish their first version the same week.",
  actions = [{ label: "Start free", href: "#start" }],
  id,
  className,
}: CtaEditorialStatementProps) {
  const titleId = React.useId()

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingBlock: "clamp(4rem, 2.5rem + 6vw, 8rem)" }}
    >
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-8 border-t-[0.5px] border-(--mkt-line-strong) pt-[clamp(3rem,2rem+4vw,6rem)] lg:grid-cols-12 lg:[align-items:last_baseline]">
          <MarketingHeading
            size="hero"
            id={titleId}
            className="-ms-[0.04em] max-w-[11.5em] lg:col-span-8"
          >
            {title}
          </MarketingHeading>
          <div className="max-w-[28rem] lg:col-span-4">
            <p className="mkt-lead">{description}</p>
            <ActionGroup actions={actions} className="mt-7" />
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CtaEditorialStatementProps }
