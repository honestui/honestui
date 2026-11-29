import * as React from "react"

import { cn } from "@/lib/utils"
import { ProductFrame } from "@/registry/default/marketing/foundation/product-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import { FileLibraryScene } from "@/registry/default/marketing/scenes/file-library"
import { ReviewScheduleScene } from "@/registry/default/marketing/scenes/review-schedule"
import { SignoffAnalyticsScene } from "@/registry/default/marketing/scenes/signoff-analytics"

interface GridFeature {
  title: string
  description: string
  visual: React.ReactNode
}

interface FeaturesAsymmetricGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The first is the main capability. Two or three more support it. */
  features?: GridFeature[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_FEATURES: GridFeature[] = [
  {
    title: "Every document knows where it stands",
    description:
      "Draft, waiting, approved. The state is part of the document, so nobody has to ask which copy is current.",
    visual: (
      <ProductFrame
        label="A folder of policies. Each row shows a version and a status, such as one approval left."
        className="absolute inset-x-6 top-0 bottom-0 rounded-b-none md:inset-x-8 lg:end-[-4rem]"
      >
        <FileLibraryScene />
      </ProductFrame>
    ),
  },
  {
    title: "Reviews that fit the week",
    description: "See who reads when, and what the publish date is waiting for.",
    visual: (
      <ProductFrame
        label="A week of reviews. Legal and Finance are done, Support is reading now, publishing is on Friday."
        className="absolute inset-x-6 top-0 bottom-6 md:inset-x-8 md:bottom-8"
      >
        <ReviewScheduleScene />
      </ProductFrame>
    ),
  },
  {
    title: "A shorter wait, measured",
    description: "Median days from first draft to final approval, for any team.",
    visual: (
      <ProductFrame
        label="Sample data. Median days to sign-off fall from 9.2 in April to 3.4 in October."
        className="absolute inset-x-6 top-0 bottom-6 md:inset-x-8 md:bottom-8"
      >
        <SignoffAnalyticsScene />
      </ProductFrame>
    ),
  },
]

/** One dominant panel and two or three smaller ones, read top to bottom. */
export function FeaturesAsymmetricGrid({
  title = "From first draft to the copy on file.",
  description = "Recto keeps the document, the discussion and the decision in one place, so the last version is easy to find and easy to trust.",
  features = DEFAULT_FEATURES,
  id,
  className,
}: FeaturesAsymmetricGridProps) {
  const titleId = React.useId()
  const [main, ...rest] = features

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        <div className="mt-(--mkt-head-gap) grid gap-3 sm:gap-4 lg:grid-cols-12">
          {main && (
            <FeaturePanel
              feature={main}
              className={cn(
                "min-h-[31rem] lg:col-span-7",
                rest.length === 2 && "lg:row-span-2",
                rest.length === 3 && "lg:col-span-12 lg:min-h-[34rem]"
              )}
                    />
          )}
          {rest.map((feature) => (
            <FeaturePanel
              key={feature.title}
              feature={feature}
              className={cn(
                "min-h-[25rem]",
                rest.length === 3 ? "lg:col-span-4" : "lg:col-span-5"
              )}
            />
          ))}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

function FeaturePanel({
  feature,
  className,
}: {
  feature: GridFeature
  className?: string
}) {
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash)",
        className
      )}
    >
      <div className={"p-6 md:p-8"}>
        <h3 data-slot="feature-title" className="mkt-title text-(--mkt-ink)">
          {feature.title}
        </h3>
        <p className="mkt-body mt-2 max-w-[27rem]">{feature.description}</p>
      </div>
      <div className="relative min-h-0 flex-1">{feature.visual}</div>
    </article>
  )
}

export type { FeaturesAsymmetricGridProps, GridFeature }
