"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/default/animated/number-ticker"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"

interface CountingFigure {
  value: number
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
  /** Three or four read best. */
  figures?: CountingFigure[]
  /** Says the figures are examples, or names the study they come from. */
  footnote?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_FIGURES: CountingFigure[] = [
  {
    value: 2.4,
    decimals: 1,
    unit: "days",
    label: "From upload to the last approval, down from nine.",
    source: "Median across 212 teams, Jan–Oct 2026",
  },
  {
    value: 68,
    unit: "%",
    label: "Fewer reminder emails written by hand.",
    source: "Survey of 140 workspace admins, Sept 2026",
  },
  {
    value: 9,
    unit: "min",
    label: "Until the first reviewer opens a new request.",
    source: "Median, working hours only, Q3 2026",
  },
  {
    value: 3.1,
    decimals: 1,
    unit: "×",
    label: "More documents signed off per reviewer each month.",
    source: "Teams on Recto for a year or more",
  },
]

/**
 * Large figures set as a staircase. Each one counts up once as it scrolls into
 * view, and says where it comes from.
 */
export function StatsCountingFigures({
  title = "What changes when sign-off has one place.",
  description = "Measured in the workspaces of teams that moved their approvals to Recto.",
  figures = DEFAULT_FIGURES,
  footnote = "Example figures.",
  id,
  className,
}: StatsCountingFiguresProps) {
  const titleId = React.useId()
  // Without motion, the final values show at once.
  const reduce = useReducedMotion()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        {/* A staircase: each figure steps further in, so the eye reads them in order. */}
        <dl className="m-0 mt-(--mkt-head-gap) flex flex-col gap-10 sm:gap-6">
          {figures.map((figure, index) => (
            <div
              key={figure.label}
              className="grid gap-x-8 gap-y-1 [--fig-row:clamp(4.25rem,2rem+7.5vw,9.5rem)] sm:grid-cols-[auto_minmax(0,19rem)] sm:justify-start sm:grid-rows-[1fr_auto] lg:ms-(--step)"
              style={{ "--step": `calc(${index} * (100% / ${Math.max(figures.length + 1, 4)}))` } as React.CSSProperties}
            >
              <dt className="order-2 mt-2 text-[1.0625rem] leading-[1.4] tracking-[-0.012em] text-(--mkt-ink) [font-weight:500] text-pretty sm:order-none sm:col-start-2 sm:row-start-1 sm:mt-0 sm:self-end">
                {figure.label}
              </dt>
              <dd className="order-1 m-0 flex items-end gap-2 whitespace-nowrap font-(family-name:--mkt-font-display) text-(--mkt-ink) [--fig:var(--fig-row)] [--unit:clamp(1.375rem,1rem+1.4vw,2.25rem)] sm:order-none sm:col-start-1 sm:row-span-2 sm:row-start-1">
                <NumberTicker
                  value={figure.value}
                  decimals={figure.decimals ?? 0}
                  locale
                  duration={1.6}
                  stagger={0.08}
                  startOnView={!reduce}
                  className="text-(length:--fig) leading-none tracking-[-0.05em] [font-weight:500]"
                  digitClassName="-me-[0.05em]"
                />
                {figure.unit && (
                  <span
                    className={cn(
                      "mb-[calc(0.25*var(--fig)-0.2*var(--unit))] text-(length:--unit) leading-none tracking-[-0.03em] text-(--mkt-accent-ink) [font-weight:500]",
                      figure.unit.length <= 1 && "-ms-1"
                    )}
                  >
                    {figure.unit}
                  </span>
                )}
              </dd>
              <dd className="mkt-meta order-3 m-0 sm:order-none sm:col-start-2 sm:row-start-2 sm:mt-1 sm:pb-[calc(0.25*var(--fig-row))]">
                {figure.source}
              </dd>
            </div>
          ))}
        </dl>

        {footnote && <p className="mkt-meta mt-12 lg:text-end">{footnote}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CountingFigure, StatsCountingFiguresProps }
