"use client"

import * as React from "react"
import {
  FileText as FileTextIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { ProductFrame, ProductStage } from "@/registry/default/marketing/foundation/product-frame"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { ApprovalPanelScene } from "@/registry/default/marketing/scenes/approval-panel"
import { DocumentReviewScene } from "@/registry/default/marketing/scenes/document-review"
import { SignoffAnalyticsScene } from "@/registry/default/marketing/scenes/signoff-analytics"
import { WorkflowStepsScene } from "@/registry/default/marketing/scenes/workflow-steps"
import {
  SceneAvatar,
  SceneBar,
  SceneButton,
  SceneChange,
  SceneMeta,
  SceneRoot,
  SceneStatus,
  type CastMember,
} from "@/registry/default/marketing/scenes/parts"
import { Tabs, TabsList, TabsTab } from "@/registry/default/ui/tabs"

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

interface SceneSwitchView {
  /** The segment's label. */
  label: string
  /** The word that ends the headline while this view is shown. */
  word: string
  /** One sentence about what the view shows. Read aloud when the view changes. */
  description: string
  /** Your interface, or a picture of it. */
  scene: React.ReactNode
  /** Describes the scene for people who cannot see it. */
  sceneLabel: string
}

interface HeroSceneSwitchProps {
  /** The headline before the word that changes. */
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: MarketingAction[]
  /** Two to four views. Each one changes the last word of the headline. */
  views?: SceneSwitchView[]
  /** Milliseconds each view stays before the next. Stops when someone picks a view; the play button starts it again. */
  interval?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_ACTIONS: MarketingAction[] = [
  { label: "Start free", href: "#start" },
  { label: "Book a demo", href: "#demo" },
]

function SignoffScene() {
  return (
    <div className="grid h-full grid-cols-1 grid-rows-1 @3xl:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="h-full min-w-0 border-(--mkt-line) @3xl:border-e">
        <ApprovalPanelScene />
      </div>
      <div className="hidden min-h-0 flex-col bg-(--mkt-frame-inset) @3xl:flex">
        {/* The steps take their own height, so the chart gets the rest. */}
        <div className="shrink-0 [&_[data-slot=scene]>div]:py-1.5">
          <WorkflowStepsScene />
        </div>
        <div className="min-h-0 flex-1 border-t border-(--mkt-line)">
          <SignoffAnalyticsScene />
        </div>
      </div>
    </div>
  )
}

const VERSIONS: { label: string; note: string; who: CastMember }[] = [
  { label: "Version 4", note: "Draft · Today, 9:12", who: "jonas" },
  { label: "Version 3", note: "Approved · 18 Sep", who: "ines" },
  { label: "Version 2", note: "Approved · 2 Jun", who: "tomas" },
  { label: "Version 1", note: "First draft · 11 May", who: "jonas" },
]

/** A draft in the editor: the text, its tracked changes, and the versions before it. */
function DraftScene() {
  return (
    <SceneRoot className="flex flex-col">
      <SceneBar>
        <FileTextIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="truncate [font-weight:500]">Returns policy, EU</span>
        <SceneStatus status="draft" label="Draft" className="hidden @md:inline-flex" />
        <span className="ms-auto flex items-center gap-3">
          <SceneButton tone="solid">
            <span className="hidden @sm:inline">Request approval</span>
            <span className="@sm:hidden">Request</span>
          </SceneButton>
        </span>
      </SceneBar>
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 @2xl:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="hidden border-e border-(--mkt-line) bg-(--mkt-frame-inset) p-3 @2xl:block">
          {VERSIONS.map((version, index) => (
            <div
              key={version.label}
              className={cn(
                "flex items-center gap-2.5 rounded-(--mkt-radius-control) border border-solid px-2.5 py-2.5 leading-4",
                index === 0 ? "border-(--mkt-line-strong) bg-(--mkt-frame)" : "border-transparent"
              )}
            >
              <SceneAvatar who={version.who} />
              <span className="min-w-0">
                <span className="block [font-weight:500]">{version.label}</span>
                <span className="block truncate text-[0.8125rem] text-(--mkt-ink-soft)">
                  {version.note}
                </span>
              </span>
            </div>
          ))}
        </div>
        <div className="mx-auto w-full min-w-0 max-w-[40rem] px-4 py-5 @sm:px-6 @sm:py-7 @2xl:px-10 @2xl:py-9">
          <p className="m-0 text-[1.5rem] leading-8 tracking-[-0.024em] [font-weight:500]">
            Return window
          </p>
          <SceneMeta className="mt-1.5 block">2 changes since version 3, by Jonas and Tomás</SceneMeta>
          <div className="mt-4 flex flex-col gap-3.5 text-[0.9375rem] leading-[1.55] @sm:text-[1rem] @sm:leading-[1.7]">
            <p className="m-0">
              Customers can return unworn items within <SceneChange from="30" to="45" /> days of
              delivery. The window starts on the day the parcel is signed for.
            </p>
            <p className="m-0">
              Refunds are paid within <SceneChange from="14 days" to="5 working days" /> of the item
              reaching our warehouse, to the original method of payment.
            </p>
            <p className="m-0 text-(--mkt-ink-soft)">
              Sale items follow the same window. Gift cards, made-to-order pieces and opened hygiene
              products cannot be returned.
            </p>
          </div>
          <p className="m-0 mt-9 text-[1.5rem] leading-8 tracking-[-0.024em] [font-weight:500]">
            Condition of goods
          </p>
          <p className="m-0 mt-4 text-[1rem] leading-[1.7]">
            Items should be unworn, with labels attached. We accept opened packaging. Glazed ware
            can be returned once, unless it arrived chipped.
          </p>
        </div>
      </div>
    </SceneRoot>
  )
}

const DEFAULT_VIEWS: SceneSwitchView[] = [
  {
    label: "Draft",
    word: "draft",
    description: "Every edit is tracked against the version people last approved.",
    scene: <DraftScene />,
    sceneLabel:
      "Version 4 of a returns policy compared with version 3. The return window changes from 30 to 45 days.",
  },
  {
    label: "Review",
    word: "review",
    description: "Comments sit beside the sentence they are about.",
    scene: <DocumentReviewScene />,
    sceneLabel:
      "A returns policy in review. Two edits are tracked in the text, with comments beside them.",
  },
  {
    label: "Sign-off",
    word: "sign",
    description: "One panel shows who has approved and who is still due.",
    scene: <SignoffScene />,
    sceneLabel:
      "An approval panel. Legal and Finance have approved, and Support is due on Thursday. Median sign-off time fell from 9.2 to 3.4 days.",
  },
]

/** Ticks while `running`, and reports progress through a ref so nothing re-renders per frame. */
function useAutoAdvance(
  count: number,
  interval: number,
  running: boolean,
  onAdvance: () => void,
  bar: React.RefObject<HTMLSpanElement | null>
) {
  const elapsed = React.useRef(0)
  const advance = React.useRef(onAdvance)
  React.useEffect(() => {
    advance.current = onAdvance
  })

  React.useEffect(() => {
    if (!running || count < 2) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      elapsed.current += Math.min(now - last, 100)
      last = now
      if (elapsed.current >= interval) {
        elapsed.current = 0
        advance.current()
      }
      if (bar.current) bar.current.style.transform = `scaleX(${elapsed.current / interval})`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running, count, interval, bar])
}

/** A headline that ends on the view below it, and a switch between three views. */
export function HeroSceneSwitch({
  title = "Documents everyone can",
  description = "Recto keeps the draft, the review and the sign-off on one page, so nobody has to ask which file is the latest.",
  actions = DEFAULT_ACTIONS,
  views = DEFAULT_VIEWS,
  interval = 5000,
  id,
  className,
}: HeroSceneSwitchProps) {
  const titleId = React.useId()
  const reduce = usePrefersReducedMotion()
  const [selected, setActive] = React.useState(0)
  const active = Math.min(selected, Math.max(0, views.length - 1))
  const [previous, setPrevious] = React.useState<number | null>(null)
  const [stopped, setStopped] = React.useState(false)
  const bar = React.useRef<HTMLSpanElement>(null)

  const select = (index: number) => {
    if (index === active) return
    setPrevious(active)
    setActive(index)
  }

  const stage = React.useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)
  React.useEffect(() => {
    const element = stage.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [views.length])

  const running = views.length > 1 && !stopped && !reduce && interval > 0
  useAutoAdvance(views.length, interval, running && visible, () => select((active + 1) % views.length), bar)

  const stop = () => {
    if (!stopped) setStopped(true)
  }

  const view = views[active]
  if (!view) return null

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={className}
      style={{ paddingTop: "clamp(3rem, 1.8rem + 4.6vw, 6.5rem)" }}
    >
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-6 lg:grid-cols-12 lg:items-end">
          <MarketingHeading
            as="h1"
            size="hero"
            id={titleId}
            className="mkt-enter [text-wrap:wrap] lg:col-span-8"
          >
            {title} <span className="sr-only">{view.word}.</span>
            <span
              aria-hidden="true"
              className="relative inline-grid overflow-hidden pb-[0.08em] align-bottom -mb-[0.08em] text-(--mkt-accent-ink)"
            >
              {views.map((item) => (
                <span
                  key={`ghost-${item.word}`}
                  className="invisible [grid-area:1/1] whitespace-nowrap"
                >
                  {item.word}.
                </span>
              ))}
              {views.map((item, index) => {
                const shown = index === active
                const leaving = index === previous && !shown
                if (!shown && !leaving) return null
                return (
                  <span
                    key={`${item.word}-${shown ? active : "out"}`}
                    className={cn(
                      "[grid-area:1/1] whitespace-nowrap",
                      !reduce && shown && previous !== null && "hero-roll-in",
                      !reduce && leaving && "hero-roll-out",
                      reduce && leaving && "hidden"
                    )}
                    onAnimationEnd={leaving ? () => setPrevious(null) : undefined}
                  >
                    {item.word}.
                  </span>
                )
              })}
            </span>
          </MarketingHeading>
          <div
            className="mkt-enter lg:col-span-4 lg:pb-2"
            style={{ "--mkt-step": 1 } as React.CSSProperties}
          >
            {description && <p className="mkt-lead max-w-[30rem]">{description}</p>}
            {actions.length > 0 && <ActionGroup actions={actions} className="mt-7" />}
          </div>
        </div>
      </MarketingContainer>

      <MarketingContainer
        size="wide"
        className="mkt-enter mt-[clamp(2.75rem,2rem+2.6vw,4.5rem)]"
        style={{ "--mkt-step": 2 } as React.CSSProperties}
      >
        <ProductStage className="px-3.5 pt-4 sm:px-8 sm:pt-7 lg:px-[max(3rem,calc((100%-min(100vw-2*var(--mkt-gutter),var(--mkt-width)))/2))] lg:pt-9">
          <div ref={stage} className="mx-auto flex flex-col gap-x-6 gap-y-3 lg:flex-row lg:items-end">
            <div className="flex min-w-0 items-end gap-2">
              <div
                className="relative z-1 min-w-0 flex-1 sm:flex-none"
                onPointerDown={stop}
                onFocusCapture={stop}
                onKeyDown={stop}
              >
                <Tabs
                  value={active}
                  onValueChange={(value) => {
                    stop()
                    select(value as number)
                  }}
                  className="w-full [--tabs-trigger-font-size:0.9375rem] [--tabs-trigger-height:2.875rem] [--tabs-trigger-padding-inline:0.25rem] sm:[--tabs-trigger-padding-inline:1rem] sm:w-auto"
                >
                  {/* Folder tabs: the selected one is the frame's own surface, and slides. */}
                  <TabsList
                    variant="plain"
                    aria-label="Product view"
                    className="w-full! justify-start gap-0.5 sm:w-auto!"
                    indicatorClassName="z-0 rounded-t-(--mkt-radius-frame) bg-(--mkt-frame) data-[orientation=horizontal]:h-[calc(var(--active-tab-height,0px)+1px)] data-[orientation=horizontal]:[translate:var(--active-tab-left,0px)_var(--active-tab-top,0px)] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)"
                  >
                    {views.map((item, index) => (
                      <TabsTab
                        key={item.label}
                        value={index}
                        className="relative min-w-0 flex-1! px-1! max-sm:text-[0.8125rem]! sm:px-3! rounded-t-(--mkt-radius-frame)! rounded-b-none! border-b-0! text-(--mkt-ink-soft) hover:bg-[color-mix(in_oklch,var(--mkt-frame)_45%,transparent)] data-active:bg-transparent data-active:text-(--mkt-ink) sm:min-w-[7rem] sm:flex-none"
                      >
                        {item.label}
                        {index === active && running && (
                          // How long this view has left, on the selected tab's lower edge.
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-5 bottom-2 h-[2px] overflow-hidden rounded-full bg-(--mkt-line-strong)"
                          >
                            <span
                              ref={bar}
                              className="block h-full origin-left rounded-full bg-(--mkt-accent)"
                              style={{ transform: "scaleX(0)" }}
                            />
                          </span>
                        )}
                      </TabsTab>
                    ))}
                  </TabsList>
                </Tabs>
              </div>
              {!reduce && interval > 0 && views.length > 1 && (
                <button
                  type="button"
                  onClick={() => setStopped((value) => !value)}
                  aria-label={running ? "Pause the views" : "Play the views"}
                  className="mb-1 inline-flex size-8 sm:size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-(--mkt-ink-soft) outline-none hover:bg-(--mkt-line) hover:text-(--mkt-ink) focus-visible:[outline:var(--hui-focus-ring)] active:motion-safe:scale-95 motion-safe:transition-[background-color,color,scale] motion-safe:duration-150 motion-safe:ease-(--mkt-ease)"
                >
                  {running ? (
                    <PauseIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  ) : (
                    <PlayIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  )}
                </button>
              )}
            </div>
            <p
              key={active}
              aria-live={running ? "off" : "polite"}
              className="mkt-swap mkt-meta order-first min-h-[1.3125rem] lg:order-none lg:ms-auto lg:mb-3 lg:max-w-[32rem] lg:text-end"
            >
              {view.description}
            </p>
          </div>

          <ProductFrame
            label={view.sceneLabel}
            className="relative mx-auto h-[28rem] rounded-tl-none rounded-b-none sm:h-[32rem] lg:h-[35rem]"
          >
            <div className="grid h-full grid-cols-1 grid-rows-1">
              {views.map((item, index) => (
                <div
                  key={item.label}
                  className={cn(
                    "h-full min-h-0 min-w-0 [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                    index === active ? "opacity-100" : "pointer-events-none opacity-0"
                  )}
                >
                  {item.scene}
                </div>
              ))}
            </div>
          </ProductFrame>
        </ProductStage>
      </MarketingContainer>

      <style>{`
        @keyframes hero-roll-in { from { transform: translateY(105%); } }
        @keyframes hero-roll-out { to { transform: translateY(-105%); } }
        .hero-roll-in { animation: hero-roll-in 480ms var(--mkt-ease) both; }
        .hero-roll-out { animation: hero-roll-out 480ms var(--mkt-ease) both; }
      `}</style>
    </MarketingSection>
  )
}

export type { HeroSceneSwitchProps, SceneSwitchView }
