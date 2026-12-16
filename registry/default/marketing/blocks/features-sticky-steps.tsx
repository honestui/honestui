"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ProductFrame, ProductStage } from "@/registry/default/marketing/foundation/product-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import { Check, CircleCheck, Plus } from "honestui/icons"
import { SceneAvatar, SceneBar, CAST, SceneMeta, SceneRoot } from "@/registry/default/marketing/scenes/parts"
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
  /** Optional artwork behind each frame. */
  backdrop?: React.ReactNode
  /** Three to five steps, in order. */
  steps?: StickyStep[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const MARK =
  "rounded-(--hui-radius-1) bg-[color-mix(in_oklch,var(--hui-attention-9)_28%,transparent)] px-1 whitespace-nowrap"

/** A paragraph with the discussion beside it: one thread resolved, one open. */
function MarginScene() {
  return (
    <SceneRoot className="flex flex-col">
      <SceneBar>
        <span className="truncate [font-weight:500]">Returns policy, EU</span>
        <SceneMeta className="ms-auto tabular-nums">1 open</SceneMeta>
      </SceneBar>
      <div className="grid @sm:grid-cols-[minmax(0,1fr)_13.5rem]">
        <div className="px-5 py-6">
          <p className="m-0 mkt-serif text-[1.625rem] leading-8 tracking-[-0.025em]">Return window</p>
          <p className="m-0 mt-3 text-[0.875rem] leading-[1.7]">
            Customers can return unworn items within{" "}
            <span className="text-(--mkt-ink-faint) line-through decoration-1">30</span> 45 days of delivery.
            Orders placed between 15 November and 24 December can be returned until{" "}
            <span className={MARK}>31 January</span>.
          </p>
        </div>
        <div className="flex flex-col gap-2.5 border-t border-(--mkt-line) bg-(--mkt-frame-inset) p-3 @sm:border-s @sm:border-t-0">
          <div className="hidden rounded-(--mkt-radius-control) px-2.5 py-2 text-(--mkt-ink-soft) @sm:block">
            <div className="flex items-center gap-2">
              <SceneAvatar who="tomas" className="opacity-60" />
              <span className="text-[0.8125rem]">Tomás · Resolved</span>
            </div>
            <p className="m-0 mt-1.5 text-[0.8125rem] leading-5 line-through decoration-(--mkt-line-strong)">
              30 days is too short for gifts.
            </p>
          </div>
          <div className="rounded-(--mkt-radius-control) bg-(--mkt-frame) px-2.5 py-2.5 shadow-(--mkt-frame-shadow)">
            <div className="flex items-center gap-2">
              <SceneAvatar who="priya" />
              <span className="[font-weight:500]">Priya</span>
              <SceneMeta>10:05</SceneMeta>
            </div>
            <p className="m-0 mt-1.5 text-[0.8125rem] leading-5">
              On <span className={MARK}>31 January</span>, what time does the window close?
            </p>
          </div>
        </div>
      </div>
    </SceneRoot>
  )
}

function PublishedScene() {
  return (
    <SceneRoot>
      <div className="flex items-center gap-3 border-b border-(--mkt-line) px-4 py-5 @xs:px-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400">
          <CircleCheck className="size-5" />
        </span>
        <div>
          <p className="text-base font-medium">Returns policy, EU</p>
          <SceneMeta>Published · Version 4</SceneMeta>
        </div>
      </div>
      <div className="divide-y divide-(--mkt-line) px-4 @xs:px-6">
        {(["ines", "tomas", "priya"] as const).map((key, index) => (
          <div key={key} className="flex items-center gap-3 py-3.5">
            <SceneAvatar who={key} className="size-8" />
            <div className="min-w-0">
              <span className="block font-medium">{CAST[key].name}</span>
              <SceneMeta>{CAST[key].team}</SceneMeta>
            </div>
            <SceneMeta className="ms-auto hidden tabular-nums @xs:block">
              {["Tue 14:10", "Wed 9:44", "Thu 11:08"][index]}
            </SceneMeta>
            <Check className="ms-auto size-4 text-emerald-700 @xs:ms-0 dark:text-emerald-400" />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-dashed border-(--mkt-line-strong) bg-(--mkt-frame-inset) px-4 py-4 @xs:px-6">
        <span className="font-medium">3 of 3 approved</span>
        <SceneMeta className="ms-auto">Record #EU-004</SceneMeta>
      </div>
    </SceneRoot>
  )
}

const DEFAULT_STEPS: StickyStep[] = [
  {
    title: "Write the change",
    description:
      "Start in Recto or import a Word file. Reviewers see who changed each line since the last approved draft.",
    scene: (
      <div>
        <SceneBar className="bg-(--mkt-frame-inset)">
          <span className="truncate font-medium">Returns policy, EU</span>
          <SceneMeta className="ms-auto hidden @xs:block">2 edits</SceneMeta>
        </SceneBar>
        <VersionCompareScene />
      </div>
    ),
    sceneLabel:
      "Version 4 of a returns policy compared with version 3. The return window changes from 30 to 45 days, and refunds from 14 days to 5 working days.",
    fit: "center",
  },
  {
    title: "Ask the right people",
    description:
      "Choose an order for Legal, Finance and Support. Each team gets the document when it’s their turn.",
    scene: <WorkflowStepsScene />,
    sceneLabel:
      "Five steps: draft, then Legal, Finance and Support review, then publish. Three are complete and Support is due on Thursday.",
    fit: "center",
  },
  {
    title: "Settle it in the margin",
    description:
      "Highlight the sentence you want to discuss. Close the thread once everyone agrees on the wording.",
    scene: <MarginScene />,
    sceneLabel:
      "A paragraph of a returns policy with two comments in its margin. Tomás's note is resolved. Priya's question about 31 January is open.",
    fit: "center",
  },
  {
    title: "Publish the signed version",
    description: "The final approval puts that exact draft live. Recto saves a dated record of every decision.",
    scene: <PublishedScene />,
    sceneLabel:
      "Ines, Tomás and Priya approved version 4. Their decisions are saved with the published policy.",
    fit: "center",
  },
]

/** The registration marks stay put while the pages change. */
function DraftingGrid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-1 bg-[#e6effc] dark:bg-[#172135]"
    >
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#5389ce22_1px,transparent_1px),linear-gradient(to_bottom,#5389ce22_1px,transparent_1px)] bg-size-[32px_32px] bg-center [mask-image:linear-gradient(160deg,#000,transparent_85%)]" />
      <div className="absolute inset-x-4 top-4 hidden justify-between text-[#5685ba] sm:flex dark:text-[#7491b6]">
        <Plus className="size-4" />
        <Plus className="size-4" />
      </div>
    </div>
  )
}

function StepFrame({ step, inline = false }: { step: StickyStep; inline?: boolean }) {
  if (step.fit === "center") {
    return (
      <div
        className={cn(
          "grid min-w-0 grid-cols-1 place-items-center",
          inline ? "px-3 py-6 sm:p-12" : "absolute inset-0 px-9 xl:px-14"
        )}
      >
        <div className="relative isolate w-full max-w-[34rem]">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-1 -rotate-[3deg] rounded-(--mkt-radius-frame) border border-(--mkt-line) bg-(--mkt-frame) shadow-md"
          />
          <ProductFrame
            label={step.sceneLabel}
            className="w-full shadow-[0_18px_60px_-18px_#173c8047,0_1px_4px_#001b4210]"
          >
            {step.scene}
          </ProductFrame>
        </div>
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
    <ProductFrame label={step.sceneLabel} className="absolute start-[7%] top-[9%] h-[44rem] w-[60rem]">
      {step.scene}
    </ProductFrame>
  )
}

/** Follow the nearest step to the center, including on a keyboard jump or a restored scroll position. */
export function FeaturesStickySteps({
  title = "From draft to sign-off.",
  description,
  steps = DEFAULT_STEPS,
  backdrop = <DraftingGrid />,
  id,
  className,
}: FeaturesStickyStepsProps) {
  const titleId = React.useId()
  const [selected, setActive] = React.useState(0)
  const active = Math.min(selected, steps.length - 1)
  const items = React.useRef<(HTMLLIElement | null)[]>([])

  React.useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      let nearest = 0
      let distance = Infinity
      items.current.forEach((node, index) => {
        if (!node) return
        const rect = node.getBoundingClientRect()
        const offset = Math.abs(rect.top + rect.height / 2 - window.innerHeight / 2)
        if (offset < distance) {
          distance = offset
          nearest = index
        }
      })
      setActive(nearest)
    }
    const requestMeasure = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const resize = new ResizeObserver(requestMeasure)
    for (const node of items.current) if (node) resize.observe(node)
    requestMeasure()
    window.addEventListener("scroll", requestMeasure, { passive: true })
    window.addEventListener("resize", requestMeasure)
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", requestMeasure)
      window.removeEventListener("resize", requestMeasure)
    }
  }, [steps.length])

  const jump = (index: number) => {
    items.current[index]?.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    })
  }

  if (!steps.length) return null

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <div className="mt-(--mkt-head-gap) grid gap-x-[clamp(2.5rem,1rem+4vw,5rem)] lg:grid-cols-[0.78fr_1.22fr]">
          <ol className="m-0 min-w-0 list-none space-y-14 p-0 sm:space-y-20 lg:space-y-0">
            {steps.map((step, index) => {
              const current = index === active
              return (
                <li
                  key={step.title}
                  ref={(node) => {
                    items.current[index] = node
                  }}
                  aria-current={current ? "step" : undefined}
                  className="relative lg:flex lg:min-h-[max(20rem,49svh)] lg:flex-col lg:justify-center lg:py-10"
                >
                  <div className="flex items-center gap-4">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full border border-transparent bg-(--mkt-accent) text-sm font-medium text-(--hui-color-foreground-accent-emphasis) tabular-nums motion-safe:transition-colors motion-safe:duration-300",
                        !current && "lg:border-(--mkt-line-strong) lg:bg-transparent lg:text-(--mkt-ink-soft)"
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3
                      data-slot="marketing-heading"
                      className="mkt-title m-0 text-[clamp(1.375rem,1.12rem+0.96vw,1.875rem)] leading-[1.12] tracking-[-0.03em]"
                    >
                      {step.title}
                    </h3>
                  </div>
                  <p className="mkt-body mt-4 max-w-[31rem] text-[1.0625rem] lg:ms-13">{step.description}</p>

                  <ProductStage backdrop={<>{backdrop}</>} className="mt-6 rounded-[22px] lg:hidden">
                    <StepFrame step={step} inline />
                  </ProductStage>
                </li>
              )
            })}
          </ol>

          <div className="hidden min-w-0 lg:block">
            <ProductStage
              backdrop={<>{backdrop}</>}
              className="sticky top-[max(1rem,calc(50svh-18rem))] h-[clamp(28rem,90svh,36rem)] rounded-[24px]"
            >
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  aria-hidden={index === active ? undefined : true}
                  className={cn(
                    "absolute inset-x-0 top-0 bottom-14 motion-safe:transition-[opacity,translate,scale] motion-safe:duration-500 motion-safe:ease-out",
                    index === active
                      ? "opacity-100"
                      : cn(
                          "pointer-events-none opacity-0 motion-safe:scale-[0.975]",
                          index < active ? "motion-safe:-translate-y-4" : "motion-safe:translate-y-4"
                        )
                  )}
                >
                  <StepFrame step={step} />
                </div>
              ))}

              <div
                role="group"
                aria-label="Go to a step"
                className="absolute inset-x-0 bottom-5 mx-auto flex w-fit items-center gap-1 rounded-full border border-(--mkt-line) bg-(--mkt-frame) p-1 shadow-xs"
              >
                {steps.map((step, index) => (
                  <button
                    key={step.title}
                    type="button"
                    aria-current={active === index ? "step" : undefined}
                    aria-label={`Step ${index + 1}. ${step.title}`}
                    title={step.title}
                    onClick={() => jump(index)}
                    className={cn(
                      "group flex h-9 min-w-10 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-medium tabular-nums focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors",
                      index === active
                        ? "bg-(--mkt-ink) text-(--mkt-paper)"
                        : "text-(--mkt-ink-soft) hover:bg-(--mkt-wash) hover:text-(--mkt-ink)"
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </button>
                ))}
              </div>
            </ProductStage>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesStickyStepsProps, StickyStep }
