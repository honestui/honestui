"use client"

import * as React from "react"
import { AreaChart } from "honestui/charts"
import {
  ArrowDownRight as ArrowDownRightIcon,
  ArrowUpRight as ArrowUpRightIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/default/animated/number-ticker"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

type RangePoint = {
  /** The tick label, such as "Nov 12" or "Mar". */
  label: string
  value: number
}

interface MetricRange {
  id: string
  /** The switch label, such as "30 days". */
  label: string
  /** The headline figure for this range. */
  value: number
  /** The same figure for the period before, for the change line. */
  previous: number
  /** How the change line names the period before, such as "the 30 days before". */
  previousLabel: string
  points: RangePoint[]
  /** A sentence or two about this range, set beside the chart. */
  caption: React.ReactNode
}

interface StatsRangeChartProps {
  /** The name of the one metric. */
  title?: React.ReactNode
  /** Set small after the figure. */
  unit?: string
  /** Places after the decimal point, for the figure and the change. */
  decimals?: number
  /** When true, a fall is shown as good news. */
  lowerIsBetter?: boolean
  ranges?: MetricRange[]
  defaultRange?: string
  /** Names the data as an example, or says where it comes from. */
  footnote?: React.ReactNode
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const day = (offset: number) =>
  new Date(2026, 10, 7 + offset).toLocaleDateString("en-US", { month: "short", day: "numeric" })

const points = (labels: string[], values: number[]) =>
  labels.map((label, index) => ({ label, value: values[index] }))

// Thirty days from Saturday 7 November. Weekends sit higher.
const DAILY = Array.from({ length: 30 }, (_, index) => {
  const weekend = index % 7 === 0 || index % 7 === 1
  const trend = 2.3 - (index / 29) * 0.5
  const wobble = Math.round(Math.sin(index * 2.1) * 2) / 10
  return { label: day(index), value: Math.round((trend + wobble + (weekend ? 0.8 : 0)) * 10) / 10 }
})

const DEFAULT_RANGES: MetricRange[] = [
  {
    id: "30d",
    label: "30 days",
    value: 2.1,
    previous: 2.6,
    previousLabel: "the 30 days before",
    points: DAILY,
    caption:
      "Weekends pull the line up: a document sent on Friday waits for Monday. Reminders now skip them.",
  },
  {
    id: "90d",
    label: "90 days",
    value: 2.4,
    previous: 3.1,
    previousLabel: "the 90 days before",
    points: points(
      Array.from({ length: 13 }, (_, i) => day(i * 7 - 61)),
      [3.3, 3.2, 3.4, 3.1, 3.2, 2.6, 2.2, 2.1, 2.3, 2.0, 2.1, 1.9, 2.0]
    ),
    caption:
      "The drop in October is the month Finance moved its purchase orders out of email and into Recto.",
  },
  {
    id: "12m",
    label: "12 months",
    value: 2.9,
    previous: 4.6,
    previousLabel: "the year before",
    points: points(
      ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
      [4.4, 4.1, 3.8, 3.5, 3.2, 3.0, 2.8, 2.9, 3.5, 2.6, 2.3, 2.2]
    ),
    caption:
      "August rises every year, when half the reviewers are away. Delegation brought this one down by a day.",
  },
]

/**
 * One metric, large, over a chart. A range switch updates the figure, the
 * change, the chart and the caption together.
 */
export function StatsRangeChart({
  title = "Median days to sign-off",
  unit = "days",
  decimals = 1,
  lowerIsBetter = true,
  ranges = DEFAULT_RANGES,
  defaultRange,
  footnote = "Example data from a 40-person legal and finance team.",
  id,
  className,
}: StatsRangeChartProps) {
  const titleId = React.useId()
  const [rangeId, setRangeId] = React.useState(defaultRange ?? ranges[0]?.id)
  const range = ranges.find((item) => item.id === rangeId) ?? ranges[0]

  const delta = Math.round((range.value - range.previous) * 10 ** decimals) / 10 ** decimals
  const good = lowerIsBetter ? delta <= 0 : delta >= 0
  const Arrow = delta <= 0 ? ArrowDownRightIcon : ArrowUpRightIcon
  const amount = Math.abs(delta).toFixed(decimals)
  const direction = lowerIsBetter
    ? delta <= 0
      ? "faster than"
      : "slower than"
    : delta >= 0
      ? "more than"
      : "less than"

  const config = React.useMemo(
    () => ({
      value: {
        label: typeof title === "string" ? title : "Value",
        colors: { light: ["var(--mkt-accent)"], dark: ["var(--mkt-accent)"] },
      },
    }),
    [title]
  )

  const first = range.points[0]?.label
  const last = range.points[range.points.length - 1]?.label

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id={titleId} data-slot="metric-title" className="mkt-title text-(--mkt-ink)">
              {title}
            </h2>
            <p className="m-0 mt-3 flex items-end gap-3 font-(family-name:--mkt-font-display) text-(--mkt-ink) [--fig:clamp(4.5rem,2.5rem+7vw,9rem)] [--unit:clamp(1.25rem,1rem+1vw,1.75rem)]">
              <NumberTicker
                value={range.value}
                decimals={decimals}
                duration={0.8}
                className="text-(length:--fig) leading-none [font-weight:500]"
                digitClassName="-me-[0.05em]"
              />
              <span className="mb-[calc(0.25*var(--fig)-0.2*var(--unit))] text-(length:--unit) leading-none tracking-[-0.03em] text-(--mkt-ink-soft) [font-weight:500]">
                {unit}
              </span>
            </p>
            <p
              aria-live="polite"
              className="mkt-body mt-4 flex flex-wrap items-center gap-x-2 gap-y-1"
            >
              <span
                className={cn(
                  "inline-flex items-center gap-1 tabular-nums [font-weight:500]",
                  good
                    ? "text-(--hui-color-foreground-success-primary)"
                    : "text-(--hui-color-foreground-danger-primary)"
                )}
              >
                <Arrow className="size-4" strokeWidth={2} aria-hidden="true" />
                {delta === 0 ? "No change" : `${amount} ${unit}`}
              </span>
              {delta !== 0 && (
                <span>
                  {direction} {range.previousLabel}
                </span>
              )}
            </p>
          </div>

          <ToggleGroup
            aria-label="Time range"
            className="self-start lg:self-end"
            value={[range.id]}
            onValueChange={(next: string[]) => {
              if (next[0]) setRangeId(next[0])
            }}
          >
            {ranges.map((item) => (
              <Toggle key={item.id} value={item.id} className="px-3.5">
                {item.label}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="mt-10 grid gap-x-(--mkt-column-gap) gap-y-8 border-t-[0.5px] border-(--mkt-line-strong) pt-8 lg:grid-cols-12">
          <div className="-mx-2 min-w-0 lg:col-span-8">
            <AreaChart
              key={range.id}
              ariaLabel={`${typeof title === "string" ? title : "Value"} from ${first} to ${last}, ending at ${range.value} ${unit}.`}
              className="h-[220px] w-full sm:h-[300px]"
              config={config}
              curveType="monotone"
              data={range.points}
              xDataKey="label"
            >
              <AreaChart.XAxis hideDots />
              <AreaChart.YAxis hideDots tickFormatter={(value) => (value === 0 ? "" : String(value))} />
              <AreaChart.Tooltip />
              <AreaChart.Area dataKey="value" variant="solid" strokeVariant="solid" strokeWidth={2}>
                <AreaChart.ActiveDot variant="default" />
              </AreaChart.Area>
            </AreaChart>
          </div>
          <div className="flex flex-col lg:col-span-4 lg:pt-2">
            <p key={range.id} aria-live="polite" className="mkt-lead mkt-swap text-(--mkt-ink)">
              {range.caption}
            </p>
            {footnote && <p className="mkt-meta mt-4 lg:mt-auto">{footnote}</p>}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { MetricRange, RangePoint, StatsRangeChartProps }
