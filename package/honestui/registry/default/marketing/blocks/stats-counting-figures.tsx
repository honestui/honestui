"use client"

import * as React from "react"
import { useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/default/animated/number-ticker"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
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
  /** Four read best, two by two; three sit in one row on wide screens. */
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
    label: "From upload to the last approval.",
    source: "Median across 212 teams, Jan–Oct 2026",
  },
  {
    value: 12,
    before: 38,
    unit: "emails",
    label: "Reminders written by hand, each week.",
    source: "Survey of 140 workspace admins, Sept 2026",
  },
  {
    value: 9,
    before: 46,
    unit: "min",
    label: "Until the first reviewer opens a new request.",
    source: "Median, working hours only, Q3 2026",
  },
  {
    value: 19,
    before: 6,
    unit: "docs",
    label: "Signed off per reviewer each month.",
    source: "Teams on Recto for a year or more",
  },
]

type Phase = "before" | "after"

const subscribeNothing = () => () => {}

/**
 * Large figures on a two-by-two grid. Each one starts at what it was before
 * and counts to what it is now as it scrolls into view, while a bar beneath
 * shrinks or grows against the old value. A switch flips them back and forth.
 */
export function StatsCountingFigures({
  title = "What changes when sign-off has one place.",
  description = "Measured in the workspaces of teams that moved their approvals to Recto.",
  figures = DEFAULT_FIGURES,
  footnote = "Example figures.",
  phases = ["Before Recto", "With Recto"],
  id,
  className,
}: StatsCountingFiguresProps) {
  const titleId = React.useId()
  const switchName = React.useId()
  // Without motion, the final values show at once. The server cannot know the
  // preference, so the first client render matches it and reads it after.
  const hydrated = React.useSyncExternalStore(subscribeNothing, () => true, () => false)
  const reduce = useReducedMotion() && hydrated
  const listRef = React.useRef<HTMLDListElement>(null)
  const inView = useInView(listRef, { once: true, amount: 0.35 })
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

  const toggle = comparable && (
    <fieldset className="m-0 inline-grid min-w-0 grid-cols-2 rounded-(--mkt-radius-frame) border-0 bg-(--mkt-wash) p-[3px]">
      <legend className="sr-only">Show the figures</legend>
      {(["before", "after"] as const).map((value, index) => (
        <label
          key={value}
          className="relative flex min-h-10 cursor-pointer items-center justify-center rounded-(--mkt-radius-control) px-4 text-[0.875rem] leading-5 tracking-[-0.004em] whitespace-nowrap text-(--mkt-ink-soft) [font-weight:500] hover:text-(--mkt-ink) has-checked:bg-(--mkt-frame) has-checked:text-(--mkt-ink) has-checked:shadow-[0_0_0_0.5px_var(--mkt-line-strong),0_1px_2px_rgb(0_0_0/0.06)] has-focus-visible:[outline:var(--hui-focus-ring)] active:text-(--mkt-ink) motion-safe:transition-[color,background-color,box-shadow] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) pointer-coarse:min-h-11"
        >
          <input
            type="radio"
            name={switchName}
            value={value}
            checked={phase === value}
            onChange={() => choose(value)}
            className="absolute inset-0 m-0 cursor-pointer appearance-none opacity-0"
          />
          {phases[index]}
        </label>
      ))}
    </fieldset>
  )

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        {/* The switch sits on the title's last line: it drives every figure below. */}
        <div className="grid gap-x-(--mkt-column-gap) gap-y-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading titleId={titleId} title={title} description={description} className="lg:col-span-8" />
          {toggle && <div className="lg:col-span-4 lg:justify-self-end">{toggle}</div>}
        </div>

        {/* Four figures on a two-by-two grid, each over a bar that keeps the old value in view. */}
        <dl
          ref={listRef}
          className={cn(
            "m-0 mt-(--mkt-head-gap) grid gap-x-(--mkt-column-gap) gap-y-14 sm:grid-cols-2 sm:gap-y-20 [--fig:clamp(4.5rem,1.6rem+8.4vw,9.75rem)] [--unit:clamp(1.25rem,0.95rem+1.2vw,2rem)]",
            figures.length === 3 && "lg:grid-cols-3 lg:[--fig:clamp(4.5rem,1.6rem+6.4vw,8rem)]"
          )}
        >
          {figures.map((figure) => {
            const shown = phase === "after" ? figure.value : (figure.before ?? figure.value)
            const old = phase === "before" && figure.before !== undefined
            const most = Math.max(figure.value, figure.before ?? 0) || 1
            return (
              <div key={figure.label} className="flex min-w-0 flex-col">
                <dt className="order-3 mt-6 max-w-[26rem] text-[1.125rem] leading-[1.4] tracking-[-0.014em] text-(--mkt-ink) [font-weight:500] text-pretty">
                  {figure.label}
                  <Change figure={figure} phase={phase} />
                </dt>
                <dd
                  className={cn(
                    "order-1 m-0 flex items-end gap-2 sm:gap-3 whitespace-nowrap font-(family-name:--mkt-font-display) motion-safe:transition-colors motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                    old ? "text-(--mkt-ink-faint)" : "text-(--mkt-ink)"
                  )}
                >
                  <NumberTicker
                    value={shown}
                    decimals={figure.decimals ?? 0}
                    locale
                    duration={1.4}
                    stagger={0.08}
                    startOnView={false}
                    className="ms-[-0.06em] text-(length:--fig) leading-[0.9] tracking-[-0.05em] tabular-nums [font-weight:500]"
                    digitClassName="-me-[0.05em]"
                  />
                  {figure.unit && (
                    <span
                      className={cn(
                        "mb-[calc(0.165*var(--fig)-0.1*var(--unit))] text-(length:--unit) leading-none tracking-[-0.03em] [font-weight:500] motion-safe:transition-colors motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                        old ? "text-(--mkt-ink-faint)" : "text-(--mkt-ink-soft)"
                      )}
                    >
                      {figure.unit}
                    </span>
                  )}
                </dd>
                {figure.before !== undefined && (
                  <dd aria-hidden="true" className="relative order-2 m-0 mt-7 h-1.5 rounded-full">
                    <span
                      className="absolute inset-y-0 start-0 rounded-full bg-[color-mix(in_oklch,var(--mkt-ink)_9%,transparent)]"
                      style={{ width: `${(figure.before / most) * 100}%` }}
                    />
                    <span
                      className={cn(
                        "absolute inset-0 origin-left rounded-full motion-safe:transition-[transform,background-color] motion-safe:duration-[600ms] motion-safe:ease-(--mkt-ease) rtl:origin-right",
                        old ? "bg-(--mkt-ink-faint)" : "bg-(--mkt-ink)"
                      )}
                      style={{ transform: `scaleX(${shown / most})` }}
                    />
                  </dd>
                )}
                <dd className="mkt-meta order-4 m-0 mt-2">{figure.source}</dd>
              </div>
            )
          })}
        </dl>

        <p aria-live="polite" className="sr-only">
          {touched
            ? `${phase === "after" ? phases[1] : phases[0]}: ${figures
                .map((figure) => `${phase === "after" ? figure.value : (figure.before ?? figure.value)} ${figure.unit ?? ""} ${figure.label}`)
                .join(" ")}`
            : ""}
        </p>

        {footnote && <p className="mkt-meta mt-16">{footnote}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

/** How far a figure moved, once it shows the after value. */
function Change({ figure, phase }: { figure: CountingFigure; phase: Phase }) {
  if (figure.before === undefined || figure.before === 0) return null
  const ratio = figure.value / figure.before
  const amount =
    ratio >= 1.5
      ? `${ratio.toFixed(1).replace(/\.0$/, "")}× more`
      : `${Math.round(Math.abs(1 - ratio) * 100)}% ${ratio < 1 ? "down" : "up"}`
  const was = `${figure.before.toFixed(figure.decimals ?? 0)}${figure.unit ? ` ${figure.unit}` : ""}`
  return (
    <span
      className={cn(
        "mt-1 block text-[0.9375rem] leading-6 tracking-[-0.008em] [font-weight:400] motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
        phase === "after" ? "opacity-100" : "opacity-0"
      )}
      aria-hidden={phase !== "after"}
    >
      <span className="text-(--mkt-accent-ink) [font-weight:500]">{amount}</span>
      {/* The bar above keeps the old value in view; the words only say it for screen readers. */}
      <span className="sr-only">, was {was}</span>
    </span>
  )
}

export type { CountingFigure, StatsCountingFiguresProps }
