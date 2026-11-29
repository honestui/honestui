import * as React from "react"

import { EXAMPLE_QUESTIONS } from "@/registry/default/marketing/foundation/example-questions"
import { QuestionList } from "@/registry/default/marketing/foundation/question-list"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingQuestion } from "@/registry/default/marketing/foundation/types"

interface FaqCenteredProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Five to eight. */
  questions?: MarketingQuestion[]
  /** The question to open at first. */
  defaultOpen?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/** A narrow list of questions under a short heading. */
export function FaqCentered({
  title = "Before you ask your team to switch",
  description = "Short answers to what people ask us in the first call.",
  questions = EXAMPLE_QUESTIONS,
  defaultOpen,
  id,
  className,
}: FaqCenteredProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer size="prose">
        <SectionHeading align="center" titleId={titleId} title={title} description={description} />
        <QuestionList
          questions={questions}
          defaultOpen={defaultOpen}
          className="mt-(--mkt-head-gap)"
        />
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FaqCenteredProps }
