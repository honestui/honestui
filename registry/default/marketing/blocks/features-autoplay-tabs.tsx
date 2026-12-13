"use client"

import * as React from "react"
import { Pause, Play } from "honestui/icons"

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
  /** Milliseconds each tab stays before the next. Choosing a tab pauses the timer until playback is resumed. */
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
      <div className="min-h-0 flex-1 border-t border-(--mkt-line) bg-(--mkt-frame-inset)">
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
  title = (
    <>
      {/* Kept together so the first line never ends on a lone "a". */}
      Every part of <span className="whitespace-nowrap">a review,</span> in one place.
    </>
  ),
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

  const running = !stopped && !reduce && inView && tabs.length > 1 && interval > 0

  // Only count down while the tabs can be seen.
  React.useEffect(() => {
    const node = root.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.25), {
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
              elapsed.current = 0
              setActive(value as number)
            }}
          >
            {/* One stage holds the whole control: a switcher docked at the
                top whose selected segment fills as its time runs out, the
                selected feature's sentence, and the product under it. */}
            <ProductStage className="px-3.5 pt-5 sm:px-10 sm:pt-8 lg:px-16 lg:pt-10">
              <div className="mx-auto flex w-fit max-w-full items-center gap-2">
                <TabsList
                  ref={list}
                  onFocusCapture={() => setStopped(true)}
                  onPointerDown={() => setStopped(true)}
                  activateOnFocus
                  aria-label="Features"
                  indicatorClassName="rounded-full bg-(--mkt-ink) shadow-none"
                  className={cn(
                    "min-w-0 w-fit max-w-full flex-nowrap justify-start gap-1 rounded-full bg-(--mkt-frame) p-1.5 shadow-(--mkt-frame-shadow)",
                    "snap-x snap-mandatory overflow-x-auto scroll-px-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  )}
                >
                  {tabs.map((tab, index) => {
                    const selected = index === active
                    return (
                      <TabsTab
                        key={tab.title}
                        value={index}
                        className={cn(
                          "h-11 flex-none snap-start rounded-full px-5 text-[0.9375rem] leading-5 tracking-[-0.01em] whitespace-nowrap",
                          "text-(--mkt-ink-soft) data-active:text-(--mkt-paper)! [&:focus-visible]:outline-offset-2",
                          "[&:not([data-active]):hover]:bg-[color-mix(in_oklch,var(--mkt-ink)_7%,transparent)] motion-safe:[&:not([data-active])]:transition-colors"
                        )}
                      >
                        {tab.title}
                        {/* Time left on this tab, drawn inside the selected segment. */}
                        {selected && running && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-5 bottom-1.5 h-0.5 overflow-hidden rounded-full bg-[color-mix(in_oklch,var(--mkt-paper)_24%,transparent)]"
                          >
                            <span
                              ref={bar}
                              className="block h-full origin-left rounded-full bg-(--mkt-paper)"
                              style={{ transform: "scaleX(0)" }}
                            />
                          </span>
                        )}
                      </TabsTab>
                    )
                  })}
                </TabsList>
                {!reduce && tabs.length > 1 && interval > 0 && (
                  <button
                    type="button"
                    onClick={() => setStopped((value) => !value)}
                    aria-label={stopped ? "Play the features" : "Pause the features"}
                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-(--mkt-frame) text-(--mkt-ink-soft) shadow-(--mkt-frame-shadow) hover:text-(--mkt-ink) focus-visible:[outline:var(--hui-focus-ring)] active:motion-safe:scale-95 motion-safe:transition-[color,scale]"
                  >
                    {stopped ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
                  </button>
                )}
              </div>

              <p
                key={active}
                aria-hidden="true"
                className="mkt-body mkt-swap mx-auto mt-5 max-w-[44ch] text-center text-(--mkt-ink-soft) sm:mt-6 lg:text-[1.0625rem]"
              >
                {tabs[active]?.description}
              </p>

              {tabs.map((tab, index) => (
                <TabsPanel key={tab.title} value={index} className="mt-6 rounded-t-(--mkt-radius-frame) sm:mt-8">
                  <p className="sr-only">{tab.description}</p>
                  <ProductFrame
                    label={tab.sceneLabel}
                    className="mkt-swap mx-auto h-[26rem] max-w-[64rem] rounded-b-none sm:h-[30rem] lg:h-[34rem]"
                  >
                    {tab.scene}
                  </ProductFrame>
                </TabsPanel>
              ))}
            </ProductStage>
          </Tabs>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FeaturesAutoplayTabsProps, AutoplayTab }
