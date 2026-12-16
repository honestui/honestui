"use client"

import * as React from "react"
import {
  ArrowRight as ArrowRightIcon,
  Check as CheckIcon,
  FileText as FileTextIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { Button } from "@/registry/default/ui/button"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { SceneAvatar, SceneAvatars, SceneChange } from "@/registry/default/marketing/scenes/parts"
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

const DEFAULT_VIEWS: Omit<SceneSwitchView, "scene">[] = [
  {
    label: "Draft",
    word: "draft",
    description: "Compare the latest draft with the published policy.",
    sceneLabel: "Returns policy with two edits in version four",
  },
  {
    label: "Review",
    word: "review",
    description: "Resolve the conversation on a specific passage.",
    sceneLabel: "A review thread about holiday returns",
  },
  {
    label: "Sign-off",
    word: "sign",
    description: "Give the final approval to publish the policy.",
    sceneLabel: "Approval status for three reviewers",
  },
]

/** The three views share the same revision and decision. */
function Policy({ active, select }: { active: number; select: (index: number) => void }) {
  const [clean, setClean] = React.useState(false)
  const [resolved, setResolved] = React.useState(false)
  const [approved, setApproved] = React.useState(false)
  const edits = active === 0 && !clean
  return (
    <div className="flex flex-col text-[14px] leading-5 text-(--mkt-ink)">
      <div className="flex h-14 items-center gap-2 border-b border-(--mkt-line) px-4 sm:px-6">
        <FileTextIcon className="size-4 shrink-0 text-(--mkt-ink-soft)" aria-hidden="true" />
        <span className="truncate font-medium">Returns policy, EU</span>
        <span className="text-xs text-(--mkt-ink-soft)">v4</span>
        <SceneAvatars who={["ines", "tomas", "priya"]} className="ms-auto" />
      </div>
      <div className="flex min-h-[21rem] flex-col px-5 py-6 sm:min-h-[23rem] sm:px-9 sm:py-8">
        <p className="mb-2 text-[13px] text-(--mkt-ink-soft)">Section 2 of 6</p>
        <h2
          data-slot="section-title"
          className="text-[1.875rem] leading-tight tracking-[-0.035em]"
          style={{ fontFamily: "var(--mkt-font-serif)", fontWeight: 400 }}
        >
          Return window
        </h2>
        <div className="mt-4 space-y-3 text-[15px] leading-relaxed">
          <p>
            Customers can return unworn items within {edits ? <SceneChange from="30" to="45" /> : "45"} days of
            delivery.
          </p>
          {active !== 2 && (
            <p>
              <span className={cn(active === 1 && !resolved && "rounded-xs bg-[#ffe9ac] text-[#372609]")}>
                Holiday orders can be returned until 31 January.
              </span>
            </p>
          )}
          {active === 0 && (
            <p>
              Refunds go to the original payment method within{" "}
              {edits ? <SceneChange from="14 days" to="5 working days" /> : "5 working days"} of receipt.
            </p>
          )}
        </div>
        {active === 0 && (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5 text-[13px] text-(--mkt-ink-soft)">
            <span>2 edits by Jonas</span>
            <button
              type="button"
              className="mkt-link cursor-pointer py-1.5 font-medium text-(--mkt-ink) underline decoration-(--mkt-line-strong) underline-offset-4"
              onClick={() => setClean(!clean)}
            >
              {clean ? "Show edits" : "Hide edits"}
            </button>
          </div>
        )}
        {active === 1 && (
          <div className="mt-5 flex gap-3 rounded-xl bg-(--mkt-wash) p-3">
            <SceneAvatar who="ines" />
            <div>
              <p className="font-medium">
                Ines Duarte{" "}
                <span className="ms-1 text-xs font-normal text-(--mkt-ink-soft)">
                  {resolved ? "Resolved" : "9:42 am"}
                </span>
              </p>
              <p className="mt-1 leading-snug">The January deadline matches our holiday policy.</p>
              <Button variant="outline" size="sm" className="mt-2" onClick={() => setResolved(!resolved)}>
                {resolved ? "Reopen" : "Resolve"}
              </Button>
            </div>
          </div>
        )}
        {active === 2 && (
          <ul className="mt-5 divide-y divide-(--mkt-line) border-t border-(--mkt-line)">
            {(["ines", "tomas", "priya"] as const).map((who, i) => (
              <li key={who} className="flex flex-wrap items-center gap-2 py-2.5">
                <SceneAvatar who={who} />
                <span>{["Ines", "Tomás", "Priya"][i]}</span>
                <span className="ms-auto flex items-center gap-1 text-[13px]">
                  {i === 2 && !approved ? (
                    "Your turn"
                  ) : (
                    <>
                      <CheckIcon
                        aria-hidden="true"
                        className="size-4 text-[var(--hui-color-foreground-success-primary)]"
                      />{" "}
                      Approved
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--mkt-line) px-4 py-3 sm:px-6">
        <span role="status" className="text-[13px] text-(--mkt-ink-soft)">
          {approved
            ? "Published"
            : active === 0
              ? "Draft"
              : active === 1
                ? resolved
                  ? "Resolved"
                  : "1 comment"
                : "2 of 3 approved"}
        </span>
        {active === 2 ? (
          <Button size="sm" onClick={() => setApproved(!approved)}>
            {approved ? "Undo" : "Approve as Priya"}
          </Button>
        ) : (
          <Button size="sm" onClick={() => select(active + 1)}>
            {active === 0 ? "Review" : "Sign-off"}
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  )
}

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
  title = "Room to",
  description = "Write, review and approve documents together in one place.",
  actions = DEFAULT_ACTIONS,
  views: suppliedViews,
  interval = 6500,
  id,
  className,
}: HeroSceneSwitchProps) {
  const views = suppliedViews ?? DEFAULT_VIEWS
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
      className={cn(
        "isolate flex min-h-[min(62rem,100svh)] items-center overflow-hidden bg-[#f8eddc] pb-40 lg:pb-[max(10rem,12vw)] dark:bg-[#211d19]",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 -z-1 select-none">
        <ThemedImage
          image={{ src: "/marketing/sumi.webp", alt: "" }}
          priority
          className="object-[24%_bottom] opacity-85 saturate-[.85] max-lg:top-auto max-lg:h-[35rem] max-lg:[mask-image:linear-gradient(to_bottom,transparent,black_48%)] dark:brightness-[.44] dark:saturate-125"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#fffdf7]/80 via-[#fffdf7]/45 to-transparent to-85% dark:from-[#181716]/90 dark:via-[#1e1b18]/65" />
      </div>
      <MarketingContainer className="grid items-center gap-y-10 lg:grid-cols-[.94fr_1.06fr] lg:gap-x-12">
        <div className="mkt-enter flex min-w-0 flex-col items-center text-center lg:items-start lg:text-start">
          <MarketingHeading
            as="h1"
            size="hero"
            id={titleId}
            className="max-w-full [--mkt-size-hero:clamp(3.25rem,8vw,6.25rem)] tracking-[-0.023em]"
          >
            {title} <span className="sr-only">{view.word}.</span>
            <span
              aria-hidden="true"
              className="relative grid max-w-full overflow-hidden pb-[.13em] -mb-[.13em]"
            >
              {views.map((item) => (
                <span key={`ghost-${item.word}`} className="invisible [grid-area:1/1] whitespace-nowrap">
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
          {description && (
            <p className="mkt-lead mt-5 max-w-[22rem] text-pretty text-[#51483e] dark:text-[#e0dbd4]">{description}</p>
          )}
          {actions.length > 0 && (
            <ActionGroup actions={actions} className="mt-7 justify-center lg:justify-start" />
          )}
        </div>
        <div
          ref={stage}
          className="mkt-enter mx-auto w-full max-w-[34rem] min-w-0"
          style={{ "--mkt-step": 1 } as React.CSSProperties}
        >
          <div className="mb-4 flex items-center justify-center gap-2.5">
            <div
              className="min-w-0 flex-1 sm:flex-none"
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
                className="w-full"
              >
                <TabsList
                  aria-label="Product view"
                  className="w-full! gap-1 rounded-full border border-black/10 bg-white/65 p-1 shadow-sm backdrop-blur-lg sm:w-auto! dark:border-white/15 dark:bg-black/25"
                  indicatorClassName="rounded-full bg-(--mkt-ink)"
                >
                  {views.map((item, index) => (
                    <TabsTab
                      key={item.label}
                      value={index}
                      className="relative h-10 min-w-0 flex-1! rounded-full px-1! text-[13px]! text-(--mkt-ink) data-active:text-(--mkt-paper)! sm:min-w-24 sm:px-4!"
                    >
                      {item.label}
                      {index === active && running && (
                        // How long this view has left, on the selected tab's lower edge.
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-5 bottom-1 h-[2px] overflow-hidden rounded-full bg-(--mkt-paper)/20"
                        >
                          <span
                            ref={bar}
                            className="block h-full origin-left rounded-full bg-(--mkt-paper)"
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
                className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/65 text-(--mkt-ink) dark:border-white/15 dark:bg-black/25 outline-none hover:bg-(--mkt-line) hover:text-(--mkt-ink) focus-visible:[outline:var(--hui-focus-ring)] active:motion-safe:scale-95 motion-safe:transition-[background-color,color,scale] motion-safe:duration-150 motion-safe:ease-(--mkt-ease)"
              >
                {running ? (
                  <PauseIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                ) : (
                  <PlayIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                )}
              </button>
            )}
          </div>
          <div
            className="mkt-frame @container rounded-[20px] text-start shadow-[0_0_0_1px_#1d130c1a,0_20px_44px_-12px_#42231233,0_0_0_6px_#ffffff47] dark:shadow-[0_0_0_1px_#ffffff1f,0_18px_35px_#0003,0_0_0_6px_#ffffff17]"
            role="group"
            aria-label={view.sceneLabel}
            onFocusCapture={stop}
            onPointerDown={stop}
          >
            {suppliedViews ? (
              <div className="relative h-[28rem] sm:h-[32rem]">
                {suppliedViews.map((item, index) => (
                  <div
                    key={item.label}
                    inert={index !== active}
                    className={cn(
                      "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-500",
                      index !== active && "opacity-0"
                    )}
                  >
                    {item.scene}
                  </div>
                ))}
              </div>
            ) : (
              <Policy
                active={active}
                select={(index) => {
                  stop()
                  select(index)
                }}
              />
            )}
          </div>
          <p key={active} aria-live={running ? "off" : "polite"} className="sr-only">
            {view.description}
          </p>
        </div>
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
