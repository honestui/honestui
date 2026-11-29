import * as React from "react"

import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { EXAMPLE_QUESTIONS } from "@/registry/default/marketing/foundation/example-questions"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import { QuestionList } from "@/registry/default/marketing/foundation/question-list"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingLink,
  MarketingPerson,
  MarketingQuestion,
} from "@/registry/default/marketing/foundation/types"

interface FaqSplitProps {
  title?: React.ReactNode
  description?: React.ReactNode
  questions?: MarketingQuestion[]
  defaultOpen?: number
  /** Who answers when the list does not. */
  contact?: {
    people: MarketingPerson[]
    title: string
    description: string
    link: MarketingLink
  }
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_CONTACT: NonNullable<FaqSplitProps["contact"]> = {
  people: [{ name: "Lena Hoff" }, { name: "Marcus Bell" }, { name: "Yuki Arai" }],
  title: "Something else?",
  description: "Lena, Marcus and Yuki answer within one working day.",
  link: { label: "Ask us", href: "#contact" },
}

/** The heading stays beside the questions, with a person to ask at its foot. */
export function FaqSplit({
  title = "Questions, answered plainly.",
  description = "The ones we hear most, about reviewers, versions, data and billing.",
  questions = EXAMPLE_QUESTIONS,
  defaultOpen = 0,
  contact = DEFAULT_CONTACT,
  id,
  className,
}: FaqSplitProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start lg:pe-10">
            <SectionHeading titleId={titleId} title={title} description={description} />
            {contact && (
              <div className="mt-9 hidden lg:block">
                <FaqContact contact={contact} />
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <QuestionList questions={questions} defaultOpen={defaultOpen} />
            {contact && (
              <div className="mt-9 lg:hidden">
                <FaqContact contact={contact} />
              </div>
            )}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

function FaqContact({ contact }: { contact: NonNullable<FaqSplitProps["contact"]> }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-6">
      <span className="flex -space-x-2">
        {contact.people.map((person) => (
          <Portrait
            key={person.name}
            person={person}
            size="sm"
            className="bg-(--mkt-frame) shadow-[0_0_0_2px_var(--mkt-wash),inset_0_0_0_0.5px_var(--mkt-line-strong)]"
          />
        ))}
      </span>
      <div>
        <p className="m-0 text-[1.0625rem] leading-6.5 tracking-[-0.014em] [font-weight:500]">
          {contact.title}
        </p>
        <p className="mkt-body [font-size:0.9375rem]">{contact.description}</p>
      </div>
      <TextLink link={contact.link} />
    </div>
  )
}

export type { FaqSplitProps }
