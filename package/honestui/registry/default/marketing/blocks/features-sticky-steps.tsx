"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ProductFrame, ProductStage } from "@/registry/default/marketing/foundation/product-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import { ApprovalPanelScene } from "@/registry/default/marketing/scenes/approval-panel"
import { DocumentReviewScene } from "@/registry/default/marketing/scenes/document-review"
import { VersionCompareScene } from "@/registry/default/marketing/scenes/version-compare"
import { WorkflowStepsScene } from "@/registry/default/marketing/scenes/workflow-steps"

interface StickyStep {
  title: string
  description: string
  /** Your interface, or a picture of it. */
  scene: React.ReactNode
  /** Describes the scene for people who cannot see it. */
  sceneLabel: string
  /**
   * `fill` runs a wide screen off the stage's edges. `center` sets a small
   * panel in the middle at its natural height.
   */
  fit?: "fill" | "center"
}

interface FeaturesStickyStepsProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three to five steps, in order. */
  steps?: StickyStep[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_STEPS: StickyStep[] = [
  {
    title: "Write the change",
    description:
      "Edit in Recto or drop in a Word file. Every change is tracked against the version people last approved, with the name of whoever made it.",
    scene: <VersionCompareScene />,
    sceneLabel:
      "Version 4 of a returns policy compared with version 3. The return window changes from 30 to 45 days, and refunds from 14 days to 5 working days.",
    fit: "fill",
  },
  {
    title: "Ask the right people",
    description:
      "Pick reviewers once per kind of document. Legal, Finance and Support each get their turn, in the order the policy needs.",
    scene: <WorkflowStepsScene />,
    sceneLabel:
      "Five steps: draft, then Legal, Finance and Support review, then publish. Three are complete and Support is due on Thursday.",
    fit: "center",
  },
  {
    title: "Settle it in the margin",
    description:
      "Questions sit beside the sentence they are about. Resolve one and the thread closes, so the open ones are the ones that matter.",
    scene: <DocumentReviewScene />,
    sceneLabel:
      "A returns policy in review, with comments from Tomás and Priya beside the return window.",
    fit: "fill",
  },
  {
    title: "Sign, and it publishes",
    description:
      "When the last person approves, the exact version they read goes live. Change a word afterward and the approvals start again.",
    scene: <ApprovalPanelScene />,
    sceneLabel:
      "An approval panel. Ines in Legal and Tomás in Finance have approved. Priya in Support is due on Thursday at 17:00.",
    fit: "center",
  },
]

function StepFrame({ step, inline = false }: { step: StickyStep; inline?: boolean }) {
  if (step.fit === "center") {
    return (
      <div
        className={cn("grid place-items-center", inline ? "p-4 sm:p-8" : "absolute inset-0 p-10")}
      >
        <ProductFrame label={step.sceneLabel} className="w-full max-w-[27rem]">
          {step.scene}
        </ProductFrame>
      </div>
    )
  }
  return inline ? (
    <div className="px-3.5 pt-3.5 sm:px-8 sm:pt-8">
      <ProductFrame label={step.sceneLabel} className="h-[19rem] rounded-b-none sm:h-[26rem]">
        {step.scene}
      </ProductFrame>
    </div>
  ) : (
    <ProductFrame
      label={step.sceneLabel}
      className="absolute start-[7%] top-[9%] h-[44rem] w-[60rem]"
    >
      {step.scene}
    </ProductFrame>
  )
}

/** Steps that scroll past a pinned frame. The frame shows the step on the reading line. */
export function FeaturesStickySteps({
  title = "From first draft to signed, in four steps.",
  description = "The same document moves through every step. Nobody forwards it, renames it or asks which copy is current.",
  steps = DEFAULT_STEPS,
  id,
  className,
}: FeaturesStickyStepsProps) {
  const titleId = React.useId()
  const [active, setActive] = React.useState(0)
  const items = React.useRef<(HTMLLIElement | null)[]>([])

  // A step is current while it crosses the middle of the viewport.
  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = items.current.indexOf(entry.target as HTMLLIElement)
          if (index !== -1) setActive(index)
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    )
    for (const node of items.current) if (node) observer.observe(node)
    return () => observer.disconnect()
  }, [steps.length])

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />

        <div className="mt-(--mkt-head-gap) grid gap-x-[clamp(2.5rem,1rem+4vw,5rem)] lg:grid-cols-12">
          <ol className="m-0 list-none space-y-16 p-0 sm:space-y-20 lg:col-span-5 lg:space-y-0">
            {steps.map((step, index) => {
              const current = index === active
              return (
                <li
                  key={step.title}
                  ref={(node) => {
                    items.current[index] = node
                  }}
                  aria-current={current ? "step" : undefined}
                  className="relative lg:flex lg:min-h-[70svh] lg:flex-col lg:justify-center lg:ps-8"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 start-0 hidden w-px bg-(--mkt-line-strong) lg:block"
                  >
                    <span
                      className={cn(
                        "absolute inset-x-[-0.5px] top-1/2 h-[min(14rem,60%)] -translate-y-1/2 bg-(--mkt-accent) motion-safe:transition-opacity motion-safe:duration-300",
                        current ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </span>
                  <h3
                    data-slot="marketing-heading"
                    className={cn(
                      "mkt-title m-0 [font-size:clamp(1.5rem,1.2rem+1vw,2rem)] leading-[1.15] tracking-[-0.03em] motion-safe:transition-colors motion-safe:duration-300",
                      current ? "text-(--mkt-ink)" : "text-(--mkt-ink) lg:text-(--mkt-ink-soft)"
                    )}
                  >
                    {step.title}
                  </h3>
                  <p
                    className={cn(
                      "mkt-body mt-3 max-w-[28rem] [font-size:1.0625rem] motion-safe:transition-colors motion-safe:duration-300",
                      current && "lg:text-(--mkt-ink)"
                    )}
                  >
                    {step.description}
                  </p>

                  <ProductStage className="mt-7 lg:hidden">
                    <StepFrame step={step} inline />
                  </ProductStage>
                </li>
              )
            })}
          </ol>

          <div className="hidden lg:col-span-7 lg:block">
            <ProductStage className="sticky top-[12vh] h-[76vh] max-h-[44rem]">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  aria-hidden={index === active ? undefined : true}
                  className={cn(
                    "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                    index === active ? "opacity-100" : "pointer-events-none opacity-0"
                  )}
                >
                  <StepFrame step={step} />
                </div>
              ))}
            </ProductStage>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesStickyStepsProps, StickyStep }
