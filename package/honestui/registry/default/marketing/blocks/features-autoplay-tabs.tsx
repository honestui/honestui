"use client"

import * as React from "react"
import { CalendarDays, Folders, History, MessagesSquare, Pause, Play } from "honestui/icons"

import {
  ProductFrame,
  ProductStage,
  type StageGround,
} from "@/registry/default/marketing/foundation/product-frame"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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
  icon?: React.ComponentType<{ className?: string }>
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
  /** Optional art behind the gallery. Pass null for solid navy. */
  backdrop?: StageGround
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
      <div className="h-[14rem] shrink-0 @sm:h-[12.75rem]">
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
    title: "Comments",
    icon: MessagesSquare,
    description: "Keep the conversation next to the words you’re reviewing.",
    scene: <DocumentReviewScene />,
    sceneLabel:
      "A returns policy in review, with two tracked edits and comments from Finance and Support beside them.",
  },
  {
    title: "History",
    icon: History,
    description: "Compare drafts word by word and see who made each edit.",
    scene: <VersionCompareScene />,
    sceneLabel:
      "Version 4 of a returns policy compared with version 3. The return window changes from 30 to 45 days.",
  },
  {
    title: "Calendar",
    icon: CalendarDays,
    description: "Give each reviewer a deadline and plan the release.",
    scene: <ScheduleScene />,
    sceneLabel:
      "A week of reviews. Legal and Finance are done, Support reviews Wednesday and Thursday, and the policy goes live on Friday.",
  },
  {
    title: "Library",
    icon: Folders,
    description: "Find the latest version of any document at a glance.",
    scene: <FileLibraryScene />,
    sceneLabel:
      "A library of nine documents, each with its version, who reviews it and whether it is approved.",
  },
]

/** A section of large tabs that advance on their own until someone picks one. */
export function FeaturesAutoplayTabs({
  title = "A closer look at Recto.",
  description,
  backdrop = { src: "/marketing/tidewater.webp", alt: "" },
  tabs = DEFAULT_TABS,
  interval = 6000,
  id,
  className,
}: FeaturesAutoplayTabsProps) {
  const titleId = React.useId()
  const reduce = usePrefersReducedMotion()
  const [selected, setActive] = React.useState(0)
  const active = Math.min(selected, tabs.length - 1)
  const [stopped, setStopped] = React.useState(false)
  const [inView, setInView] = React.useState(false)
  const root = React.useRef<HTMLDivElement>(null)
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

  if (!tabs.length) return null

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="center" />

        <div ref={root} className="mt-(--mkt-head-gap)">
          <Tabs
            value={active}
            onValueChange={(value) => {
              setStopped(true)
              elapsed.current = 0
              setActive(value as number)
            }}
          >
            <ProductStage
              backdrop={backdrop}
              className="rounded-[24px] bg-[#061c38] px-3 pt-4 sm:px-8 sm:pt-9 lg:px-16 lg:pt-12"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-1 bg-linear-to-b from-[#06172e]/95 via-[#051d39]/50 to-[#06204a]/5"
              />
              <div className="mx-auto flex max-w-full items-center justify-center gap-2">
                <TabsList
                  onFocusCapture={() => setStopped(true)}
                  onPointerDown={() => setStopped(true)}
                  activateOnFocus
                  aria-label="Features"
                  indicatorClassName="rounded-[12px] bg-white shadow-sm sm:rounded-full"
                  className="grid w-full min-w-0 grid-cols-2 gap-1 overflow-visible rounded-2xl border border-white/20 bg-[#0b233f]/80 p-1 shadow-none backdrop-blur-xl sm:flex sm:w-fit sm:rounded-full sm:p-1.5"
                >
                  {tabs.map((tab, index) => {
                    const selected = index === active
                    return (
                      <TabsTab
                        key={tab.title}
                        value={index}
                        className="h-auto min-h-10 min-w-0 flex-1! gap-1.5 sm:flex-auto! rounded-xl px-1.5 py-2.5 text-[13px] leading-5 whitespace-normal text-white! data-active:text-[#0d2037]! focus-visible:[outline:2px_solid_white]! focus-visible:outline-offset-2 sm:rounded-full sm:px-4 sm:text-[15px] lg:px-6"
                      >
                        {tab.icon && <tab.icon aria-hidden="true" className="size-4 max-[480px]:hidden" />}
                        {tab.title}
                        {/* Time left on this tab, drawn inside the selected segment. */}
                        {selected && running && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-5 bottom-1 h-0.5 overflow-hidden rounded-full bg-[#e2eaf5]"
                          >
                            <span
                              ref={bar}
                              className="block h-full origin-left rounded-full bg-[#2563eb]"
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
                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-white/25 bg-[#071b36]/80 text-white hover:bg-[#173553] focus-visible:[outline:var(--hui-focus-ring)] active:motion-safe:scale-95 motion-safe:transition-[color,scale]"
                  >
                    {stopped ? (
                      <Play aria-hidden="true" className="size-4" />
                    ) : (
                      <Pause aria-hidden="true" className="size-4" />
                    )}
                  </button>
                )}
              </div>

              <p
                key={active}
                aria-hidden="true"
                className="mkt-swap mx-auto mt-4 min-h-12 max-w-[38rem] sm:px-2 text-center text-[1rem] leading-6 text-balance text-white sm:mt-6 md:min-h-7 lg:text-[1.125rem]"
              >
                {tabs[active]?.description}
              </p>

              {tabs.map((tab, index) => (
                <TabsPanel
                  key={tab.title}
                  value={index}
                  className="mkt-glass mx-auto mt-4 w-full max-w-[62rem] rounded-b-none border-b-0 pb-0 sm:mt-8"
                >
                  <p className="sr-only">{tab.description}</p>
                  <ProductFrame
                    label={tab.sceneLabel}
                    className="mkt-swap mx-auto h-[22rem] rounded-b-none sm:h-[25rem] lg:h-[28rem]"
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
