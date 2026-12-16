"use client"

import * as React from "react"
import {
  ArrowDownRight as ArrowDownRightIcon,
  ArrowDown,
  ArrowUp,
  Table2,
  ArrowUpRight as ArrowUpRightIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/default/animated/number-ticker"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { Button } from "@/registry/default/ui/button"
import { Dialog, DialogPopup, DialogTitle, DialogTrigger } from "@/registry/default/ui/dialog"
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
      "Friday requests often wait until Monday. The peaks mark weekends, when fewer reviewers are online.",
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
      "Finance moved purchase orders from email to Recto in October. The median fell by more than half a day that month.",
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
    caption: "Summer leave slowed August reviews. The median returned to under three days in September.",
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
  compare,
}: {
  compare: boolean
  range: MetricRange
  active: number | null
  onActive: (index: number | null) => void
  label: string
  unit: string
  decimals: number
}) {
  const values = range.points.map((point) => point.value)
  const gradient = React.useId().replace(/[^a-z0-9]/gi, "")
  const reference = compare ? range.previous : 0
  const high = Math.max(0, reference, ...values)
  const low = Math.min(0, reference, ...values)
  const top = high || !low ? Math.max(1, Math.ceil(high * 1.15)) : 0
  const bottom = Math.floor(low * 1.15)
  const ticks = low ? [bottom, top] : [0, top / 4, top / 2, top * 0.75, top]
  const y = (value: number) => ((top - value) / (top - bottom)) * H
  const xs = range.points.map((_, index) => (values.length === 1 ? W / 2 : (index / (values.length - 1)) * W))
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
  const labelText =
    active === null
      ? marker?.label
      : `${range.points[active].label} · ${values[active].toFixed(decimals)} ${unit}`

  return (
    <div className="flex gap-3">
      <div
        aria-hidden="true"
        className="relative mb-8 w-7 shrink-0 text-[0.8125rem] leading-none text-(--mkt-ink-soft) tabular-nums"
      >
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute end-0 -translate-y-1/2"
            style={{ top: `${(y(tick) / H) * 100}%` }}
          >
            {Number.isInteger(tick) ? tick : Number(tick.toFixed(2))}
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
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible") && active === null) onActive(last)
          }}
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerCancel={() => onActive(null)}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) onActive(null)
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
          className="group/chart relative [container-type:inline-size] h-[220px] cursor-crosshair touch-pan-y rounded-(--mkt-radius-control) outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4 sm:h-[300px]"
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            <defs>
              <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="var(--mkt-accent)" stopOpacity=".24" />
                <stop offset="1" stopColor="var(--mkt-accent)" stopOpacity=".015" />
              </linearGradient>
            </defs>
            {ticks
              .filter((tick) => tick !== 0)
              .map((tick) => (
                <line
                  key={tick}
                  x1={0}
                  x2={W}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="var(--mkt-line-strong)"
                  strokeDasharray="3 5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            <line
              x1={0}
              x2={W}
              y1={y(0)}
              y2={y(0)}
              stroke="var(--mkt-line-strong)"
              vectorEffect="non-scaling-stroke"
            />
            <path key={`${range.id}-area`} d={area} fill={`url(#${gradient})`} className="mkt-swap" />
            {compare && (
              <line
                x1={0}
                x2={W}
                y1={y(range.previous)}
                y2={y(range.previous)}
                stroke="var(--mkt-ink-soft)"
                strokeDasharray="6 4"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
              />
            )}
            <path
              key={`${range.id}-line`}
              d={line}
              fill="none"
              stroke="var(--mkt-accent)"
              strokeWidth={2.5}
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
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--mkt-paper) shadow-[inset_0_0_0_2px_var(--mkt-ink)]"
              style={at(marker.index)}
            />
          )}
          {cursor !== undefined && labelText && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute z-10 left-0 w-max max-w-[min(100%,12rem)] rounded-(--hui-radius-1) bg-(--mkt-ink) px-2 py-1 text-center text-[0.8125rem] leading-4 text-(--mkt-paper) tabular-nums [font-weight:500] [overflow-wrap:anywhere]"
              style={{
                translate: `clamp(0px, ${(xs[cursor] / W) * 100}cqw - 50%, 100cqw - 100%) 0`,
                ...(ys[cursor] < H * 0.2
                  ? { top: `calc(${(ys[cursor] / H) * 100}% + 12px)` }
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
        <div
          aria-hidden="true"
          className="relative mt-3 h-5 text-[0.8125rem] leading-5 text-(--mkt-ink-soft) tabular-nums"
        >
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
  title = "Median time to sign-off",
  unit = "days",
  decimals: precision = 1,
  lowerIsBetter = true,
  ranges: data = DEFAULT_RANGES,
  defaultRange,
  footnote = "Example data from a 40-person legal and finance team.",
  id,
  className,
}: StatsRangeChartProps) {
  const ranges = data.filter(
    (item) =>
      Number.isFinite(item.value) &&
      Number.isFinite(item.previous) &&
      item.points.length &&
      item.points.every((point) => Number.isFinite(point.value))
  )
  const decimals = Number.isFinite(precision) ? Math.max(0, Math.min(precision, 12)) : 1
  const titleId = React.useId()
  const [rangeId, setRangeId] = React.useState(defaultRange ?? ranges[0]?.id)
  const range = ranges.find((item) => item.id === rangeId) ?? ranges[0]
  const [compare, setCompare] = React.useState(true)
  const [selection, setActive] = React.useState<number | null>(null)
  const active = selection !== null && range?.points[selection] ? selection : null
  const point = active === null ? undefined : range.points[active]
  if (!range) {
    return (
      <MarketingSection aria-labelledby={titleId} id={id} className={className}>
        <MarketingContainer>
          <h2 id={titleId} className="mkt-title">
            {title}
          </h2>
          <p role="status" className="mkt-body mt-4">
            No data available for this period.
          </p>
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
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 id={titleId} data-slot="metric-title" className="mkt-heading max-w-[24ch]">
            {title}
          </h2>
          <ToggleGroup
            aria-label="Time range"
            size="lg"
            className="w-full max-w-full flex-wrap rounded-2xl sm:w-fit sm:flex-nowrap sm:rounded-full"
            value={[range.id]}
            onValueChange={(next: string[]) => {
              if (next[0]) {
                setActive(null)
                setRangeId(next[0])
              }
            }}
          >
            {ranges.map((item) => (
              <Toggle
                key={item.id}
                value={item.id}
                className="min-h-10 min-w-0 flex-1 rounded-xl px-2 text-[0.875rem] leading-tight! whitespace-normal sm:flex-auto sm:rounded-full sm:px-4"
              >
                {item.label}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>

        <div className="mt-8 rounded-[24px] border border-(--mkt-line) bg-(--mkt-frame) p-4 shadow-[0_3px_9px_#0d183305] sm:p-8 lg:mt-11 lg:p-10">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="m-0 flex items-end gap-2.5 font-(family-name:--mkt-font-display)">
                <NumberTicker
                  value={point ? point.value : range.value}
                  decimals={decimals}
                  duration={point ? 0 : 0.55}
                  startOnView={false}
                  blur={false}
                  stagger={0}
                  className="ms-[-0.035em] text-[clamp(3.25rem,2rem+4vw,5rem)] font-medium tracking-[-0.045em] tabular-nums [line-height:1.1]!"
                  digitClassName="-me-[0.035em]"
                />
                <span className="mb-2.5 text-2xl leading-none tracking-tight text-(--mkt-ink-soft) sm:mb-3">
                  {unit}
                </span>
              </p>
              <div className="mt-2 grid text-[0.9375rem] text-(--mkt-ink-soft)">
                {point && (
                  <p className="col-start-1 row-start-1 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                    <span className="font-medium text-(--mkt-ink)">{point.label}</span>
                    <span>
                      Period value {range.value.toFixed(decimals)} {unit}
                    </span>
                  </p>
                )}
                <p
                  aria-live="polite"
                  className={cn(
                    "col-start-1 row-start-1 flex flex-wrap items-center gap-x-2 gap-y-1",
                    point && "invisible"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium tabular-nums",
                      good
                        ? "bg-[#e4f6ed] text-[#146042] dark:bg-[#153828] dark:text-[#8ce6bb]"
                        : "bg-[#ffedeb] text-[#a12216] dark:bg-[#442123] dark:text-[#ffa69a]"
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
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-pressed={compare}
                aria-label="Show previous period"
                onClick={() => setCompare((value) => !value)}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-(--mkt-line) px-3 text-sm text-(--mkt-ink-soft) hover:bg-(--mkt-wash) focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:bg-(--mkt-wash) aria-pressed:text-(--mkt-ink)"
              >
                <span
                  aria-hidden="true"
                  className={cn("w-5 border-t-[1.5px] border-dashed border-current", !compare && "opacity-30")}
                />
                Previous {range.previous.toFixed(decimals)} {unit}
              </button>
              <Dialog>
                <DialogTrigger
                  render={
                    <Button
                      size="icon-lg"
                      title="View values"
                      variant="outline"
                      className="rounded-xl"
                      aria-label="View data table"
                    />
                  }
                >
                  <Table2 aria-hidden="true" />
                </DialogTrigger>
                <DialogPopup className="w-[27rem] max-w-[calc(100vw-24px)] rounded-[20px]">
                  <div className="p-5 sm:p-7">
                    <DialogTitle className="pe-6 text-xl">
                      {title} · {range.label}
                    </DialogTitle>
                    <table className="mt-5 w-full border-collapse text-start text-[0.9375rem] tabular-nums">
                      <thead>
                        <tr className="text-(--mkt-ink-soft)">
                          <th scope="col" className="py-2 text-start font-medium">
                            Date
                          </th>
                          <th scope="col" className="text-end font-medium">
                            Value
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {range.points.map((item, index) => (
                          <tr key={index} className="border-t border-(--mkt-line)">
                            <th scope="row" className="py-2.5 text-start font-normal">
                              {item.label}
                            </th>
                            <td className="text-end">
                              {item.value.toFixed(decimals)} {unit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </DialogPopup>
              </Dialog>
            </div>
          </div>
          <div className="mt-9 min-w-0">
            <ScrubChart
              key={range.id}
              range={range}
              active={active}
              onActive={setActive}
              compare={compare}
              label={typeof title === "string" ? title : "Value"}
              unit={unit}
              decimals={decimals}
            />
          </div>

          <div className="mt-7 grid items-center gap-5 border-t border-(--mkt-line) pt-6 lg:grid-cols-2 lg:gap-9">
            <p key={range.id} aria-live="polite" className="mkt-body mkt-swap text-pretty">
              {range.caption}
            </p>
            <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
              {extremes.map((item, index) => {
                const pressed = active === item.index
                const Icon = index === 0 ? ArrowDown : ArrowUp
                return (
                  <li key={item.label}>
                    <button
                      type="button"
                      aria-pressed={pressed}
                      onClick={() => setActive(pressed ? null : item.index)}
                      className={cn(
                        "flex min-h-17 w-full cursor-pointer flex-wrap items-center gap-2 rounded-[14px] border border-(--mkt-line) px-3 py-2 text-start text-sm focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors",
                        pressed ? "border-(--mkt-accent-ink) bg-(--mkt-accent-wash)" : "hover:bg-(--mkt-wash)"
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4 text-(--mkt-ink-soft)" />
                      <span className="font-medium">
                        {item.label}
                        <span className="block font-normal text-(--mkt-ink-soft)">
                          {range.points[item.index].label}
                        </span>
                      </span>
                      <span className="ms-auto text-base font-medium tabular-nums">
                        {range.points[item.index].value.toFixed(decimals)}{" "}
                        <span className="text-sm font-normal text-(--mkt-ink-soft)">{unit}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
        {footnote && <p className="mkt-meta mt-4 text-pretty">{footnote}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { MetricRange, RangePoint, StatsRangeChartProps }
