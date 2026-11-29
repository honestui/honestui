import * as React from "react"
import {
  FileCheck as FileCheckIcon,
  History as HistoryIcon,
  MessageSquare as MessageIcon,
} from "honestui/icons"

import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"

interface ColumnFeature {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
  title: string
  description: string
}

interface FeaturesOpenColumnsProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three, with two or three lines each. */
  features?: ColumnFeature[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_FEATURES: ColumnFeature[] = [
  {
    icon: MessageIcon,
    title: "Talk where the words are",
    description:
      "Comments attach to the sentence they are about and close when that sentence changes.",
  },
  {
    icon: FileCheckIcon,
    title: "Approve one exact version",
    description:
      "A yes belongs to the text you read. If the text changes, Recto asks you again.",
  },
  {
    icon: HistoryIcon,
    title: "Trace it a year later",
    description:
      "Every version stays, with the names, dates and reasons that led to the next one.",
  },
]

/** Three benefits between fine rules, for the space right after a hero. */
export function FeaturesOpenColumns({
  title = "Fewer threads, one answer.",
  description,
  features = DEFAULT_FEATURES,
  id,
  className,
}: FeaturesOpenColumnsProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />
        <ul className="m-0 mt-(--mkt-head-gap) grid list-none p-0 md:grid-cols-3">
          {features.map(({ icon: Icon, ...feature }) => (
            <li
              key={feature.title}
              className="border-t-[0.5px] border-(--mkt-line-strong) py-7 md:border-s-[0.5px] md:border-t-0 md:px-8 md:py-1 md:first:border-s-0 md:first:ps-0 md:last:pe-0 lg:px-10"
            >
              <Icon aria-hidden="true" className="size-6 text-(--mkt-ink)" strokeWidth={1.5} />
              <h3 data-slot="feature-title" className="mkt-title mt-6 text-(--mkt-ink) md:mt-10">
                {feature.title}
              </h3>
              <p className="mkt-body mt-2">{feature.description}</p>
            </li>
          ))}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ColumnFeature, FeaturesOpenColumnsProps }
