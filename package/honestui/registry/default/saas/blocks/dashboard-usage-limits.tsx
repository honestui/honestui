"use client"

import * as React from "react"
import { ArrowUpRight, Bell, CodeXml, Files, HardDrive, Signature, Undo2, X } from "honestui/icons"
import { motion, MotionConfig } from "motion/react"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import {
  PAGE,
  PAGE_TITLE,
  PANEL,
  WorkspaceBar,
  type PageNavigation,
} from "@/registry/default/blocks/components/saas-page"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

/* -------------------------------------------------------------------------------------------------
 * Data shapes
 * -----------------------------------------------------------------------------------------------*/

type AvatarColor = "iris" | "gold" | "pink" | "cyan" | "purple" | "grass" | "sky" | "neutral"

/** What happens when a meter reaches its limit. */
type LimitBehavior = "continue" | "pause"

interface UsageShare {
  label: string
  value: number
}

interface UsageMeter {
  id: string
  /** The name of the meter, such as "Signatures". */
  label: string
  /** The unit after a number: "signatures", "GB". */
  unit: string
  /** The singular, for "per signature". Defaults to the unit. */
  unitOne?: string
  /** Units in the plan this month. */
  limit: number
  /** Amount used each day so far, 1st of the month first. The last entry is today, still counting. */
  daily: number[]
  /** For running totals such as storage: what was held when the month began. */
  startAt?: number
  /** Expected amount per working day from now on. Defaults to the average of the full working days so far. */
  pace?: number
  /** A weekend day as a share of a working day. Defaults to 0.08. */
  weekendShare?: number
  /** Decimal places to show. */
  digits?: number
  /** Price of each unit past the limit, if the plan lets you keep going. */
  overagePrice?: number
  /** What pausing means for this meter, in a few words. */
  pauseLabel?: string
  /** The limit on the next plan up. */
  nextPlanLimit?: number
  /** Where this month's usage came from. Should add up to the amount used. */
  breakdown?: UsageShare[]
  /** What the breakdown groups by: "By team", "By key". */
  breakdownLabel?: string
}

interface AlertRecipient {
  name: string
  color?: AvatarColor
}

/* -------------------------------------------------------------------------------------------------
 * Example data: Harrow Legal on Team, December 2026, Monday the 7th mid-morning
 * -----------------------------------------------------------------------------------------------*/

const EXAMPLE_METERS: UsageMeter[] = [
  {
    id: "signatures",
    label: "Signatures",
    unit: "signatures",
    unitOne: "signature",
    limit: 1000,
    daily: [54, 60, 57, 63, 6, 3, 24],
    overagePrice: 0.25,
    pauseLabel: "Pause new signature requests until 1 January",
    nextPlanLimit: 2500,
    breakdownLabel: "By team",
    breakdown: [
      { label: "Sales", value: 92 },
      { label: "Legal", value: 71 },
      { label: "Operations", value: 46 },
      { label: "Finance", value: 29 },
      { label: "Brand", value: 17 },
      { label: "Support", value: 12 },
    ],
  },
  {
    id: "storage",
    label: "Storage",
    unit: "GB",
    limit: 50,
    startAt: 36.4,
    daily: [0.24, 0.29, 0.21, 0.26, 0.01, 0.01, 0.09],
    digits: 1,
    overagePrice: 2,
    unitOne: "GB",
    pauseLabel: "Stop new uploads until you free up space",
    nextPlanLimit: 200,
    breakdownLabel: "By kind",
    breakdown: [
      { label: "Signed PDFs", value: 21.4 },
      { label: "Drafts and versions", value: 11.8 },
      { label: "Attachments", value: 4.31 },
    ],
  },
  {
    id: "api",
    label: "API calls",
    unit: "calls",
    unitOne: "call",
    limit: 100000,
    daily: [2900, 3200, 2800, 3100, 600, 500, 1100],
    weekendShare: 0.2,
    overagePrice: 0.0001,
    pauseLabel: "Return errors to API calls until 1 January",
    nextPlanLimit: 500000,
    breakdownLabel: "By key",
    breakdown: [
      { label: "Salesforce sync", value: 7900 },
      { label: "Zapier", value: 4100 },
      { label: "Internal scripts", value: 2200 },
    ],
  },
  {
    id: "documents",
    label: "Documents",
    unit: "documents",
    unitOne: "document",
    limit: 2000,
    daily: [52, 58, 55, 61, 6, 3, 21],
    overagePrice: 0.1,
    pauseLabel: "Stop new documents until 1 January",
    nextPlanLimit: 5000,
    breakdownLabel: "By team",
    breakdown: [
      { label: "Sales", value: 74 },
      { label: "Legal", value: 68 },
      { label: "Operations", value: 47 },
      { label: "Finance", value: 33 },
      { label: "Brand", value: 21 },
      { label: "Support", value: 13 },
    ],
  },
]

const EXAMPLE_RECIPIENTS: AlertRecipient[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
]

/* -------------------------------------------------------------------------------------------------
 * Tokens and formatting
 * -----------------------------------------------------------------------------------------------*/

const TOKENS =
  "[--caution:#a85400] [--series:#3e63dd] [--series-fill:rgb(62_99_221/0.07)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--weekend:rgb(0_0_0/0.025)] [--tip:#ffffff] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--bar-rule:rgb(255_255_255/0.16)] dark:[--caution:#ffb454] dark:[--series:#7590f2] dark:[--series-fill:rgb(117_144_242/0.1)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--weekend:rgb(255_255_255/0.025)] dark:[--tip:#222224] dark:[--bar:#2b2b2e]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const METER_ICONS = new Map([
  ["signatures", Signature],
  ["storage", HardDrive],
  ["api", CodeXml],
  ["documents", Files],
])

const CAUTION = "text-[var(--caution)]"
const BAR_BUTTON =
  "text-[var(--bar-ink)] no-underline hover:bg-[var(--bar-hover)] hover:no-underline hover:text-[var(--bar-ink)] focus-visible:[outline-color:var(--bar-ink)]"

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

function format(value: number, digits = 0) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

function money(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value)
}

function initials(name: string) {
  const parts = name.split(" ")
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
}

/** A number with its unit when the unit is a measure, such as GB; counts read fine bare. */
function withUnit(value: number, meter: UsageMeter, digits = 0) {
  return `${format(value, digits)}${meter.unit === "GB" ? " GB" : ""}`
}

function first(name: string) {
  return name.split(" ")[0]
}

/* -------------------------------------------------------------------------------------------------
 * The forecast
 * -----------------------------------------------------------------------------------------------*/

interface Month {
  year: number
  /** 0 for January. */
  month: number
  days: number
  /** Day of the month today, from 1. */
  today: number
  /** How much of today has gone, 0 to 1. */
  progress: number
}

function weekday(month: Month, day: number) {
  return new Date(month.year, month.month, day).getDay()
}

function isWeekend(month: Month, day: number) {
  const value = weekday(month, day)
  return value === 0 || value === 6
}

function dayName(month: Month, day: number, style: "long" | "short" = "short") {
  const name = WEEKDAYS[weekday(month, day)]
  return `${style === "long" ? name : name.slice(0, 3)} ${day} ${MONTHS_SHORT[month.month]}`
}

interface Point {
  /** Days since the month began: 0 is the 1st at midnight, `days` is the end of the month. */
  x: number
  y: number
}

interface Forecast {
  used: number
  /** The used line, from the start of the month to now. */
  actual: Point[]
  /** From now to the end of the month. */
  ahead: Point[]
  end: number
  pace: number
  /** Running total at the end of each day, 1st first. */
  byDay: number[]
  /** The amount added each day, 1st first. */
  addedByDay: number[]
}

function forecast(meter: UsageMeter, month: Month): Forecast {
  const start = meter.startAt ?? 0
  const today = Math.min(month.today, meter.daily.length)
  const full = meter.daily.slice(0, today - 1).filter((_, index) => !isWeekend(month, index + 1))
  const pace = meter.pace ?? (full.length ? full.reduce((sum, value) => sum + value, 0) / full.length : 0)
  const weekendShare = meter.weekendShare ?? 0.08

  const actual: Point[] = [{ x: 0, y: start }]
  const byDay: number[] = []
  const addedByDay: number[] = []
  let total = start
  for (let day = 1; day < today; day++) {
    total += meter.daily[day - 1] ?? 0
    actual.push({ x: day, y: total })
    byDay.push(total)
    addedByDay.push(meter.daily[day - 1] ?? 0)
  }
  total += meter.daily[today - 1] ?? 0
  const now = { x: today - 1 + month.progress, y: total }
  actual.push(now)

  const share = (day: number) => (isWeekend(month, day) ? pace * weekendShare : pace)
  const ahead: Point[] = [now]
  const rest = share(today) * (1 - month.progress)
  total += rest
  ahead.push({ x: today, y: total })
  byDay.push(total)
  addedByDay.push((meter.daily[today - 1] ?? 0) + rest)
  for (let day = today + 1; day <= month.days; day++) {
    total += share(day)
    ahead.push({ x: day, y: total })
    byDay.push(total)
    addedByDay.push(share(day))
  }
  return { used: now.y, actual, ahead, end: total, pace, byDay, addedByDay }
}

/** The first moment a line reaches a value, as days since the month began. */
function crossing(points: Point[], value: number) {
  for (let index = 1; index < points.length; index++) {
    const a = points[index - 1]
    const b = points[index]
    if (a.y < value && b.y >= value) return a.x + ((value - a.y) / (b.y - a.y)) * (b.x - a.x)
    if (index === 1 && a.y >= value) return a.x
  }
  return null
}

/** Where a meter passes a value: the day it already did, or the day it will. */
function whenReached(result: Forecast, value: number): { day: number; past: boolean } | null {
  const before = crossing(result.actual, value)
  if (before !== null) return { day: Math.max(1, Math.ceil(before)), past: true }
  const after = crossing(result.ahead, value)
  if (after !== null) return { day: Math.max(1, Math.ceil(after)), past: false }
  return null
}

/** A round step so the scale reads in four or five even marks. */
function niceScale(max: number) {
  const raw = max / 4
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * magnitude >= raw) ?? 10) * magnitude
  return { step, top: Math.ceil(max / step) * step }
}

/** A smooth line that never overshoots, so flat weekends stay flat. */
function monotonePath(points: { x: number; y: number }[]) {
  const n = points.length
  if (n < 2) return ""
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(points[i + 1].x - points[i].x)
    slope.push(dx[i] === 0 ? 0 : (points[i + 1].y - points[i].y) / dx[i])
  }
  const tangent: number[] = [slope[0]]
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) tangent.push(0)
    else {
      const w1 = 2 * dx[i] + dx[i - 1]
      const w2 = dx[i] + 2 * dx[i - 1]
      tangent.push((w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]))
    }
  }
  tangent.push(slope[n - 2])
  let path = `M${points[0].x},${points[0].y}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    path += `C${points[i].x + h},${points[i].y + tangent[i] * h} ${points[i + 1].x - h},${points[i + 1].y - tangent[i + 1] * h} ${points[i + 1].x},${points[i + 1].y}`
  }
  return path
}

function useWidth<T extends HTMLElement>() {
  const ref = React.useRef<T>(null)
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    setWidth(element.clientWidth)
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/* -------------------------------------------------------------------------------------------------
 * The chart: used so far, the forecast to month end, the limit, and the alert you drag
 * -----------------------------------------------------------------------------------------------*/

const INSET = { left: 48, right: 12, top: 28, bottom: 8 }

function ForecastChart({
  meter,
  result,
  month,
  threshold,
  onThresholdChange,
  onThresholdCommit,
}: {
  meter: UsageMeter
  result: Forecast
  month: Month
  threshold: number
  onThresholdChange: (value: number) => void
  onThresholdCommit: () => void
}) {
  const fillId = React.useId()
  const [frameRef, width] = useWidth<HTMLDivElement>()
  const [active, setActive] = React.useState<number | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const compact = width < 600
  const digits = meter.digits ?? 0
  const dragStart = React.useRef<{ id: number; threshold: number } | null>(null)

  const height = compact ? 232 : 260
  const plotWidth = Math.max(0, width - INSET.left - INSET.right)
  const plotHeight = height - INSET.top - INSET.bottom
  // The full 10–100% alert range must remain visible, including storage carried over from last month.
  const floor = 0
  const { step, top } = niceScale(Math.max(meter.limit * 1.12, result.end * 1.04) - floor)
  const ceiling = floor + top
  const sx = (x: number) => INSET.left + (x / month.days) * plotWidth
  const sy = (y: number) => INSET.top + (1 - (y - floor) / (ceiling - floor)) * plotHeight
  const toScreen = (points: Point[]) => points.map((point) => ({ x: sx(point.x), y: sy(point.y) }))

  const limitAt = crossing(result.ahead, meter.limit) ?? crossing(result.actual, meter.limit)
  const alertValue = meter.limit * threshold
  const alertAt = whenReached(result, alertValue)
  const alertX = crossing(result.actual, alertValue) ?? crossing(result.ahead, alertValue)
  const now = result.actual[result.actual.length - 1]

  // The forecast changes color once it is past the limit.
  const aheadBefore: Point[] = []
  const aheadAfter: Point[] = []
  for (const point of result.ahead) {
    if (limitAt === null || point.x <= limitAt) aheadBefore.push(point)
    if (limitAt !== null && point.x >= limitAt) aheadAfter.push(point)
  }
  if (limitAt !== null && limitAt > now.x) {
    aheadBefore.push({ x: limitAt, y: meter.limit })
    aheadAfter.unshift({ x: limitAt, y: meter.limit })
  }

  const actualPath = monotonePath(toScreen(result.actual))
  const areaPath = `${actualPath}L${sx(now.x)},${sy(floor)}L${sx(0)},${sy(floor)}Z`
  const ticks = Array.from({ length: Math.round(top / step) }, (_, index) => floor + (index + 1) * step)

  /* The alert line follows the pointer in 5% steps. */
  const thresholdFromY = (clientY: number, rect: DOMRect) => {
    const y = clientY - rect.top
    const value = floor + (1 - (y - INSET.top) / plotHeight) * (ceiling - floor)
    return Math.min(1, Math.max(0.1, Math.round((value / meter.limit) * 20) / 20))
  }

  const onHandleKey = (event: React.KeyboardEvent) => {
    const steps: Record<string, number> = {
      ArrowUp: 0.05,
      ArrowRight: 0.05,
      ArrowDown: -0.05,
      ArrowLeft: -0.05,
      PageUp: 0.1,
      PageDown: -0.1,
    }
    let next = threshold
    if (event.key in steps) next = threshold + steps[event.key]
    else if (event.key === "Home") next = 0.1
    else if (event.key === "End") next = 1
    else return
    event.preventDefault()
    onThresholdChange(Math.min(1, Math.max(0.1, Math.round(next * 20) / 20)))
  }

  const dayFromPointer = (clientX: number, rect: DOMRect) => {
    const x = (clientX - rect.left - INSET.left) / plotWidth
    return Math.min(month.days, Math.max(1, Math.round(x * month.days + 0.5)))
  }

  const onDayKey = (event: React.KeyboardEvent) => {
    const from = active ?? month.today
    let next = from
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(1, from - 1)
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(month.days, from + 1)
    else if (event.key === "Home") next = 1
    else if (event.key === "End") next = month.days
    else if (event.key === "Escape") {
      setActive(null)
      return
    } else return
    event.preventDefault()
    setActive(next)
  }

  const describeDay = (day: number) => {
    const value = result.byDay[day - 1] ?? 0
    const added = result.addedByDay[day - 1] ?? 0
    const kind =
      day < month.today ? "used" : day === month.today ? "used by end of today, forecast" : "forecast"
    return `${dayName(month, day, "long")}: ${format(value, digits)} ${meter.unit} ${kind}, ${format(added, digits)} that day`
  }

  const alertY = sy(Math.min(ceiling, alertValue))
  const activeX = active === null ? 0 : sx(active)
  const activeValue = active === null ? 0 : (result.byDay[active - 1] ?? 0)
  const tipWidth = Math.min(188, width)
  const tipLeft = Math.max(
    0,
    Math.min(width - tipWidth, activeX + tipWidth + 12 <= width ? activeX + 12 : activeX - tipWidth - 12)
  )
  const todayX = Math.max(18, Math.min(plotWidth - 18, sx(now.x) - INSET.left))
  const labels: { day: number; x: number }[] = []
  for (let day = 1; day <= month.days; day += 7) {
    const x = Math.max(20, Math.min(plotWidth - 20, ((day - 1) / month.days) * plotWidth))
    if (Math.abs(x - todayX) < 52 || x - (labels.at(-1)?.x ?? -Infinity) < 52) continue
    labels.push({ day, x })
  }

  const alertDrag = {
    onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
      if (!event.isPrimary || event.button !== 0 || dragStart.current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      if (event.currentTarget.tabIndex === 0) event.currentTarget.focus()
      dragStart.current = { id: event.pointerId, threshold }
      setActive(null)
      setDragging(true)
    },
    onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
      if (dragStart.current?.id !== event.pointerId || !frameRef.current) return
      onThresholdChange(thresholdFromY(event.clientY, frameRef.current.getBoundingClientRect()))
    },
    onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
      if (dragStart.current?.id !== event.pointerId) return
      dragStart.current = null
      setDragging(false)
      onThresholdCommit()
    },
    onLostPointerCapture(event: React.PointerEvent<HTMLDivElement>) {
      if (dragStart.current?.id !== event.pointerId) return
      onThresholdChange(dragStart.current.threshold)
      dragStart.current = null
      setDragging(false)
    },
  }

  return (
    <div>
      <div ref={frameRef} className="relative touch-pan-y select-none" style={{ height }}>
        {width > 0 ? (
          <>
            <svg aria-hidden="true" width={width} height={height} className="absolute inset-0 overflow-visible">
              <defs>
                <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--series)" stopOpacity=".24" />
                  <stop offset="100%" stopColor="var(--series)" stopOpacity=".025" />
                </linearGradient>
              </defs>
              {/* Weekends, where the line goes flat. */}
              {Array.from({ length: month.days }, (_, index) => index + 1)
                .filter((day) => isWeekend(month, day))
                .map((day) => (
                  <rect
                    key={day}
                    x={sx(day - 1)}
                    y={INSET.top}
                    width={sx(day) - sx(day - 1)}
                    height={plotHeight}
                    fill="var(--weekend)"
                  />
                ))}
              {ticks.map((tick) => (
                <line
                  key={tick}
                  x1={INSET.left}
                  x2={width - INSET.right}
                  y1={sy(tick)}
                  y2={sy(tick)}
                  stroke="var(--rule)"
                  strokeWidth={0.5}
                />
              ))}
              <line
                x1={INSET.left}
                x2={width - INSET.right}
                y1={sy(floor)}
                y2={sy(floor)}
                stroke="var(--hui-color-border-base-secondary)"
                strokeWidth={0.5}
              />

              {/* Used so far. */}
              <path d={areaPath} fill={`url(#${fillId})`} />
              <path d={actualPath} fill="none" stroke="var(--series)" strokeWidth={2} strokeLinecap="round" />

              {/* The forecast, dashed, and in the caution color past the limit. */}
              <path
                d={monotonePath(toScreen(aheadBefore))}
                fill="none"
                stroke="var(--series)"
                strokeWidth={2}
                strokeDasharray="2 5"
                strokeLinecap="round"
              />
              {aheadAfter.length > 1 ? (
                <path
                  d={monotonePath(toScreen(aheadAfter))}
                  fill="none"
                  stroke="var(--caution)"
                  strokeWidth={2}
                  strokeDasharray="2 5"
                  strokeLinecap="round"
                />
              ) : null}

              {/* The limit. */}
              <line
                x1={INSET.left}
                x2={width - INSET.right}
                y1={sy(meter.limit)}
                y2={sy(meter.limit)}
                stroke="var(--hui-color-foreground-base-primary)"
                strokeWidth={1}
              />

              {/* The alert line. */}
              <line
                x1={INSET.left}
                x2={width - INSET.right}
                y1={alertY}
                y2={alertY}
                stroke="var(--hui-color-foreground-base-secondary)"
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={dragging ? 1 : 0.8}
              />

              {/* Today. */}
              <line
                x1={sx(now.x)}
                x2={sx(now.x)}
                y1={sy(now.y) + 6}
                y2={sy(floor)}
                stroke="var(--hui-color-border-base-tertiary)"
                strokeWidth={1}
              />
              <circle
                cx={sx(now.x)}
                cy={sy(now.y)}
                r={4.5}
                fill="var(--series)"
                stroke="var(--hui-color-background-base-primary)"
                strokeWidth={2}
              />

              {/* Where the forecast meets the alert and the limit. */}
              {alertX !== null && alertX > 0 ? (
                <circle
                  cx={sx(alertX)}
                  cy={alertY}
                  r={3.5}
                  fill="var(--hui-color-background-base-primary)"
                  stroke="var(--hui-color-foreground-base-primary)"
                  strokeWidth={1.5}
                />
              ) : null}
              {limitAt !== null ? (
                <>
                  <line
                    x1={sx(limitAt)}
                    x2={sx(limitAt)}
                    y1={sy(meter.limit)}
                    y2={sy(floor)}
                    stroke="var(--caution)"
                    strokeWidth={1}
                    strokeDasharray="2 3"
                  />
                  <circle
                    cx={sx(limitAt)}
                    cy={sy(meter.limit)}
                    r={5}
                    fill="var(--caution)"
                    stroke="var(--hui-color-background-base-primary)"
                    strokeWidth={2}
                  />
                </>
              ) : null}

              {active !== null ? (
                <>
                  <line
                    x1={activeX}
                    x2={activeX}
                    y1={INSET.top}
                    y2={sy(floor)}
                    stroke="var(--hui-color-border-base-secondary)"
                    strokeWidth={1}
                  />
                  <circle
                    cx={activeX}
                    cy={sy(activeValue)}
                    r={4}
                    fill={active < month.today ? "var(--series)" : "var(--hui-color-background-base-primary)"}
                    stroke={activeValue > meter.limit ? "var(--caution)" : "var(--series)"}
                    strokeWidth={2}
                  />
                </>
              ) : null}
            </svg>

            {/* Scale. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 text-[12px] leading-4 tabular-nums text-[var(--hui-color-foreground-base-secondary)]"
            >
              {ticks.map((tick) => (
                <span key={tick} className="absolute left-0 -translate-y-1/2" style={{ top: sy(tick) }}>
                  {format(tick, tick % 1 ? 1 : 0)}
                </span>
              ))}
              <span className="absolute left-0 -translate-y-1/2" style={{ top: sy(floor) }}>
                {format(floor)}
              </span>

              {/* The limit's name sits on its line, at the left of the plot. */}
              <span
                className="absolute -translate-y-full pb-1 text-[13px] leading-4 [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-primary)]"
                style={{
                  top: sy(meter.limit),
                  left: INSET.left + 4,
                  visibility: plotWidth < 220 && Math.abs(alertY - sy(meter.limit)) < 17 ? "hidden" : undefined,
                }}
              >
                Limit {withUnit(meter.limit, meter)}
              </span>

              {limitAt !== null && sx(limitAt) - INSET.left > 210 && !compact ? (
                <span
                  className={cn(
                    "absolute -translate-y-full pb-2 whitespace-nowrap text-[13px] leading-4 [font-weight:var(--hui-font-weight-medium)]",
                    CAUTION,
                    "-translate-x-full pe-2.5 motion-safe:transition-opacity",
                    active !== null && "opacity-0"
                  )}
                  style={{ top: sy(meter.limit), left: sx(limitAt) }}
                >
                  {sx(limitAt) - INSET.left < 320 ? "" : limitAt <= now.x ? "Reached " : "Reaches the limit "}
                  {dayName(month, Math.ceil(limitAt))}
                </span>
              ) : null}

              {!compact &&
              alertX !== null &&
              alertX > now.x &&
              sx(alertX) - INSET.left > 160 &&
              width - sx(alertX) > 130 &&
              Math.abs(alertY - sy(meter.limit)) > 34 ? (
                <span
                  className={cn(
                    "absolute -translate-x-full -translate-y-full pb-1 pe-2 text-[13px] whitespace-nowrap motion-safe:transition-opacity",
                    active !== null && "opacity-0"
                  )}
                  style={{ top: alertY, left: sx(alertX) }}
                >
                  Alert email {dayName(month, Math.ceil(alertX))}
                </span>
              ) : null}
            </div>

            {/* Hover and arrow keys read out each day. */}
            <div
              role="slider"
              tabIndex={0}
              aria-label={`${meter.label} by day, ${MONTHS[month.month]}`}
              aria-valuemin={1}
              aria-valuemax={month.days}
              aria-valuenow={active ?? month.today}
              aria-valuetext={describeDay(active ?? month.today)}
              className="absolute cursor-crosshair rounded-[var(--hui-radius-2)] outline-none focus-visible:[outline:var(--hui-focus-ring)]"
              style={{ left: INSET.left - 4, right: INSET.right - 4, top: INSET.top, bottom: INSET.bottom }}
              onPointerMove={(event) => {
                if (event.pointerType === "mouse")
                  setActive(dayFromPointer(event.clientX, frameRef.current!.getBoundingClientRect()))
              }}
              onPointerDown={(event) =>
                setActive(dayFromPointer(event.clientX, frameRef.current!.getBoundingClientRect()))
              }
              onPointerLeave={(event) => {
                if (event.currentTarget !== document.activeElement) setActive(null)
              }}
              onFocus={() => setActive((value) => value ?? month.today)}
              onBlur={() => setActive(null)}
              onKeyDown={onDayKey}
            />

            {/* The alert: drag the line, or the handle at its end. */}
            <div
              aria-hidden="true"
              className="absolute cursor-ns-resize touch-none"
              style={{
                left: INSET.left,
                right: INSET.right + (compact ? 76 : 112),
                top: alertY - 7,
                height: 14,
              }}
              {...alertDrag}
            />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Alert threshold"
              aria-orientation="vertical"
              aria-valuemin={10}
              aria-valuemax={100}
              aria-valuenow={Math.round(threshold * 100)}
              aria-valuetext={`${Math.round(threshold * 100)}% of the limit, ${format(alertValue, digits)} ${meter.unit}${
                alertAt
                  ? `, ${alertAt.past ? "passed" : "reached"} ${dayName(month, alertAt.day, "long")}`
                  : ", not reached this month"
              }`}
              className={cn(
                "absolute flex h-7 -translate-y-1/2 cursor-ns-resize touch-none items-center gap-1.5 rounded-full bg-[var(--bar)] ps-2 pe-2.5 text-[13px] leading-4 tabular-nums text-[var(--bar-ink)] shadow-[var(--float)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 motion-safe:transition-[scale] motion-safe:duration-150",
                dragging && "scale-105"
              )}
              style={{ top: alertY, right: INSET.right }}
              {...alertDrag}
              onKeyDown={onHandleKey}
              onKeyUp={(event) => {
                if (
                  [
                    "ArrowUp",
                    "ArrowDown",
                    "ArrowLeft",
                    "ArrowRight",
                    "PageUp",
                    "PageDown",
                    "Home",
                    "End",
                  ].includes(event.key)
                )
                  onThresholdCommit()
              }}
            >
              <span aria-hidden="true" className="flex flex-col gap-[2px] opacity-70">
                <span className="h-px w-2 bg-current" />
                <span className="h-px w-2 bg-current" />
                <span className="h-px w-2 bg-current" />
              </span>
              <Bell aria-hidden="true" className="size-3" />
              <span className="[font-weight:var(--hui-font-weight-medium)]">
                {Math.round(threshold * 100)}%
              </span>
              <span className="text-[var(--bar-dim)] max-sm:hidden">· {format(alertValue, digits)}</span>
            </div>

            {active !== null ? (
              <div
                aria-hidden="true"
                data-slot="forecast-tooltip"
                className="pointer-events-none absolute z-10 rounded-[var(--hui-radius-3)] bg-[var(--tip)] px-3 py-2.5 text-[13px] leading-5 shadow-[var(--float)]"
                style={{ left: tipLeft, width: tipWidth, top: INSET.top }}
              >
                <p className="m-0 text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                  {dayName(month, active)}
                  {active === month.today ? " · today" : active > month.today ? " · forecast" : ""}
                </p>
                <p className="m-0 mt-1.5 flex items-baseline justify-between gap-6">
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">
                    {active < month.today ? "Used" : "By then"}
                  </span>
                  <span className="tabular-nums [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-primary)]">
                    {format(activeValue, digits)} {meter.unit === "GB" ? "GB" : ""}
                  </span>
                </p>
                <p className="m-0 flex items-baseline justify-between gap-6">
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">That day</span>
                  <span className="tabular-nums text-[var(--hui-color-foreground-base-primary)]">
                    +{format(result.addedByDay[active - 1] ?? 0, digits)}
                  </span>
                </p>
                {activeValue > meter.limit ? (
                  <p className={cn("m-0 mt-1 text-right tabular-nums", CAUTION)}>
                    {format(activeValue - meter.limit, digits)} over
                  </p>
                ) : null}
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      {/* Days along the bottom. */}
      <div
        aria-hidden="true"
        className="relative mt-2 h-4 text-[12px] leading-4 tabular-nums text-[var(--hui-color-foreground-base-secondary)]"
        style={{ marginLeft: INSET.left, marginRight: INSET.right }}
      >
        {labels.map(({ day, x }) => (
          <span key={day} className="absolute top-0 -translate-x-1/2 whitespace-nowrap" style={{ left: x }}>
            {day} {MONTHS_SHORT[month.month]}
          </span>
        ))}
        <span
          className="absolute top-0 -translate-x-1/2 [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-primary)]"
          style={{ left: todayX }}
        >
          Today
        </span>
      </div>
      {compact && (
        <dl className="mt-5 grid grid-cols-2 gap-x-3 rounded-[var(--hui-radius-3)] bg-[var(--weekend)] px-3 py-2.5 text-[13px] leading-5 tabular-nums">
          <div>
            <dt className={SECONDARY}>Alert at {Math.round(threshold * 100)}%</dt>
            <dd className="m-0 font-medium">{alertAt ? dayName(month, alertAt.day) : "Not reached"}</dd>
          </div>
          <div className="border-s border-[var(--rule)] ps-3">
            <dt className={SECONDARY}>Limit {withUnit(meter.limit, meter)}</dt>
            <dd className={cn("m-0 font-medium", limitAt !== null && CAUTION)}>
              {limitAt === null ? "Not reached" : dayName(month, Math.max(1, Math.ceil(limitAt)))}
            </dd>
          </div>
        </dl>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The block
 * -----------------------------------------------------------------------------------------------*/

interface DashboardUsageLimitsProps {
  /** The meters on the plan. The one closest to its limit leads. */
  meters?: UsageMeter[]
  /** The plan the limits come from. */
  planName?: string
  /** The plan with higher limits. */
  nextPlanName?: string
  workspace?: string
  /** This month, as "2026-12". */
  month?: string
  /** Today's day of the month. */
  today?: number
  /** How much of today has gone, 0 to 1. */
  dayProgress?: number
  /** The alert threshold, as a share of each limit. */
  defaultThreshold?: number
  /** Who the alert emails. */
  recipients?: AlertRecipient[]
  /** What each meter does at its limit, by meter id. Meters default to "continue". */
  defaultBehavior?: Record<string, LimitBehavior>
  /** Called when the alert line is let go, with the new share. */
  onThresholdChange?: (threshold: number) => void
  /** Called when a meter's limit behavior changes. */
  onBehaviorChange?: (meterId: string, behavior: LimitBehavior) => void
  /** Called from "Compare plans". */
  onComparePlans?: () => void
  plansHref?: string
  navigation?: PageNavigation
  className?: string
}

function DashboardUsageLimits({
  meters = EXAMPLE_METERS,
  planName = "Team",
  nextPlanName = "Business",
  workspace = "Harrow Legal",
  month: monthKey = "2026-12",
  today = 7,
  dayProgress = 0.4,
  defaultThreshold = 0.8,
  recipients = EXAMPLE_RECIPIENTS,
  defaultBehavior = {},
  onThresholdChange,
  onBehaviorChange,
  onComparePlans,
  plansHref,
  navigation,
  className,
}: DashboardUsageLimitsProps) {
  const titleId = React.useId()
  const sourceId = React.useId()
  const limitId = React.useId()
  const [year, monthNumber] = monthKey.split("-").map(Number)
  const month: Month = {
    year,
    month: monthNumber - 1,
    days: new Date(year, monthNumber, 0).getDate(),
    today,
    progress: dayProgress,
  }

  const results = React.useMemo(
    () =>
      meters
        .map((meter) => ({ meter, result: forecast(meter, month) }))
        .sort((a, b) => b.result.end / b.meter.limit - a.result.end / a.meter.limit),
    // month is rebuilt each render from these values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [meters, monthKey, today, dayProgress]
  )

  const [selectedId, setSelectedId] = React.useState(results[0]?.meter.id ?? "")
  const [threshold, setThreshold] = React.useState(defaultThreshold)
  const [behavior, setBehavior] = React.useState<Record<string, LimitBehavior>>(defaultBehavior)
  const [notice, setNotice] = React.useState<{ text: string; undo: () => void } | null>(null)
  const committed = React.useRef(defaultThreshold)

  const selected = results.find((item) => item.meter.id === selectedId) ?? results[0]
  if (!selected) return null
  const { meter, result } = selected
  const digits = meter.digits ?? 0
  const limitDay = whenReached(result, meter.limit)
  const over = Math.max(0, result.end - meter.limit)
  // Whole units are billed, so the estimate matches the invoice.
  const overCost = Number(format(over, digits).replace(/,/g, "")) * (meter.overagePrice ?? 0)
  const meterBehavior = behavior[meter.id] ?? "continue"
  const monthName = MONTHS[month.month]
  const nextMonth = MONTHS[(month.month + 1) % 12]
  const daysLeft = month.days - month.today + 1

  const commitThreshold = () => {
    const before = committed.current
    if (before === threshold) return
    committed.current = threshold
    onThresholdChange?.(threshold)
    setNotice({
      text: `Alert moved to ${Math.round(threshold * 100)}%`,
      undo: () => {
        committed.current = before
        setThreshold(before)
        onThresholdChange?.(before)
      },
    })
  }

  const changeBehavior = (value: LimitBehavior) => {
    const before = meterBehavior
    setBehavior((current) => ({ ...current, [meter.id]: value }))
    onBehaviorChange?.(meter.id, value)
    setNotice({
      text:
        value === "pause"
          ? `${meter.label} will pause at the limit`
          : `${meter.label} will keep going past the limit`,
      undo: () => {
        setBehavior((current) => ({ ...current, [meter.id]: before }))
        onBehaviorChange?.(meter.id, before)
      },
    })
  }

  const alertNames =
    recipients.length === 0
      ? "Nobody"
      : recipients.length === 1
        ? first(recipients[0].name)
        : `${recipients
            .slice(0, -1)
            .map((person) => first(person.name))
            .join(", ")} and ${first(recipients[recipients.length - 1].name)}`

  const compareAction =
    onComparePlans || plansHref ? (
      <Button
        variant="outline"
        onClick={onComparePlans}
        render={!onComparePlans && plansHref ? <a href={plansHref} /> : undefined}
      >
        Compare plans <ArrowUpRight aria-hidden="true" />
      </Button>
    ) : null
  const headline = limitDay
    ? limitDay.past
      ? `${workspace} passed its ${format(meter.limit)} ${meter.unit} on ${dayName(month, limitDay.day, "long")}.`
      : `At this pace ${workspace} reaches ${format(meter.limit, 0)} ${meter.unit === "GB" ? "GB" : meter.unit} on ${dayName(month, limitDay.day, "long")}.`
    : `${meter.label} should end ${monthName} near ${format(result.end, digits)} ${meter.unit}, ${Math.round((result.end / meter.limit) * 100)}% of the limit.`

  const total = meter.breakdown?.reduce((sum, item) => sum + item.value, 0) ?? 0
  const largest = Math.max(1, ...(meter.breakdown?.map((item) => item.value) ?? [1]))

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      <MotionConfig reducedMotion="user">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
            <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
              Usage
            </h2>
            <p className="m-0 text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              {workspace} on {planName} · 1–{month.days} {monthName}, {daysLeft} days left. Counts reset on 1{" "}
              {nextMonth}.
            </p>
          </div>
          {compareAction}
        </header>

        {/* The meters choose what the chart shows; the one closest to its limit leads. */}
        <div role="group" aria-label="Meter" className="mt-6 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
          {results.map(({ meter: item, result: itemResult }) => {
            const isSelected = item.id === meter.id
            const reach = whenReached(itemResult, item.limit)
            const share = itemResult.used / item.limit
            const endShare = itemResult.end / item.limit
            const itemDigits = item.digits ?? 0
            const Icon = METER_ICONS.get(item.id) ?? Files
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(item.id)}
                className={cn(
                  PANEL,
                  "group relative isolate flex cursor-pointer flex-col p-3 text-start outline-none transition-colors hover:border-[var(--ink-blue)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 sm:p-5",
                  isSelected && "border-[var(--ink-blue)]"
                )}
              >
                {isSelected && (
                  <motion.span
                    aria-hidden="true"
                    layoutId={`${titleId}-meter`}
                    className="absolute inset-0 -z-10 rounded-[inherit] bg-[var(--soft-blue)]"
                    transition={{ type: "spring", bounce: 0.12, duration: 0.4 }}
                  />
                )}
                <span className={cn(SECONDARY, "flex w-full flex-wrap items-center gap-1.5 font-medium")}>
                  <Icon aria-hidden="true" className="size-4 text-[var(--ink-blue)] max-sm:hidden" />
                  {item.label}
                  <span className="ms-auto text-[12px] font-normal tabular-nums max-sm:sr-only">
                    {Math.round(share * 100)}% used
                  </span>
                </span>
                <span className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-[clamp(1.35rem,2.4vw,1.95rem)] leading-tight font-semibold tracking-tight tabular-nums">
                    {format(itemResult.used, itemDigits)}
                  </span>
                  <span className={cn(SECONDARY, "tabular-nums")}>
                    of {format(item.limit)}
                    {item.unit === "GB" ? " GB" : ""}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="relative mt-3 block h-3 w-full overflow-hidden rounded-sm bg-[var(--line)] [mask-image:repeating-linear-gradient(to_right,black_0_4px,transparent_4px_6px)]"
                >
                  <span
                    className={cn(
                      "absolute inset-y-0 left-0 opacity-40",
                      endShare > 1 ? "bg-amber-600 dark:bg-orange-400" : "bg-[var(--series)]"
                    )}
                    style={{ width: `${Math.min(1, endShare) * 100}%` }}
                  />
                  <span
                    className="absolute inset-y-0 left-0 bg-[var(--series)]"
                    style={{ width: `${Math.min(1, share) * 100}%` }}
                  />
                </span>
                <span className="relative mt-2 text-[13px] leading-5 tabular-nums">
                  {reach ? (
                    <span className={CAUTION}>
                      {reach.past ? "Over since" : "Limit on"} {reach.day} {MONTHS_SHORT[month.month]}
                    </span>
                  ) : (
                    <span className="text-[var(--hui-color-foreground-base-secondary)]">
                      <span className="max-sm:hidden">Projected </span>
                      {Math.round(endShare * 100)}%<span className="sm:hidden"> projected</span>
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        {/* The forecast for the chosen meter. */}
        <section aria-label="Usage forecast" className={cn(PANEL, "mt-4 p-4 sm:p-6")}>
          <div className="flex flex-col gap-1">
            <p
              aria-live="polite"
              className="m-0 max-w-[46rem] text-[19px] leading-6 font-semibold tracking-[-0.025em] text-pretty"
            >
              {headline}
            </p>
            <p className={cn("m-0 max-w-[46rem]", SECONDARY)}>
              {limitDay && !limitDay.past
                ? `About ${format(result.end, digits)} by ${month.days} ${MONTHS_SHORT[month.month]}, ${format(over, digits)} over. `
                : ""}
              Forecast from {format(result.pace, digits)} {meter.unit} a working day
              {meter.startAt
                ? `, added to ${format(meter.startAt, digits)} ${meter.unit} held on 1 ${MONTHS_SHORT[month.month]}`
                : ""}
              .
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] leading-5 tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-[var(--series)]" />
              Used so far
            </span>
            <span className="flex items-center gap-2">
              <svg aria-hidden="true" className="h-0.5 w-3.5" viewBox="0 0 14 2">
                <path
                  d="M1 1h12"
                  stroke="var(--series)"
                  strokeDasharray="2 4"
                  strokeLinecap="round"
                  strokeWidth="2"
                />
              </svg>
              Forecast
            </span>
            {/* Limit and alert are labelled on the plot itself. */}
            <span className="ms-auto max-md:hidden">Adjust the alert by dragging or using the arrow keys</span>
          </div>

          <div className="mt-4">
            <ForecastChart
              key={meter.id}
              meter={meter}
              result={result}
              month={month}
              threshold={threshold}
              onThresholdChange={setThreshold}
              onThresholdCommit={commitThreshold}
            />
          </div>
        </section>

        <div className={cn("mt-4 grid gap-4", meter.breakdown?.length && "lg:grid-cols-2")}>
          {/* Where the usage came from. */}
          {meter.breakdown?.length ? (
            <section aria-labelledby={sourceId} className={cn(PANEL, "p-4 sm:p-6")}>
              <h3
                id={sourceId}
                data-slot="section-title"
                className="m-0 text-[18px] leading-6 font-semibold tracking-[-0.025em]"
              >
                {meter.label} {meter.breakdownLabel?.toLowerCase() ?? "by source"}
              </h3>
              <p className={cn(SECONDARY, "mt-1")}>
                {meter.breakdown[0].label} used{" "}
                {Math.round((meter.breakdown[0].value / Math.max(total, 1)) * 100)}% so far
              </p>
              <ul className="m-0 mt-6 flex list-none flex-col gap-5 p-0">
                {meter.breakdown.map((item) => (
                  <li
                    key={item.label}
                    className="grid grid-cols-[minmax(0,36%)_minmax(0,1fr)_auto] items-center gap-x-2 sm:grid-cols-[minmax(0,29%)_minmax(0,1fr)_auto] sm:gap-x-3 text-[14px] leading-5"
                  >
                    <span className="truncate">{item.label}</span>
                    <span aria-hidden="true" className="block h-2.5 rounded-full bg-[var(--line)]">
                      <span
                        className="block h-full rounded-full bg-[var(--series)] motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{ width: `${(item.value / largest) * 100}%` }}
                      />
                    </span>
                    <span className="min-w-12 text-right tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                      {withUnit(item.value, meter, digits)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* What happens at the limit, and who hears about it first. */}
          <section aria-labelledby={limitId} className={cn(PANEL, "p-4 sm:p-6")}>
            <h3
              id={limitId}
              data-slot="section-title"
              className="m-0 text-[18px] leading-6 font-semibold tracking-[-0.025em]"
            >
              When {meter.label.toLowerCase()} reach{meter.unit === "GB" ? "es" : ""} {format(meter.limit)}
              {meter.unit === "GB" ? " GB" : ""}
            </h3>
            <p className={cn(SECONDARY, "mt-1")}>
              {meterBehavior === "pause"
                ? `Recto pauses until 1 ${nextMonth}`
                : `Recto keeps going and bills each extra ${meter.unitOne ?? meter.unit}`}
            </p>

            <RadioGroup
              aria-label={`When ${meter.label.toLowerCase()} reach the limit`}
              value={meterBehavior}
              onValueChange={(value) => changeBehavior(value as LimitBehavior)}
              className="mt-4 gap-2"
            >
              {(["continue", "pause"] as const).map((option) => {
                const checked = meterBehavior === option
                return (
                  <label
                    key={option}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-[var(--hui-radius-3)] px-3 py-3 motion-safe:transition-colors",
                      checked
                        ? "bg-[var(--soft-blue)] ring-1 ring-[var(--series)]"
                        : "ring-1 ring-[var(--line)] hover:bg-[var(--neutral)]"
                    )}
                  >
                    <Radio value={option} className="mt-0.5" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[14px] leading-5 font-medium">
                        {option === "continue"
                          ? `Keep going at ${money(meter.overagePrice ?? 0)} per ${meter.unitOne ?? meter.unit}`
                          : (meter.pauseLabel ?? "Pause until the month resets")}
                      </span>
                      <span className={SECONDARY}>
                        {option === "continue"
                          ? over > 0
                            ? `About ${money(overCost)} on the 1 ${MONTHS_SHORT[(month.month + 1) % 12]} invoice at this pace.`
                            : "Nothing extra at this pace."
                          : limitDay && !limitDay.past
                            ? `From ${dayName(month, limitDay.day, "long")} at this pace. Documents already out keep their signatures.`
                            : "Nothing pauses at this pace."}
                      </span>
                    </span>
                  </label>
                )
              })}
            </RadioGroup>

            <div className="mt-5 flex items-start gap-3">
              <span className="flex shrink-0 -space-x-1.5 pt-0.5">
                {recipients.map((person) => (
                  <Avatar
                    key={person.name}
                    aria-hidden="true"
                    shape="full"
                    size="3"
                    variant="soft"
                    color={person.color ?? "neutral"}
                    className="ring-2 ring-[var(--hui-color-background-base-primary)]"
                  >
                    <AvatarFallback>{initials(person.name)}</AvatarFallback>
                    <BlockPortrait name={person.name} />
                  </Avatar>
                ))}
              </span>
              <p className={cn("m-0", SECONDARY)}>
                <span className="text-[var(--hui-color-foreground-base-primary)]">
                  {alertNames} {recipients.length === 1 ? "gets" : "get"} an email at{" "}
                  {Math.round(threshold * 100)}%
                </span>
                {(() => {
                  const at = whenReached(result, meter.limit * threshold)
                  if (!at) return `, which ${meter.label.toLowerCase()} won't reach this month.`
                  return at.past
                    ? `, which ${meter.label.toLowerCase()} passed on ${dayName(month, at.day)}.`
                    : `, around ${dayName(month, at.day, "long")} for ${meter.label.toLowerCase()}.`
                })()}
              </p>
            </div>

            {meter.nextPlanLimit ? (
              <p className={cn("m-0 mt-5", SECONDARY)}>
                {nextPlanName} includes {format(meter.nextPlanLimit)} {meter.unit} a month.{" "}
                {onComparePlans || plansHref ? (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={onComparePlans}
                    render={!onComparePlans && plansHref ? <a href={plansHref} /> : undefined}
                    className="px-0 text-[var(--ink-blue)]"
                  >
                    Compare plans
                  </Button>
                ) : null}
              </p>
            ) : null}
          </section>
        </div>

        <p role="status" className="sr-only">
          {notice?.text ?? ""}
        </p>

        {/* Each change saves at once; the bar offers the way back. */}
        <div className="pointer-events-none sticky bottom-4 z-20 mt-8 flex justify-center sm:bottom-6">
          {notice ? (
            <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2">
              <span className="min-w-0 truncate py-1.5 pe-2 text-[13px] leading-5">{notice.text}</span>
              <Button
                variant="link"
                size="sm"
                className={BAR_BUTTON}
                onClick={() => {
                  notice.undo()
                  setNotice(null)
                }}
              >
                <Undo2 aria-hidden="true" />
                Undo
              </Button>
              <Button
                variant="link"
                size="icon-sm"
                aria-label="Dismiss"
                className={BAR_BUTTON}
                onClick={() => setNotice(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </div>
      </MotionConfig>
    </section>
  )
}

export { DashboardUsageLimits }
export type { AlertRecipient, DashboardUsageLimitsProps, LimitBehavior, UsageMeter, UsageShare }
