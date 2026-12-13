"use client"

import * as React from "react"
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
  /** Marks the point the caption talks about, by its place in `points`. */
  marker?: { index: number; label: string }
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
    marker: { index: 22, label: "Weekend" },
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
    marker: { index: 5, label: "Finance moves in" },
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
    marker: { index: 8, label: "Summer leave" },
  },
]

/** A monotone curve through the points, so the line never overshoots a day. */
function curve(xs: number[], ys: number[]) {
  const n = xs.length
  if (n < 2) return ""
  const dx = xs.slice(1).map((x, i) => x - xs[i])
  const slope = ys.slice(1).map((y, i) => (y - ys[i]) / dx[i])
  const tangent = xs.map((_, i) => {
    if (i === 0) return slope[0]
    if (i === n - 1) return slope[n - 2]
    if (slope[i - 1] * slope[i] <= 0) return 0
    const w1 = 2 * dx[i] + dx[i - 1]
    const w2 = dx[i] + 2 * dx[i - 1]
    return (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i])
  })
  let path = `M${xs[0]},${ys[0]}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    path += ` C${xs[i] + h},${ys[i] + tangent[i] * h} ${xs[i + 1] - h},${ys[i + 1] - tangent[i + 1] * h} ${xs[i + 1]},${ys[i + 1]}`
  }
  return path
}

const W = 1000
const H = 300

/**
 * The range as a line. Move a pointer across it, or focus it and use the
 * arrow keys, and the figure above follows the point under it.
 */
function ScrubChart({
  range,
  active,
  onActive,
  label,
  unit,
  decimals,
}: {
  range: MetricRange
  active: number | null
  onActive: (index: number | null) => void
  label: string
  unit: string
  decimals: number
}) {
  const values = range.points.map((point) => point.value)
  const high = Math.max(0, ...values)
  const low = Math.min(0, ...values)
  const top = high || !low ? Math.max(1, Math.ceil(high * 1.15)) : 0
  const bottom = Math.floor(low * 1.15)
  const ticks = low ? [bottom, top] : [top / 2, top]
  const y = (value: number) => ((top - value) / (top - bottom)) * H
  const xs = range.points.map((_, index) => values.length === 1 ? W / 2 : (index / (values.length - 1)) * W)
  const ys = values.map(y)
  const line = values.length === 1 ? `M0,${ys[0]} H${W}` : curve(xs, ys)
  const area = `${line} L${W},${y(0)} L0,${y(0)} Z`
  const at = (index: number) => ({
    left: `${(xs[index] / W) * 100}%`,
    top: `${(ys[index] / H) * 100}%`,
  })

  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
    onActive(Math.round(ratio * (range.points.length - 1)))
  }

  const marker = range.marker && range.points[range.marker.index] ? range.marker : undefined
  const last = values.length - 1
  const xLabels = last < 2 ? values.map((_, i) => i) : [0, Math.round(last / 2), last]
  const cursor = active ?? marker?.index
  const labelText = active === null ? marker?.label
    : `${range.points[active].label} · ${values[active].toFixed(decimals)} ${unit}`

  return (
    <div className="flex gap-3">
      <div aria-hidden="true" className="relative w-6 shrink-0 text-[0.8125rem] leading-none text-(--mkt-ink-soft) tabular-nums">
        {ticks.map((tick) => (
          <span key={tick} className="absolute end-0 -translate-y-1/2" style={{ top: `${y(tick) / H * 100}%` }}>
            {Number.isInteger(tick) ? tick : tick.toFixed(1)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${label}, ${range.label}`}
          aria-valuemin={0}
          aria-valuemax={range.points.length - 1}
          aria-valuenow={active ?? range.points.length - 1}
          aria-valuetext={(() => {
            const point = range.points[active ?? range.points.length - 1]
            return `${point.label}: ${point.value.toFixed(decimals)} ${unit}`
          })()}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerCancel={() => onActive(null)}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") onActive(null)
          }}
          onBlur={() => onActive(null)}
          onKeyDown={(event) => {
            const last = range.points.length - 1
            const current = active ?? last
            const next =
              event.key === "ArrowLeft" || event.key === "ArrowDown"
                ? current - 1
                : event.key === "ArrowRight" || event.key === "ArrowUp"
                  ? current + 1
                  : event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? last
                      : null
            if (event.key === "Escape") onActive(null)
            if (next === null) return
            event.preventDefault()
            onActive(Math.min(last, Math.max(0, next)))
          }}
          className="group/chart relative h-[220px] cursor-crosshair touch-pan-y rounded-(--mkt-radius-control) outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4 sm:h-[300px]"
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            {ticks.map((tick) => (
              <line
                key={tick}
                x1={0}
                x2={W}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--mkt-line)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="var(--mkt-line-strong)" vectorEffect="non-scaling-stroke" />
            <path key={`${range.id}-area`} d={area} fill="var(--mkt-accent-wash)" className="mkt-swap" />
            <path
              key={`${range.id}-line`}
              d={line}
              fill="none"
              stroke="var(--mkt-accent)"
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="mkt-swap"
            />
            {active !== null && (
              <line
                x1={xs[active]}
                x2={xs[active]}
                y1={0}
                y2={H}
                stroke="var(--mkt-ink)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>

          {marker && active === null && (
            <span aria-hidden="true" className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--mkt-paper) shadow-[inset_0_0_0_2px_var(--mkt-ink)]" style={at(marker.index)} />
          )}
          {cursor !== undefined && labelText && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute z-10 w-max max-w-[min(100%,12rem)] -translate-x-1/2 rounded-(--hui-radius-1) bg-(--mkt-ink) px-2 py-1 text-center text-[0.8125rem] leading-4 text-(--mkt-paper) tabular-nums [font-weight:500] [overflow-wrap:anywhere]"
              style={{
                left: `clamp(min(50%, 6rem), ${xs[cursor] / W * 100}%, max(50%, 100% - 6rem))`,
                ...(ys[cursor] < H * 0.35
                  ? { top: `calc(${ys[cursor] / H * 100}% + 12px)` }
                  : { bottom: `calc(${(1 - ys[cursor] / H) * 100}% + 12px)` }),
              }}
            >
              {labelText}
            </span>
          )}
          {active !== null && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--mkt-accent) shadow-[0_0_0_3px_var(--mkt-paper)]"
              style={at(active)}
            />
          )}
        </div>
        <div aria-hidden="true" className="relative mt-3 h-5 text-[0.8125rem] leading-5 text-(--mkt-ink-soft) tabular-nums">
          {xLabels.map((index) => (
            <span
              key={index}
              className={cn(
                "absolute max-w-[32%] truncate",
                last && index === 0 ? "left-0" : last && index === last ? "right-0" : "-translate-x-1/2"
              )}
              title={range.points[index].label}
              style={!last || (index > 0 && index < last) ? { left: `${(xs[index] / W) * 100}%` } : undefined}
            >
              {range.points[index].label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * One metric, large, over a chart. A range switch updates the figure, the
 * change, the chart and the caption together.
 */
export function StatsRangeChart({
  title = "Median days to sign-off",
  unit = "days",
  decimals: precision = 1,
  lowerIsBetter = true,
  ranges: data = DEFAULT_RANGES,
  defaultRange,
  footnote = "Example data from a 40-person legal and finance team.",
  id,
  className,
}: StatsRangeChartProps) {
  const ranges = data.filter((item) => item.points.length && item.points.every((point) => Number.isFinite(point.value)))
  const decimals = Number.isFinite(precision) ? Math.max(0, Math.min(precision, 12)) : 1
  const titleId = React.useId()
  const [rangeId, setRangeId] = React.useState(defaultRange ?? ranges[0]?.id)
  const range = ranges.find((item) => item.id === rangeId) ?? ranges[0]
  const [selection, setActive] = React.useState<number | null>(null)
  const active = selection !== null && range?.points[selection] ? selection : null
  const point = active === null ? undefined : range.points[active]
  if (!range) {
    return (
      <MarketingSection aria-labelledby={titleId} id={id} className={className}>
        <MarketingContainer>
          <h2 id={titleId} className="mkt-title">{title}</h2>
          <p role="status" className="mkt-body mt-4">No data available for this period.</p>
        </MarketingContainer>
      </MarketingSection>
    )
  }

  const values = range.points.map((item) => item.value)
  const extremes = [
    { label: "Lowest", index: values.indexOf(Math.min(...values)) },
    { label: "Highest", index: values.indexOf(Math.max(...values)) },
  ]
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
                value={point ? point.value : range.value}
                decimals={decimals}
                duration={0.8}
                className="ms-[-0.06em] text-(length:--fig) leading-none tracking-[-0.05em] tabular-nums [font-weight:500]"
                digitClassName="-me-[0.05em]"
              />
              <span className="mb-[calc(0.17*var(--fig)-0.2*var(--unit))] text-(length:--unit) leading-none tracking-[-0.03em] text-(--mkt-ink-soft) [font-weight:500]">
                {unit}
              </span>
            </p>
            {/* Reserve the comparison's height while scrubbing. Otherwise a blur can
                shift a range button between pointer down and pointer up. */}
            <div className="mt-4 grid">
              {point && (
                <p className="mkt-body col-start-1 row-start-1 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                  <span className="text-(--mkt-ink) [font-weight:500]">{point.label}</span>
                  <span>
                    {point.value === range.value
                      ? "on"
                      : point.value > range.value
                        ? "above"
                        : "below"}{" "}
                    the {range.label} figure of {range.value.toFixed(decimals)}
                  </span>
                </p>
              )}
              <p
                aria-live="polite"
                className={cn("mkt-body col-start-1 row-start-1 flex flex-wrap items-center gap-x-2 gap-y-1", point && "invisible")}
              >
                <span
                  className={cn(
                    "inline-flex items-center gap-1 tabular-nums [font-weight:500]",
                    good
                      ? "text-(--hui-color-foreground-success-primary)"
                      : "text-(--hui-color-foreground-danger-primary)"
                  )}
                >
                  {delta !== 0 && <Arrow className="size-4" strokeWidth={2} aria-hidden="true" />}
                  {delta === 0 ? "No change" : `${amount} ${unit}`}
                </span>
                {delta !== 0 && (
                  <span>
                    {direction} {range.previousLabel}
                  </span>
                )}
              </p>
            </div>
          </div>

          <ToggleGroup
            aria-label="Time range"
            size="lg"
            className="max-w-full self-start overflow-x-auto lg:self-end"
            value={[range.id]}
            onValueChange={(next: string[]) => {
              if (next[0]) {
                setActive(null)
                setRangeId(next[0])
              }
            }}
          >
            {ranges.map((item) => (
              <Toggle key={item.id} value={item.id} className="px-4">
                {item.label}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="mt-10 grid gap-x-(--mkt-column-gap) gap-y-8 border-t border-(--mkt-line) pt-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <ScrubChart
              key={range.id}
              range={range}
              active={active}
              onActive={setActive}
              label={typeof title === "string" ? title : "Value"}
              unit={unit}
              decimals={decimals}
            />
          </div>
          <div className="flex flex-col lg:col-span-4 lg:pt-2">
            <p key={range.id} aria-live="polite" className="mkt-lead mkt-swap text-(--mkt-ink)">
              {range.caption}
            </p>
            <ul key={`${range.id}-extremes`} className="m-0 mt-8 grid list-none gap-1 p-0">
              {extremes.map((item) => {
                const pressed = active === item.index
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => setActive(pressed ? null : item.index)}
                      className={cn(
                        "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-(--mkt-radius-control) border-0 px-3.5 text-start text-[0.9375rem] leading-6 tracking-[-0.008em] outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                        pressed
                          ? "bg-(--mkt-accent-wash) text-(--mkt-ink)"
                          : "bg-[color-mix(in_oklch,var(--mkt-ink)_4%,transparent)] text-(--mkt-ink) hover:bg-[color-mix(in_oklch,var(--mkt-ink)_8%,transparent)] active:bg-[color-mix(in_oklch,var(--mkt-ink)_11%,transparent)]"
                      )}
                    >
                      <span className="[font-weight:500]">{item.label}</span>
                      <span className="text-(--mkt-ink-soft) tabular-nums">{range.points[item.index].label}</span>
                      <span className="ms-auto tabular-nums [font-weight:500]">
                        {range.points[item.index].value.toFixed(decimals)}
                        <span className="text-(--mkt-ink-soft) [font-weight:400]"> {unit}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {footnote && <p className="mkt-meta mt-6 text-pretty lg:mt-auto lg:pt-6">{footnote}</p>}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { MetricRange, RangePoint, StatsRangeChartProps }
