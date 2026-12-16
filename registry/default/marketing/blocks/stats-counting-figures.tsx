"use client"

import * as React from "react"
import { useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/default/animated/number-ticker"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"

interface CountingFigure {
  value: number
  /**
   * The same measure before the change. Figures with one count down (or up)
   * from it, and a switch lets the visitor flip between the two.
   */
  before?: number
  /** Places after the decimal point. */
  decimals?: number
  /** Set small after the number, such as "days" or "%". */
  unit?: string
  /** One sentence that says what was measured. */
  label: string
  /** Where the number comes from and when. */
  source: string
}

interface StatsCountingFiguresProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three or four measures sit side by side on wide screens. */
  figures?: CountingFigure[]
  /** Says the figures are examples, or names the study they come from. */
  footnote?: React.ReactNode
  /** The switch labels for the two states, before and after. */
  phases?: [string, string]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_FIGURES: CountingFigure[] = [
  {
    value: 2.4,
    before: 9,
    decimals: 1,
    unit: "days",
    label: "Time to final approval",
    source: "Median across 212 teams, Jan–Oct 2026",
  },
  {
    value: 12,
    before: 38,
    unit: "emails",
    label: "Weekly reminders sent by hand",
    source: "Survey of 140 workspace admins, Sept 2026",
  },
  {
    value: 9,
    before: 46,
    unit: "min",
    label: "Time to first review",
    source: "Median, working hours only, Q3 2026",
  },
  {
    value: 19,
    before: 6,
    unit: "docs",
    label: "Approvals per reviewer per month",
    source: "Teams on Recto for a year or more",
  },
]

type Phase = "before" | "after"

const subscribeNothing = () => () => {}

/**
 * Each figure starts at its previous value
 * and counts to what it is now as it scrolls into view, while a strip beneath
 * shrinks or grows against the old value. A switch flips them back and forth.
 */
export function StatsCountingFigures({
  title = "Before and after Recto.",
  description,
  figures = DEFAULT_FIGURES,
  footnote = "Illustrative figures for teams using Recto.",
  phases = ["Before Recto", "With Recto"],
  id,
  className,
}: StatsCountingFiguresProps) {
  const titleId = React.useId()
  const switchName = React.useId()
  // Without motion, the final values show at once. The server cannot know the
  // preference, so the first client render matches it and reads it after.
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )
  const reduce = useReducedMotion() && hydrated
  const listRef = React.useRef<HTMLDListElement>(null)
  const inView = useInView(listRef, { once: true, amount: "some" })
  const comparable = figures.some((figure) => figure.before !== undefined)
  const [chosen, setChosen] = React.useState<Phase | null>(null)
  const [arrived, setArrived] = React.useState(false)
  const touched = chosen !== null
  const phase: Phase = chosen ?? (reduce || arrived ? "after" : "before")

  // Once in view, the figures move from before to after on their own.
  React.useEffect(() => {
    if (!inView || reduce) return
    const timer = window.setTimeout(() => setArrived(true), 450)
    return () => window.clearTimeout(timer)
  }, [inView, reduce])

  const choose = (next: Phase) => setChosen(next)

  if (!figures.length) return null

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading titleId={titleId} title={title} description={description} />
          {comparable && (
            <fieldset className="m-0 inline-grid min-w-0 grid-cols-2 rounded-full border border-(--mkt-line) bg-(--mkt-wash) p-1">
              <legend className="sr-only">Show the figures</legend>
              {(["before", "after"] as const).map((value, index) => (
                <label
                  key={value}
                  className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-full px-3 text-center text-sm font-medium text-(--mkt-ink-soft) has-checked:bg-(--mkt-frame) has-checked:text-(--mkt-ink) has-checked:shadow-sm has-[:focus-visible]:[outline:var(--hui-focus-ring)] sm:px-5"
                >
                  <input
                    type="radio"
                    name={switchName}
                    value={value}
                    checked={phase === value}
                    onChange={() => choose(value)}
                    className="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
                  />
                  {phases[index]}
                </label>
              ))}
            </fieldset>
          )}
        </div>

        <dl
          ref={listRef}
          className={cn(
            "m-0 mt-(--mkt-head-gap) grid grid-cols-1 gap-px overflow-hidden rounded-[22px] border border-(--mkt-line) bg-(--mkt-line) sm:grid-cols-2",
            figures.length === 3 && "lg:grid-cols-3",
            figures.length >= 4 && "lg:grid-cols-4",
            figures.length === 1 && "sm:grid-cols-1"
          )}
        >
          {figures.map((figure) => {
            const shown = phase === "after" ? figure.value : (figure.before ?? figure.value)
            const old = phase === "before" && figure.before !== undefined
            const most = Math.max(Math.abs(figure.value), Math.abs(figure.before ?? 0)) || 1
            const fraction = Math.abs(shown) / most
            const digits = Math.max(
              figure.value.toFixed(figure.decimals ?? 0).length,
              String(figure.before ?? "").length
            )
            return (
              <div
                key={figure.label}
                className="flex min-w-0 flex-col bg-(--mkt-frame) p-5 sm:p-7 lg:p-6 xl:p-8"
              >
                <dt className="order-3 mt-6 text-[1.0625rem] leading-snug font-medium tracking-[-0.014em] text-pretty sm:min-h-12">
                  {figure.label}
                </dt>
                <dd className="order-1 m-0 flex min-w-0 flex-wrap items-end gap-1.5 text-(--mkt-ink)">
                  <NumberTicker
                    value={shown}
                    decimals={figure.decimals ?? 0}
                    locale
                    duration={1.1}
                    stagger={0.055}
                    startOnView={false}
                    className={cn(
                      "ms-[-0.035em] font-medium tracking-[-0.045em] tabular-nums",
                      digits > 4 ? "text-[clamp(2rem,3.1vw,3rem)]" : "text-[clamp(3.25rem,5.8vw,5rem)]",
                      "[line-height:1.1]!"
                    )}
                    digitClassName="-me-[0.03em]"
                  />
                  {figure.unit && (
                    <span className="mb-2 text-xl leading-none tracking-tight text-(--mkt-ink-soft) sm:mb-3">
                      {figure.unit}
                    </span>
                  )}
                </dd>
                {figure.before !== undefined && (
                  <dd aria-hidden="true" className="order-2 m-0 mt-5">
                    <div className="grid grid-cols-[repeat(40,minmax(0,1fr))] gap-[2px]">
                      {Array.from({ length: 40 }, (_, index) => (
                        <span
                          key={index}
                          className="relative h-9 overflow-hidden rounded-[2px] bg-(--mkt-line)"
                        >
                          <span
                            className={cn(
                              "absolute inset-0 origin-bottom motion-safe:transition-[scale,background-color] motion-safe:duration-500",
                              old ? "bg-(--mkt-ink-soft)" : "bg-(--mkt-accent)"
                            )}
                            style={{
                              scale: `1 ${Math.max(0, Math.min(1, fraction * 40 - index))}`,
                              transitionDelay: `${(fraction > 0.5 ? index : 39 - index) * 6}ms`,
                            }}
                          />
                        </span>
                      ))}
                    </div>
                  </dd>
                )}
                <dd className="order-4 m-0 mt-2">
                  {figure.before !== undefined && <Change figure={figure} phase={phase} />}
                </dd>
                <dd className="mkt-meta order-5 mt-auto pt-6 text-pretty">{figure.source}</dd>
              </div>
            )
          })}
        </dl>
        <p aria-live="polite" className="sr-only">
          {touched
            ? `${phase === "after" ? phases[1] : phases[0]}. ${figures.map((figure) => `${figure.label} ${phase === "after" ? figure.value : (figure.before ?? figure.value)} ${figure.unit ?? ""}`).join(". ")}`
            : ""}
        </p>
        {footnote && <p className="mkt-meta mt-5">{footnote}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

function Change({ figure, phase }: { figure: CountingFigure; phase: Phase }) {
  const previous = figure.before
  if (previous === undefined) return null
  const before = phase === "before"
  const compared = (before ? figure.value : previous).toFixed(figure.decimals ?? 0)
  const delta = figure.value - previous
  const amount = !previous
    ? ""
    : delta === 0
      ? "No change"
      : figure.value / previous >= 2
        ? `${(figure.value / previous).toFixed(1)}×`
        : `${Math.round(Math.abs(delta / previous) * 100)}% ${delta < 0 ? "down" : "up"}`
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm tabular-nums">
      {!before && amount && <span className="font-medium text-(--mkt-accent-ink)">{amount}</span>}
      <span className="text-(--mkt-ink-soft)">
        {before ? "Now" : "Was"} {compared} {figure.unit}
      </span>
    </span>
  )
}

export type { CountingFigure, StatsCountingFiguresProps }
