"use client"

import * as React from "react"
import { FileText as FileTextIcon } from "honestui/icons"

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
  SceneAvatars,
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
  /** Milliseconds each view stays before the next. Stops for good once someone interacts. */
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
    <div className="grid h-full @3xl:grid-cols-[24rem_minmax(0,1fr)]">
      <div className="h-full border-(--mkt-line) @3xl:border-e-[0.5px]">
        <ApprovalPanelScene />
      </div>
      <div className="hidden min-h-0 flex-col bg-(--mkt-frame-inset) @3xl:flex">
        <WorkflowStepsScene />
        <div className="min-h-0 flex-1 border-t-[0.5px] border-(--mkt-line)">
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
          <SceneAvatars who={["jonas", "tomas"]} className="hidden @lg:flex" />
          <SceneButton tone="solid">Request approval</SceneButton>
        </span>
      </SceneBar>
      <div className="grid min-h-0 flex-1 @2xl:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="hidden border-e-[0.5px] border-(--mkt-line) bg-(--mkt-frame-inset) p-3 @2xl:block">
          <SceneMeta className="block px-2.5 pb-2">History</SceneMeta>
          {VERSIONS.map((version, index) => (
            <div
              key={version.label}
              className={cn(
                "flex items-center gap-2.5 rounded-[8px] px-2.5 py-2.5 leading-4",
                index === 0 && "bg-(--mkt-frame) shadow-[0_0_0_0.5px_var(--mkt-line-strong)]"
              )}
            >
              <SceneAvatar who={version.who} />
              <span className="min-w-0">
                <span className="block [font-weight:500]">{version.label}</span>
                <span className="block truncate text-[0.75rem] text-(--mkt-ink-soft)">
                  {version.note}
                </span>
              </span>
            </div>
          ))}
        </div>
        <div className="mx-auto w-full max-w-[40rem] px-6 py-7 @2xl:px-10 @2xl:py-9">
          <SceneMeta>Section 2 · Return window</SceneMeta>
          <p className="m-0 mt-1.5 text-[1.375rem] leading-8 tracking-[-0.022em] [font-weight:500]">
            Return window
          </p>
          <div className="mt-4 space-y-4 text-[0.9375rem] leading-[1.75]">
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
          <div className="mt-6 flex items-center gap-2 border-t-[0.5px] border-(--mkt-line) pt-4">
            <SceneAvatars who={["jonas", "tomas"]} />
            <SceneMeta>2 changes since version 3, by Jonas and Tomás</SceneMeta>
          </div>
        </div>
      </div>
    </SceneRoot>
  )
}

const DEFAULT_VIEWS: SceneSwitchView[] = [
  {
    label: "Draft",
    word: "draft",
    description: "Draft: every edit is tracked against the version people last approved.",
    scene: <DraftScene />,
    sceneLabel:
      "Version 4 of a returns policy compared with version 3. The return window changes from 30 to 45 days.",
  },
  {
    label: "Review",
    word: "review",
    description: "Review: comments sit beside the sentence they are about.",
    scene: <DocumentReviewScene />,
    sceneLabel:
      "A returns policy in review. Two edits are tracked in the text, with comments beside them.",
  },
  {
    label: "Sign-off",
    word: "sign",
    description: "Sign-off: one panel shows who has approved and who is still due.",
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
  const [active, setActive] = React.useState(0)
  const [previous, setPrevious] = React.useState<number | null>(null)
  const [stopped, setStopped] = React.useState(false)
  const bar = React.useRef<HTMLSpanElement>(null)

  const select = (index: number) => {
    if (index === active) return
    setPrevious(active)
    setActive(index)
  }

  const running = !stopped && !reduce
  useAutoAdvance(views.length, interval, running, () => select((active + 1) % views.length), bar)

  const stop = () => {
    if (!stopped) setStopped(true)
  }

  const view = views[active]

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
        <ProductStage className="px-3.5 pt-3.5 sm:px-8 sm:pt-8 lg:px-[5.5rem] lg:pt-10">
          <div
            className="mx-auto flex max-w-[75rem] flex-col gap-x-6 gap-y-3 pb-5 sm:flex-row sm:items-center lg:pb-7"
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
              className="w-full sm:w-auto"
            >
              <TabsList aria-label="Product view" className="sm:w-auto">
                {views.map((item, index) => (
                  <TabsTab
                    key={item.label}
                    value={index}
                    className="relative px-4 sm:min-w-[6.5rem]"
                  >
                    {item.label}
                    {index === active && running && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0.5 h-px overflow-hidden"
                      >
                        <span
                          ref={bar}
                          className="block h-full origin-left bg-(--mkt-accent)"
                          style={{ transform: "scaleX(0)" }}
                        />
                      </span>
                    )}
                  </TabsTab>
                ))}
              </TabsList>
            </Tabs>
            <p aria-live="polite" className="mkt-meta min-h-[1.3125rem]">
              {view.description}
            </p>
          </div>

          <ProductFrame
            label={view.sceneLabel}
            className="mx-auto h-[28rem] max-w-[75rem] rounded-b-none lg:h-[31rem]"
          >
            <div className="grid h-full">
              {views.map((item, index) => (
                <div
                  key={item.label}
                  className={cn(
                    "h-full [grid-area:1/1] motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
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
