import * as React from "react"

import { EXAMPLE_QUESTIONS } from "@/registry/default/marketing/foundation/example-questions"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingQuestion } from "@/registry/default/marketing/foundation/types"

interface FaqOpenGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Four to six short ones. */
  questions?: MarketingQuestion[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/** Every answer in view. For a few questions that all deserve reading. */
export function FaqOpenGrid({
  title = "What people check first.",
  description,
  questions = EXAMPLE_QUESTIONS.filter((_, index) => index !== 2).slice(0, 4),
  id,
  className,
}: FaqOpenGridProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />
        <dl className="m-0 mt-(--mkt-head-gap) grid gap-x-[clamp(2rem,1rem+5vw,6rem)] gap-y-10 md:grid-cols-2 md:gap-y-14">
          {questions.map((item) => (
            <div key={item.question} className="border-t-[0.5px] border-(--mkt-line-strong) pt-6">
              <dt className="mkt-title text-(--mkt-ink)">{item.question}</dt>
              <dd className="mkt-body m-0 mt-2.5 max-w-[34rem] [&_a]:underline [&_a]:underline-offset-4 [&_p+p]:mt-3 [&_p]:m-0">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FaqOpenGridProps }
