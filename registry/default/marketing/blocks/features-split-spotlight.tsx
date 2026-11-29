import * as React from "react"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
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
import type {
  MarketingLink,
} from "@/registry/default/marketing/foundation/types"
import { ApprovalPanelScene } from "@/registry/default/marketing/scenes/approval-panel"
import { VersionCompareScene } from "@/registry/default/marketing/scenes/version-compare"

interface SpotlightDetail {
  title: string
  description: string
}

interface FeaturesSplitSpotlightProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Up to three. Each one names something the visitor can see in the picture. */
  details?: SpotlightDetail[]
  link?: MarketingLink
  /** Puts the picture on the left. */
  reverse?: boolean
  /** What the frame stands on: an image, an element, or null for a flat tint. */
  backdrop?: StageGround
  /** Replaces the default product scene. Positioned inside the stage. */
  visual?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_DETAILS: SpotlightDetail[] = [
  {
    title: "One version, locked",
    description: "Approvals belong to a version. Change a word and the count starts again.",
  },
  {
    title: "A due date people can see",
    description: "Reviewers get one reminder the day before, and none after they answer.",
  },
  {
    title: "A record you can export",
    description: "Who approved what, and when, on one page your auditor can read.",
  },
]

function DefaultVisual() {
  return (
    <>
      <ProductFrame
        label="Version 4 of a returns policy, with two tracked changes."
        className="absolute start-[7%] top-[6%] hidden h-[26rem] w-[46rem] sm:block"
      >
        <VersionCompareScene />
      </ProductFrame>
      <ProductFrame
        label="An approval panel. Legal and Finance have approved. Support is due on Thursday at 17:00."
        className="relative mx-auto w-full max-w-[24rem] sm:absolute sm:end-[7%] sm:bottom-[5.5%] sm:w-[23rem]"
      >
        <ApprovalPanelScene />
      </ProductFrame>
    </>
  )
}

/** One feature, shown at a size where its text can be read. */
export function FeaturesSplitSpotlight({
  title = "Everyone signs the same page.",
  description = "Ask for approval and Recto holds that exact version still. People read it, answer it, and the document publishes itself when the last one says yes.",
  details = DEFAULT_DETAILS,
  link = { label: "How approvals work", href: "#approvals" },
  reverse = false,
  backdrop = <StageBackdrop />,
  visual,
  id,
  className,
}: FeaturesSplitSpotlightProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid items-stretch gap-x-[clamp(2.5rem,1rem+4vw,5rem)] gap-y-12 lg:grid-cols-12">
          <div
            className={cn(
              "flex flex-col lg:col-span-5 lg:py-3",
              reverse && "lg:order-last"
            )}
          >
            <MarketingHeading id={titleId}>{title}</MarketingHeading>
            <p className="mkt-lead mt-5">{description}</p>
            {link && <TextLink link={link} className="mt-6 self-start" />}

            <dl className="m-0 mt-auto pt-10">
              {details.map((detail) => (
                <div
                  key={detail.title}
                  className="border-t-[0.5px] border-(--mkt-line-strong) py-4.5 last:pb-0"
                >
                  <dt className="text-[1rem] leading-6 tracking-[-0.012em] [font-weight:500]">
                    {detail.title}
                  </dt>
                  <dd className="mkt-body m-0 mt-0.5 [font-size:0.9375rem]">
                    {detail.description}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <ProductStage
            backdrop={backdrop}
            className="p-5 sm:h-[38rem] sm:p-0 lg:col-span-7 lg:h-[42rem]"
          >
            {visual ?? <DefaultVisual />}
          </ProductStage>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesSplitSpotlightProps, SpotlightDetail }
