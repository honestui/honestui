"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ProductFrame, ProductStage } from "@/registry/default/marketing/foundation/product-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import { DocumentReviewScene } from "@/registry/default/marketing/scenes/document-review"
import { FileLibraryScene } from "@/registry/default/marketing/scenes/file-library"
import { ReviewScheduleScene } from "@/registry/default/marketing/scenes/review-schedule"
import { VersionCompareScene } from "@/registry/default/marketing/scenes/version-compare"
import { WorkflowStepsScene } from "@/registry/default/marketing/scenes/workflow-steps"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)"

/** Reads the motion preference without a hydration mismatch: the server assumes motion. */
function usePrefersReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCE_QUERY)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false
  )
}

interface AutoplayTab {
  title: string
  /** One or two sentences, shown under the tab while it is selected. */
  description: string
  /** Your interface, or a picture of it. */
  scene: React.ReactNode
  /** Describes the scene for people who cannot see it. */
  sceneLabel: string
}

interface FeaturesAutoplayTabsProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three or four tabs. */
  tabs?: AutoplayTab[]
  /** Milliseconds each tab stays before the next. Choosing a tab stops the timer for good. */
  interval?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/** The week's reviews above the path the document takes through them. */
function ScheduleScene() {
  return (
    <div className="flex h-full flex-col">
      <div className="h-[14rem] shrink-0">
        <ReviewScheduleScene />
      </div>
      <div className="min-h-0 flex-1 border-t-[0.5px] border-(--mkt-line) bg-(--mkt-frame-inset)">
        <WorkflowStepsScene />
      </div>
    </div>
  )
}

const DEFAULT_TABS: AutoplayTab[] = [
  {
    title: "Comments in the margin",
    description:
      "Reviewers mark the sentence they mean. Each comment stays beside it until someone resolves it.",
    scene: <DocumentReviewScene />,
    sceneLabel:
      "A returns policy in review, with two tracked edits and comments from Finance and Support beside them.",
  },
  {
    title: "Any two versions",
    description: "See what changed since the last approval, word by word, and who changed it.",
    scene: <VersionCompareScene />,
    sceneLabel:
      "Version 4 of a returns policy compared with version 3. The return window changes from 30 to 45 days.",
  },
  {
    title: "A review on the calendar",
    description:
      "Each reviewer gets a day, not an open-ended request. The publish date follows from the plan.",
    scene: <ScheduleScene />,
    sceneLabel:
      "A week of reviews. Legal and Finance are done, Support reviews Wednesday and Thursday, and the policy goes live on Friday.",
  },
  {
    title: "One library, one truth",
    description:
      "Every document with its current version and state, so nobody asks which file is final.",
    scene: <FileLibraryScene />,
    sceneLabel:
      "A library of nine documents, each with its version, who reviews it and whether it is approved.",
  },
]

/** A section of large tabs that advance on their own until someone picks one. */
export function FeaturesAutoplayTabs({
  title = "Every part of a review, in one place.",
  description = "Recto replaces the thread, the shared drive and the calendar invite. Here is what each one becomes.",
  tabs = DEFAULT_TABS,
  interval = 6000,
  id,
  className,
}: FeaturesAutoplayTabsProps) {
  const titleId = React.useId()
  const reduce = usePrefersReducedMotion()
  const [active, setActive] = React.useState(0)
  const [stopped, setStopped] = React.useState(false)
  const [inView, setInView] = React.useState(false)
  const root = React.useRef<HTMLDivElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const bar = React.useRef<HTMLSpanElement>(null)
  const elapsed = React.useRef(0)

  const running = !stopped && !reduce && inView && tabs.length > 1

  // Only count down while the tabs can be seen.
  React.useEffect(() => {
    const node = root.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    if (!running) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      elapsed.current += Math.min(now - last, 100)
      last = now
      if (elapsed.current >= interval) {
        elapsed.current = 0
        setActive((current) => (current + 1) % tabs.length)
      }
      if (bar.current) bar.current.style.transform = `scaleX(${elapsed.current / interval})`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, interval, tabs.length])

  // On a phone the tabs scroll sideways: keep the selected one in view.
  React.useEffect(() => {
    const row = list.current
    const tab = row?.querySelector<HTMLElement>('[data-slot="tabs-trigger"][data-active]')
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return
    const gutter = parseFloat(getComputedStyle(row).paddingInlineStart) || 0
    row.scrollTo({ left: tab.offsetLeft - gutter, behavior: reduce ? "auto" : "smooth" })
  }, [active, reduce])

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <div ref={root} className="mt-(--mkt-head-gap)">
          <Tabs
            value={active}
            onValueChange={(value) => {
              setStopped(true)
              setActive(value as number)
            }}
          >
            <TabsList
              ref={list}
              variant="plain"
              activateOnFocus
              aria-label="Features"
              indicatorClassName="hidden"
              className={cn(
                "items-stretch justify-start gap-x-(--mkt-column-gap)",
                "-mx-(--mkt-gutter) snap-x snap-mandatory overflow-x-auto px-(--mkt-gutter) scroll-px-(--mkt-gutter) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                "md:mx-0 md:grid md:snap-none md:overflow-visible md:px-0",
                tabs.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"
              )}
            >
              {tabs.map((tab, index) => {
                const selected = index === active
                return (
                  <TabsTab
                    key={tab.title}
                    value={index}
                    className={cn(
                      "group/tab h-auto! w-[72%] max-w-[18rem] flex-none! snap-start flex-col items-start justify-start rounded-none border-b-0! px-0! pt-5 pb-1 text-left whitespace-normal md:w-auto md:max-w-none",
                      "text-(--mkt-ink-soft) data-active:text-(--mkt-ink) [&:focus-visible]:outline-offset-[6px] [&:hover]:text-(--mkt-ink)"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px overflow-hidden bg-(--mkt-line-strong)"
                    >
                      {selected && (
                        <span
                          ref={running ? bar : undefined}
                          className="block h-full origin-left bg-(--mkt-accent)"
                          style={{ transform: running ? "scaleX(0)" : "none" }}
                        />
                      )}
                    </span>
                    <span className="mkt-title block [font-size:clamp(1.375rem,1.1rem+0.95vw,1.75rem)] leading-[1.18] tracking-[-0.028em]">
                      {tab.title}
                    </span>
                  </TabsTab>
                )
              })}
            </TabsList>

            {/* Under each tab on a wide screen; one line under the row on a phone. */}
            <div
              aria-hidden="true"
              className={cn(
                "mt-3 hidden gap-x-(--mkt-column-gap) md:grid",
                tabs.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"
              )}
            >
              {tabs.map((tab, index) => (
                <p
                  key={tab.title}
                  className={cn(
                    "mkt-body max-w-[19rem] motion-safe:transition-opacity motion-safe:duration-300",
                    index === active ? "opacity-100" : "opacity-0"
                  )}
                >
                  {tab.description}
                </p>
              ))}
            </div>
            <p key={active} aria-hidden="true" className="mkt-body mkt-swap mt-3 md:hidden">
              {tabs[active]?.description}
            </p>

            {tabs.map((tab, index) => (
              <TabsPanel
                key={tab.title}
                value={index}
                className="mt-8 rounded-(--mkt-radius-panel) md:mt-10"
              >
                <p className="sr-only">{tab.description}</p>
                <ProductStage className="px-3.5 pt-3.5 sm:px-10 sm:pt-10 lg:px-16 lg:pt-14">
                  <ProductFrame
                    label={tab.sceneLabel}
                    className="mkt-swap mx-auto h-[24rem] max-w-[64rem] rounded-b-none sm:h-[28rem] lg:h-[31rem]"
                  >
                    {tab.scene}
                  </ProductFrame>
                </ProductStage>
              </TabsPanel>
            ))}
          </Tabs>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesAutoplayTabsProps, AutoplayTab }
