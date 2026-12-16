"use client"

import * as React from "react"
import { AreaChart, type ChartConfig } from "honestui/charts"
import { Bell, CalendarDays, Check, CheckCheck, Download, Hourglass, Send, Timer, Users } from "honestui/icons"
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
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/registry/default/ui/select"

/* -------------------------------------------------------------------------------------------------
 * Data shapes
 * -----------------------------------------------------------------------------------------------*/

/** The stages a document waits in. Signed is the end of the line, so nothing waits there. */
type StageKey = "draft" | "review" | "changes" | "approved"

/** One day of approval activity for one team. */
interface OverviewDay {
  /** ISO date, such as "2026-12-07". */
  date: string
  /** Approval requests sent that day. */
  requests: number
  /** Requests decided that day. */
  decided: number
  /** Of those, approved without a round of changes. */
  firstPass: number
  /** Median hours from request to approval, for requests approved that day. */
  medianHours: number
  /** Requests still waiting for a decision at the end of the day. */
  waiting: number
  /** Documents signed that day. */
  signed: number
  /** Typical hours spent in each stage, for documents that left it that day. */
  stageHours: Record<StageKey, number>
}

/** A team's days, oldest first. Every team covers the same dates; the last one is today. */
interface OverviewTeam {
  id: string
  label: string
  days: OverviewDay[]
}

/** A document that is waiting on someone right now. */
interface WaitingDocument {
  id: string
  title: string
  /** The `id` of the team that sent it. */
  team: string
  stage: StageKey
  /** The person who has to act next. */
  waitingOn: string
  /** ISO date it entered this stage. */
  since: string
}

type AvatarColor =
  | "indigo"
  | "orange"
  | "mint"
  | "neutral"
  | "sky"
  | "grass"
  | "cyan"
  | "iris"
  | "purple"
  | "pink"
  | "crimson"
  | "gold"

interface OverviewPerson {
  name: string
  role: string
  color?: AvatarColor
}

type RangeKey = "7d" | "30d" | "13w"
type MetricKey = "requests" | "approve" | "firstPass" | "waiting"
type CompareKey = "previous" | "none"

/* -------------------------------------------------------------------------------------------------
 * Example data: Harrow Legal on Recto, ending Monday 7 December 2026
 * -----------------------------------------------------------------------------------------------*/

const EXAMPLE_PEOPLE: OverviewPerson[] = [
  { name: "Ines Duarte", role: "Legal lead", color: "iris" },
  { name: "Lena Fischer", role: "Legal", color: "grass" },
  { name: "Tomás Aller", role: "Finance", color: "gold" },
  { name: "Sam Okafor", role: "Sales", color: "sky" },
  { name: "Jonas Weck", role: "Operations", color: "cyan" },
  { name: "Mara Osei", role: "Brand", color: "purple" },
  { name: "Priya Nair", role: "Support", color: "pink" },
]

const TODAY_ISO = "2026-12-07"

function daysBefore(iso: string, count: number) {
  const date = parseDate(iso)
  date.setDate(date.getDate() - count)
  return isoDate(date)
}

/** Title, team, stage, waiting on, days in the stage. */
const DOCUMENT_ROWS: [string, string, StageKey, string, number][] = [
  ["Kiln data processing addendum", "legal", "review", "Lena Fischer", 4],
  ["Tidewater renewal 2027", "sales", "review", "Tomás Aller", 4],
  ["Harrow MSA v4", "legal", "review", "Ines Duarte", 2],
  ["Q4 pricing policy", "finance", "review", "Ines Duarte", 3],
  ["Bract supplier terms", "operations", "review", "Lena Fischer", 1],
  ["Wren Logistics order form", "sales", "review", "Tomás Aller", 1],
  ["Corve reseller agreement", "sales", "review", "Lena Fischer", 0],
  ["Halden office sublease", "operations", "review", "Tomás Aller", 3],
  ["Q1 travel policy", "finance", "review", "Jonas Weck", 0],
  ["Lumen Health BAA", "legal", "review", "Ines Duarte", 1],
  ["Brightwater NDA", "sales", "review", "Lena Fischer", 0],
  ["Support SLA 2027", "support", "review", "Ines Duarte", 2],
  ["Marlow sponsorship terms", "brand", "review", "Tomás Aller", 3],
  ["Pell & Mott engagement letter", "legal", "review", "Ines Duarte", 0],
  ["Fathom Lab statement of work", "operations", "changes", "Jonas Weck", 6],
  ["Nomen brand guidelines", "brand", "changes", "Mara Osei", 5],
  ["Refund policy 2027", "support", "changes", "Priya Nair", 4],
  ["Osprey Rail NDA", "sales", "changes", "Sam Okafor", 3],
  ["Ostra partnership MoU", "sales", "changes", "Sam Okafor", 2],
  ["Ferro supplier terms", "operations", "changes", "Jonas Weck", 2],
  ["Vale Studio statement of work", "brand", "changes", "Mara Osei", 1],
  ["Q1 budget sign-off policy", "finance", "changes", "Tomás Aller", 1],
  ["Kestrel pilot agreement", "sales", "changes", "Sam Okafor", 0],
  ["Data retention policy", "legal", "draft", "Ines Duarte", 8],
  ["Holt employee handbook 2027", "support", "draft", "Priya Nair", 5],
  ["Tamsin brand licence", "brand", "draft", "Mara Osei", 3],
  ["Sundial security review", "operations", "draft", "Jonas Weck", 2],
  ["Quill API terms", "legal", "draft", "Lena Fischer", 1],
  ["Northgate order form", "sales", "draft", "Sam Okafor", 0],
  ["Alder & Co lease", "operations", "approved", "Tomás Aller", 2],
  ["Cinder Health order form", "sales", "approved", "Sam Okafor", 3],
  ["Selby NDA", "sales", "approved", "Sam Okafor", 1],
  ["Rook data processing addendum", "legal", "approved", "Ines Duarte", 1],
  ["Ashby consulting SOW", "finance", "approved", "Tomás Aller", 0],
]

const EXAMPLE_DOCUMENTS: WaitingDocument[] = DOCUMENT_ROWS.map(
  ([title, team, stage, waitingOn, days], index) => ({
    id: `doc-${index + 1}`,
    title,
    team,
    stage,
    waitingOn,
    since: daysBefore(TODAY_ISO, days),
  })
)

/** A small seeded generator, so the example reads the same on every load. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function isoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

function parseDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day)
}

const TEAM_PROFILES = [
  { id: "sales", label: "Sales", share: 0.28, speed: 0.8, pass: 0.04, changes: 0.95 },
  { id: "legal", label: "Legal", share: 0.24, speed: 1.25, pass: -0.04, changes: 1.05 },
  { id: "operations", label: "Operations", share: 0.16, speed: 1.1, pass: 0, changes: 1.35 },
  { id: "finance", label: "Finance", share: 0.14, speed: 1, pass: 0.02, changes: 0.9 },
  { id: "brand", label: "Brand", share: 0.1, speed: 1.2, pass: -0.09, changes: 1.2 },
  { id: "support", label: "Support", share: 0.08, speed: 0.9, pass: 0.03, changes: 1 },
]

/** 182 days per team, so the longest range has a full previous period to compare with. */
function buildExampleTeams(): OverviewTeam[] {
  const total = 182
  const end = parseDate(TODAY_ISO)

  return TEAM_PROFILES.map((profile, teamIndex) => {
    const random = seeded(20261207 + teamIndex * 7919)
    // The queue today is the documents in review or sent back, so the figures and the list agree.
    const queueNow = EXAMPLE_DOCUMENTS.filter(
      (doc) => doc.team === profile.id && (doc.stage === "review" || doc.stage === "changes")
    ).length
    let waiting = queueNow + 2
    const days: OverviewDay[] = []

    for (let index = 0; index < total; index++) {
      const date = new Date(end)
      date.setDate(end.getDate() - (total - 1 - index))
      const weekday = date.getDay()
      const weekend = weekday === 0 || weekday === 6
      const progress = index / total
      const growth = 1 + progress / 3
      const isToday = index === total - 1
      const base = 54 * profile.share

      let requests = weekend
        ? Math.max(1, Math.round(base * 0.12 * (0.5 + random()) * growth))
        : Math.max(
            1,
            Math.round(base * (0.75 + random() * 0.5) * growth * (weekday === 2 || weekday === 3 ? 1.12 : 1))
          )
      // Monday 7 December has only run until mid-morning.
      if (isToday) requests = Math.max(1, Math.round(requests * 0.38))

      const decided = Math.max(1, Math.round(requests * (0.85 + random() * 0.2)))
      const rate = Math.min(0.98, Math.max(0.3, 0.68 + profile.pass + progress * 0.1 + (random() - 0.5) * 0.16))
      const firstPass = Math.min(decided, Math.round(decided * rate))
      const medianHours =
        (weekend ? 11 + random() * 6 : Math.max(1.5, 7.6 - progress * 2.4 + (random() - 0.5) * 2.2)) *
        profile.speed

      waiting = Math.max(
        0,
        Math.round(
          waiting * 0.8 +
            (queueNow + 1) * 0.2 +
            (requests - decided) * 0.3 +
            (random() - 0.5) * 6 * profile.share * 4
        )
      )
      if (isToday) waiting = queueNow

      // Changes have been taking longer since the start of November.
      const lateDrift = index > 145 ? (index - 145) * 0.22 : 0
      days.push({
        date: isoDate(date),
        requests,
        decided,
        firstPass,
        medianHours: Math.round(medianHours * 10) / 10,
        waiting,
        signed: Math.round(decided * 0.72 * (0.9 + random() * 0.2)),
        stageHours: {
          draft: Math.round((9 + random() * 8) * 10) / 10,
          review: Math.round(medianHours * 0.85 * 10) / 10,
          changes: Math.round((21 + lateDrift + random() * 8) * profile.changes * 10) / 10,
          approved: Math.round((weekend ? 16 : 6) + random() * 6),
        },
      })
    }

    return { id: profile.id, label: profile.label, days }
  })
}

const EXAMPLE_TEAMS = buildExampleTeams()

/* -------------------------------------------------------------------------------------------------
 * Rolling days up
 * -----------------------------------------------------------------------------------------------*/

const STAGES: { key: StageKey; label: string; who: (count: number) => string }[] = [
  {
    key: "draft",
    label: "Draft",
    who: (n) =>
      n === 1 ? "1 draft waits on its author to send it" : `${n} drafts wait on their authors to send them`,
  },
  {
    key: "review",
    label: "In review",
    who: (n) =>
      n === 1 ? "1 document in review waits on an approver" : `${n} documents in review wait on an approver`,
  },
  {
    key: "changes",
    label: "Changes requested",
    who: (n) =>
      n === 1
        ? "1 document sent back for changes waits on its author"
        : `${n} documents sent back for changes wait on their authors`,
  },
  {
    key: "approved",
    label: "Approved",
    who: (n) =>
      n === 1 ? "1 approved document waits for a signature" : `${n} approved documents wait for a signature`,
  },
]

interface Bucket {
  key: string
  /** First and last date in the bucket. */
  from: string
  to: string
  requests: number
  decided: number
  firstPass: number
  medianHours: number
  waiting: number
  signed: number
  stageHours: Record<StageKey, number>
}

function weighted(
  rows: OverviewDay[],
  value: (day: OverviewDay) => number,
  weight: (day: OverviewDay) => number
) {
  const total = rows.reduce((sum, day) => sum + weight(day), 0)
  if (total === 0) return 0
  return rows.reduce((sum, day) => sum + value(day) * weight(day), 0) / total
}

function isWeekend(iso: string) {
  const weekday = parseDate(iso).getDay()
  return weekday === 0 || weekday === 6
}

/** Rows for one date across teams, or for a run of dates. Counts add up; times are weighted. */
function rollUp(rows: OverviewDay[], waiting: "sum" | "last"): Bucket {
  const stageHours = Object.fromEntries(
    STAGES.map((stage) => [
      stage.key,
      weighted(
        rows,
        (day) => day.stageHours[stage.key],
        (day) => day.requests
      ),
    ])
  ) as Record<StageKey, number>
  return {
    key: rows.at(-1)?.date ?? "",
    from: rows[0]?.date ?? "",
    to: rows.at(-1)?.date ?? "",
    requests: rows.reduce((sum, day) => sum + day.requests, 0),
    decided: rows.reduce((sum, day) => sum + day.decided, 0),
    firstPass: rows.reduce((sum, day) => sum + day.firstPass, 0),
    medianHours: weighted(
      rows,
      (day) => day.medianHours,
      (day) => day.decided
    ),
    waiting: waiting === "sum" ? rows.reduce((sum, day) => sum + day.waiting, 0) : (rows.at(-1)?.waiting ?? 0),
    signed: rows.reduce((sum, day) => sum + day.signed, 0),
    stageHours,
  }
}

function bucketToDay(bucket: Bucket): OverviewDay {
  return { ...bucket, date: bucket.key }
}

const RANGES: { value: RangeKey; label: string; days: number; weekly: boolean }[] = [
  { value: "7d", label: "Last 7 days", days: 7, weekly: false },
  { value: "30d", label: "Last 30 days", days: 30, weekly: false },
  { value: "13w", label: "Last 13 weeks", days: 91, weekly: true },
]

/** Weeks are counted back from today, so the last one ends today. */
function toBuckets(days: OverviewDay[], weekly: boolean): Bucket[] {
  // Daily ranges plot working days only: approvals stop at the weekend, and a near-zero
  // Saturday and Sunday every week turn the line into a sawtooth. Totals still count every day.
  if (!weekly) return days.filter((day) => !isWeekend(day.date)).map((day) => rollUp([day], "last"))
  const buckets: Bucket[] = []
  for (let end = days.length; end > 0; end -= 7) {
    buckets.unshift(rollUp(days.slice(Math.max(0, end - 7), end), "last"))
  }
  return buckets
}

/* -------------------------------------------------------------------------------------------------
 * Formatting
 * -----------------------------------------------------------------------------------------------*/

const numberFormat = new Intl.NumberFormat("en-US")
const dayLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" })
const shortDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" })
const longDay = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" })
const weekdayLong = new Intl.DateTimeFormat("en-GB", { weekday: "long" })
const weekdayShort = new Intl.DateTimeFormat("en-GB", { weekday: "short" })

function formatHours(hours: number) {
  const whole = Math.floor(hours)
  const minutes = Math.round((hours - whole) * 60)
  if (minutes === 60) return `${whole + 1}h`
  if (whole === 0) return `${minutes}m`
  return minutes ? `${whole}h ${String(minutes).padStart(2, "0")}m` : `${whole}h`
}

/** Time in a stage: hours under a day, days after. */
function formatDwell(hours: number) {
  if (hours < 23.5) return `${Math.round(hours)} h`
  const days = hours / 24
  return `${days.toFixed(1)} days`
}

function formatRange(from: string, to: string) {
  const a = parseDate(from)
  const b = parseDate(to)
  if (from === to) return shortDay.format(a)
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${shortDay.format(b)}`
  return `${shortDay.format(a)} – ${shortDay.format(b)}`
}

function daysBetween(from: string, to: string) {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86400000)
}

function sincePhrase(since: string, today: string) {
  const days = daysBetween(since, today)
  if (days <= 0) return "since this morning"
  if (days === 1) return "since yesterday"
  if (days < 7) return `since ${weekdayLong.format(parseDate(since))}`
  return `since ${shortDay.format(parseDate(since))}`
}

function ageLabel(since: string, today: string) {
  const days = daysBetween(since, today)
  if (days <= 0) return "Today"
  return days === 1 ? "1 day" : `${days} days`
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

type Tone = "good" | "bad" | "neutral"
interface ChangeValue {
  text: string
  /** The same change in words, for screen readers. */
  words: string
  tone: Tone
}

function percentChange(current: number, previous: number): ChangeValue | null {
  if (previous === 0) return null
  const change = Math.round(((current - previous) / previous) * 1000) / 10
  if (Math.abs(change) < 0.1) return { text: "0%", words: "no change", tone: "neutral" }
  // More requests is volume, not a verdict, so it stays neutral.
  return {
    text: `${change > 0 ? "+" : "−"}${Math.abs(change)}%`,
    words: `${change > 0 ? "up" : "down"} ${Math.abs(change)} percent`,
    tone: "neutral",
  }
}

function hoursChange(current: number, previous: number): ChangeValue | null {
  if (!previous) return null
  const difference = current - previous
  const minutes = Math.round(Math.abs(difference) * 60)
  if (minutes === 0) return { text: "0m", words: "no change", tone: "neutral" }
  const amount = minutes < 60 ? `${minutes}m` : formatHours(Math.abs(difference))
  return {
    text: `${difference < 0 ? "−" : "+"}${amount}`,
    words: `${amount} ${difference < 0 ? "faster" : "slower"}`,
    tone: difference < 0 ? "good" : "bad",
  }
}

function pointsChange(current: number, previous: number): ChangeValue | null {
  const points = Math.round((current - previous) * 1000) / 10
  if (Math.abs(points) < 0.1) return { text: "0 pts", words: "no change", tone: "neutral" }
  return {
    text: `${points > 0 ? "+" : "−"}${Math.abs(points)} pts`,
    words: `${points > 0 ? "up" : "down"} ${Math.abs(points)} points`,
    tone: points > 0 ? "good" : "bad",
  }
}

function countChange(current: number, previous: number): ChangeValue | null {
  const difference = current - previous
  if (difference === 0) return { text: "0", words: "no change", tone: "neutral" }
  // A shorter queue is the good direction.
  return {
    text: `${difference > 0 ? "+" : "−"}${Math.abs(difference)}`,
    words: `${Math.abs(difference)} ${difference > 0 ? "more" : "fewer"}`,
    tone: difference < 0 ? "good" : "bad",
  }
}

const rate = (bucket: Bucket) => (bucket.decided ? bucket.firstPass / bucket.decided : 0)

const METRICS: Record<
  MetricKey,
  {
    label: string
    chartLabel: string
    unit: (value: number) => string
    value: (bucket: Bucket) => number
    format: (value: number) => string
    axis: (value: number) => string
    change: (current: number, previous: number) => ChangeValue | null
    /** Whether today’s half-finished day makes the last point provisional. */
    counting: boolean
  }
> = {
  requests: {
    label: "Requests sent",
    chartLabel: "Requests sent",
    unit: (value) =>
      `${numberFormat.format(Math.round(value))} ${Math.round(value) === 1 ? "request" : "requests"}`,
    value: (bucket) => bucket.requests,
    format: (value) => numberFormat.format(Math.round(value)),
    axis: (value) => numberFormat.format(value),
    change: percentChange,
    counting: true,
  },
  approve: {
    label: "Median time to approve",
    chartLabel: "Median time to approve",
    unit: (value) => formatHours(value),
    value: (bucket) => bucket.medianHours,
    format: formatHours,
    axis: (value) => `${value}h`,
    change: hoursChange,
    counting: true,
  },
  firstPass: {
    label: "Approved first time",
    chartLabel: "Approved without changes",
    unit: (value) => `${Math.round(value * 100)}%`,
    value: rate,
    format: (value) => `${Math.round(value * 100)}%`,
    axis: (value) => `${Math.round(value * 100)}%`,
    change: pointsChange,
    counting: true,
  },
  waiting: {
    label: "Waiting now",
    chartLabel: "Waiting at end of day",
    unit: (value) => `${numberFormat.format(Math.round(value))} waiting`,
    value: (bucket) => bucket.waiting,
    format: (value) => numberFormat.format(Math.round(value)),
    axis: (value) => numberFormat.format(value),
    change: countChange,
    counting: false,
  },
}

const METRIC_ORDER: MetricKey[] = ["requests", "approve", "firstPass", "waiting"]

/** Four even steps up to a round number just above the highest point. */
function niceScale(max: number, metric: MetricKey) {
  if (metric === "firstPass") return { top: 1, step: 0.25 }
  const raw = Math.max(max * 1.08, 1) / 4
  if (metric === "approve") {
    const step = [1, 2, 3, 4, 6, 8, 12, 24].find((candidate) => candidate >= raw) ?? Math.ceil(raw / 24) * 24
    return { top: step * 4, step }
  }
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = Math.max(1, ([1, 2, 2.5, 5, 10].find((m) => m * magnitude >= raw) ?? 10) * magnitude)
  const whole = Number.isInteger(step) ? step : Math.ceil(step)
  return { top: whole * 4, step: whole }
}

const METRIC_STYLE = {
  requests: { icon: Send, light: "#2059ed", dark: "#80abff" },
  approve: { icon: Timer, light: "#8257dc", dark: "#b59bff" },
  firstPass: { icon: CheckCheck, light: "#078368", dark: "#59d5b3" },
  waiting: { icon: Hourglass, light: "#c76616", dark: "#ffb46e" },
}

const PIPELINE_COLORS = ["#a0abc0", "#3667f2", "#f49a43", "#28b38c"]
const QUIET_CONTROL = "w-auto max-w-full gap-2"
const MUTED = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

const TONE_CLASS: Record<Tone, string> = {
  good: "text-emerald-800 dark:text-emerald-300",
  bad: "text-red-700 dark:text-red-300",
  neutral: "text-[var(--hui-color-foreground-base-secondary)]",
}

function Change({ value, className }: { value: ChangeValue | null; className?: string }) {
  if (!value) return null
  return (
    <span className={cn("tabular-nums", TONE_CLASS[value.tone], className)}>
      <span aria-hidden="true">{value.text}</span>
      <span className="sr-only">{value.words}</span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The trend chart: one metric, this period against the one before
 * -----------------------------------------------------------------------------------------------*/

const PLOT_INSET = { left: 40, right: 8, top: 12 }

function TrendChart({
  buckets,
  previous,
  metric,
  weekly,
  todayIso,
}: {
  buckets: Bucket[]
  previous: Bucket[] | null
  metric: MetricKey
  weekly: boolean
  todayIso: string
}) {
  const info = METRICS[metric]
  const [active, setActive] = React.useState<number | null>(null)
  const plotRef = React.useRef<HTMLDivElement>(null)
  const count = buckets.length
  const last = count - 1

  // A new metric or range starts with nothing picked.
  const signature = `${metric}-${buckets[0]?.key}-${count}`
  const [seen, setSeen] = React.useState(signature)
  if (seen !== signature) {
    setSeen(signature)
    setActive(null)
  }

  const values = buckets.map(info.value)
  const before = previous ? previous.map(info.value) : null
  const compareSeries = Boolean(before)
  const { top, step } = niceScale(Math.max(...values, ...(before ?? [0])), metric)
  const counting = info.counting && buckets[last]?.to === todayIso

  const data = React.useMemo(
    () =>
      buckets.map((bucket, index) => ({
        key: bucket.key,
        value: values[index],
        ...(before ? { previous: before[index] ?? null } : {}),
      })),
    // values and before follow buckets and metric.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [buckets, previous, metric]
  )

  const chart = React.useMemo(() => {
    const { light, dark } = METRIC_STYLE[metric]
    const config = {
      value: { label: info.chartLabel, colors: { light: [light], dark: [dark] } },
      previous: { label: "Previous period" },
    } satisfies ChartConfig
    const options = {
      grid: {
        left: PLOT_INSET.left,
        right: PLOT_INSET.right,
        top: PLOT_INSET.top,
        bottom: 0,
        outerBoundsMode: "none",
      },
      yAxis: { type: "value", show: false, min: 0, max: top },
      xAxis: { type: "category", show: false, boundaryGap: false, data: data.map((row) => row.key) },
      tooltip: { show: false },
    }
    return (
      <AreaChart
        data={data}
        config={config}
        xDataKey="key"
        curveType="monotoneX"
        animation={false}
        chartOptions={options}
        className="absolute inset-0 h-full w-full"
        ariaLabel={`${info.chartLabel}, ${weekly ? "by week" : "per working day"}. Use the arrow keys on the chart for each value.`}
      >
        <AreaChart.Area
          dataKey="value"
          compareDataKey={compareSeries ? "previous" : undefined}
          variant="gradient"
          strokeVariant="solid"
          strokeWidth={2}
          enableBufferLine={counting}
        />
      </AreaChart>
    )
  }, [data, top, counting, weekly, info.chartLabel, metric, compareSeries])

  const position = (index: number) => (count > 1 ? (index / last) * 100 : 50)
  const height = (value: number) => (1 - Math.min(value, top) / top) * 100

  const indexFromPointer = (clientX: number) => {
    const plot = plotRef.current
    if (!plot || count === 0) return null
    const rect = plot.getBoundingClientRect()
    const ratio = (clientX - rect.left) / rect.width
    return Math.max(0, Math.min(last, Math.round(ratio * last)))
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const from = active ?? last
    let next: number | null = from
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(0, from - 1)
    else if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(last, from + 1)
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = last
    else if (event.key === "Escape") next = null
    else return
    event.preventDefault()
    setActive(next)
  }

  const bucketLabel = (bucket: Bucket) =>
    weekly ? formatRange(bucket.from, bucket.to) : dayLabel.format(parseDate(bucket.key))

  const ticks = buckets
    .map((bucket, index) => ({ bucket, index }))
    .filter(({ index }) => {
      if (count <= 7) return true
      if (weekly) return (last - index) % 2 === 0
      return (last - index) % 5 === 0
    })
    .map(({ bucket, index }) => ({
      index,
      label:
        bucket.to === todayIso && !weekly
          ? "Today"
          : count <= 7
            ? `${weekdayShort.format(parseDate(bucket.key))} ${parseDate(bucket.key).getDate()}`
            : shortDay.format(parseDate(weekly ? bucket.from : bucket.key)),
    }))

  const picked = active === null ? null : buckets[active]
  const pickedValue = active === null ? 0 : values[active]
  const pickedBefore =
    active === null || !before || !previous ? null : { bucket: previous[active], value: before[active] }
  const pickedChange = pickedBefore ? info.change(pickedValue, pickedBefore.value) : null
  const unfinished = picked !== null && counting && active === last
  const flip = active !== null && position(active) > 55

  const valueText = (index: number) => {
    const bucket = buckets[index]
    const parts = [
      `${bucketLabel(bucket)}${counting && index === last ? ", still counting" : ""}: ${info.unit(values[index])}`,
    ]
    if (before && previous?.[index]) parts.push(`previous period ${info.unit(before[index])}`)
    return parts.join(", ")
  }

  return (
    <div>
      <div className="relative h-[220px] sm:h-[242px]">
        {/* Scale labels sit in the gutter the chart leaves for them. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {[1, 2, 3, 4].map((stepIndex) => (
            <span
              key={stepIndex}
              className="absolute inset-x-0 -translate-y-1/2 text-[12px] leading-4 tabular-nums text-[var(--hui-color-foreground-base-secondary)]"
              style={{
                top: `calc(${PLOT_INSET.top}px + (100% - ${PLOT_INSET.top}px) * ${1 - (stepIndex * step) / top})`,
              }}
            >
              {info.axis(stepIndex * step)}
              <span className="absolute top-1/2 left-10 right-2 border-t border-dashed border-[var(--line)]" />
            </span>
          ))}
        </div>

        {chart}

        <div
          ref={plotRef}
          className="absolute bottom-0"
          style={{ left: PLOT_INSET.left, right: PLOT_INSET.right, top: PLOT_INSET.top }}
        >
          {picked && active !== null ? (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <span
                className="absolute inset-y-0 w-px -translate-x-1/2 bg-[var(--hui-color-border-base-secondary)]"
                style={{ left: `${position(active)}%` }}
              />
              {pickedBefore ? (
                <span
                  className="absolute size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-[var(--metric)] bg-[var(--hui-color-background-base-primary)] opacity-70 "
                  style={{ left: `${position(active)}%`, top: `${height(pickedBefore.value)}%` }}
                />
              ) : null}
              <span
                className="absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--metric)] shadow-[0_0_0_2px_var(--hui-color-background-base-primary)] "
                style={{ left: `${position(active)}%`, top: `${height(pickedValue)}%` }}
              />
              <div
                className={cn(
                  "absolute top-0 w-max min-w-[176px] max-w-[min(17rem,calc(100%+2.75rem))] max-sm:[&_p]:gap-2 rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-primary)] px-3 py-2.5 text-[13px] leading-5 shadow-[0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:bg-[#222224] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)]",
                  "sm:left-[var(--x)]",
                  flip ? "max-sm:left-0 sm:-translate-x-[calc(100%+12px)]" : "max-sm:right-0 sm:translate-x-3"
                )}
                style={{ "--x": `${position(active)}%` } as React.CSSProperties}
              >
                <p className="m-0 text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                  {info.chartLabel}
                </p>
                <p className="m-0 mt-2 flex items-center justify-between gap-6">
                  <span className="flex items-center gap-2 text-[var(--hui-color-foreground-base-primary)]">
                    <span className="h-0.5 w-3 rounded-full bg-[var(--metric)]" />
                    {bucketLabel(picked)}
                    {unfinished ? (
                      <span className="text-[var(--hui-color-foreground-base-secondary)]">so far</span>
                    ) : null}
                  </span>
                  <span className="tabular-nums [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-primary)]">
                    {info.format(pickedValue)}
                  </span>
                </p>
                {pickedBefore ? (
                  <p className="m-0 flex items-center justify-between gap-6">
                    <span className="flex items-center gap-2 text-[var(--hui-color-foreground-base-secondary)]">
                      <svg className="h-0.5 w-3 text-[var(--metric)] opacity-60" viewBox="0 0 12 2">
                        <path d="M0 1h12" stroke="currentColor" strokeDasharray="2 2" strokeWidth="2" />
                      </svg>
                      {weekly
                        ? formatRange(pickedBefore.bucket.from, pickedBefore.bucket.to)
                        : dayLabel.format(parseDate(pickedBefore.bucket.key))}
                    </span>
                    <span className="tabular-nums text-[var(--hui-color-foreground-base-primary)]">
                      {info.format(pickedBefore.value)}
                    </span>
                  </p>
                ) : null}
                {pickedChange && !unfinished ? (
                  <p className="m-0 mt-1 text-right">
                    <Change value={pickedChange} />
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div
            role="slider"
            tabIndex={0}
            aria-label={`${info.chartLabel} ${weekly ? "by week" : "per working day"}`}
            aria-valuemin={1}
            aria-valuemax={count}
            aria-valuenow={(active ?? last) + 1}
            aria-valuetext={count ? valueText(active ?? last) : undefined}
            className="absolute -inset-x-2 inset-y-0 cursor-crosshair touch-pan-y rounded-[var(--hui-radius-2)] outline-none focus-visible:[outline:var(--hui-focus-ring)]"
            onPointerMove={(event) => setActive(indexFromPointer(event.clientX))}
            onPointerDown={(event) => setActive(indexFromPointer(event.clientX))}
            onPointerLeave={(event) => {
              if (event.currentTarget !== document.activeElement) setActive(null)
            }}
            onFocus={() => setActive((value) => value ?? last)}
            onBlur={() => setActive(null)}
            onKeyDown={onKeyDown}
          />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="relative mt-3 h-4 text-[12px] leading-4 tabular-nums text-[var(--hui-color-foreground-base-secondary)]"
        style={{ marginLeft: PLOT_INSET.left, marginRight: PLOT_INSET.right }}
      >
        {ticks.map((tick, order) => {
          const align = tick.index === 0 ? "start" : tick.index === last ? "end" : "center"
          return (
            <span
              key={tick.index}
              className={cn(
                "absolute top-0 whitespace-nowrap",
                // Phones keep every other label.
                (ticks.length - 1 - order) % 2 === 1 && "max-sm:hidden",
                tick.index === active && "text-[var(--hui-color-foreground-base-primary)]"
              )}
              style={{
                left: align === "end" ? undefined : `${position(tick.index)}%`,
                right: align === "end" ? 0 : undefined,
                transform: align === "center" ? "translateX(-50%)" : undefined,
              }}
            >
              {tick.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The block
 * -----------------------------------------------------------------------------------------------*/

interface DashboardOverviewProps {
  /** Each team’s days, oldest first, all ending today. Needs twice the longest range for comparisons. */
  teams?: OverviewTeam[]
  /** What is waiting right now. Drives the stage counts and the “Waiting on” list. */
  documents?: WaitingDocument[]
  /** Names, roles and avatar colors for the people documents wait on. */
  people?: OverviewPerson[]
  /** The range shown first. */
  defaultRange?: RangeKey
  /** The figure the chart shows first. */
  defaultMetric?: MetricKey
  /** Called when the range changes. */
  onRangeChange?: (range: RangeKey) => void
  /** Called when someone nudges a person about what is waiting on them. */
  onNudge?: (person: string, documents: WaitingDocument[]) => void
  title?: string
  /** The workspace name shown under the title. */
  workspace?: string
  navigation?: PageNavigation
  className?: string
}

function DashboardOverview({
  teams = EXAMPLE_TEAMS,
  documents = EXAMPLE_DOCUMENTS,
  people = EXAMPLE_PEOPLE,
  defaultRange = "30d",
  defaultMetric = "requests",
  onRangeChange,
  onNudge,
  title = "Overview",
  workspace = "Harrow Legal",
  navigation,
  className,
}: DashboardOverviewProps) {
  const titleId = React.useId()
  const pipelineId = React.useId()
  const waitingId = React.useId()
  const [range, setRange] = React.useState<RangeKey>(defaultRange)
  const [team, setTeam] = React.useState<string>("all")
  const [compare, setCompare] = React.useState<CompareKey>("previous")
  const [metric, setMetric] = React.useState<MetricKey>(defaultMetric)
  const [stage, setStage] = React.useState<StageKey | null>(null)
  const [nudged, setNudged] = React.useState<Record<string, boolean>>({})
  const [announcement, setAnnouncement] = React.useState("")

  const rangeInfo = RANGES.find((item) => item.value === range) ?? RANGES[1]

  // One series for the chosen team, or every team added together.
  const series = React.useMemo(() => {
    const chosen = team === "all" ? teams : teams.filter((item) => item.id === team)
    if (!chosen.length) return []
    const length = Math.min(...chosen.map((item) => item.days.length))
    return Array.from({ length }, (_, index) =>
      bucketToDay(
        rollUp(
          chosen.map((item) => item.days[item.days.length - length + index]),
          "sum"
        )
      )
    )
  }, [teams, team])

  const todayIso = series.at(-1)?.date ?? TODAY_ISO
  const length = Math.min(rangeInfo.days, series.length)
  const currentDays = React.useMemo(() => series.slice(-length), [series, length])
  // The comparison steps back whole weeks, so weekdays meet weekdays and weekends meet weekends.
  const offset = Math.ceil(length / 7) * 7
  const previousDays = React.useMemo(
    () =>
      series.length >= length + offset
        ? series.slice(series.length - length - offset, series.length - offset)
        : [],
    [series, length, offset]
  )
  const buckets = React.useMemo(() => toBuckets(currentDays, rangeInfo.weekly), [currentDays, rangeInfo.weekly])
  const previousBuckets = React.useMemo(
    () => toBuckets(previousDays, rangeInfo.weekly),
    [previousDays, rangeInfo.weekly]
  )
  const totals = React.useMemo(() => rollUp(currentDays, "last"), [currentDays])
  const previousTotals = React.useMemo(() => rollUp(previousDays, "last"), [previousDays])
  const comparing =
    compare === "previous" && currentDays.length > 0 && previousDays.length === currentDays.length

  // Where documents wait.
  const teamDocuments = React.useMemo(
    () => (team === "all" ? documents : documents.filter((doc) => doc.team === team)),
    [documents, team]
  )
  const slowest = STAGES.reduce((worst, item) =>
    totals.stageHours[item.key] > totals.stageHours[worst.key] ? item : worst
  )
  const journey = STAGES.reduce((sum, item) => sum + totals.stageHours[item.key], 0)
  const sentBack = totals.decided ? 1 - totals.firstPass / totals.decided : 0
  const activeStage = stage ?? slowest.key
  const activeStageInfo = STAGES.find((item) => item.key === activeStage) ?? STAGES[1]
  const slowestChange = totals.stageHours[slowest.key] - previousTotals.stageHours[slowest.key]

  const waitingRows = React.useMemo(() => {
    const groups = new Map<string, WaitingDocument[]>()
    for (const doc of teamDocuments) {
      if (doc.stage !== activeStage) continue
      groups.set(doc.waitingOn, [...(groups.get(doc.waitingOn) ?? []), doc])
    }
    return [...groups.entries()]
      .map(([name, docs]) => ({
        name,
        person: people.find((item) => item.name === name),
        docs: [...docs].sort((a, b) => a.since.localeCompare(b.since)),
      }))
      .sort((a, b) => a.docs[0].since.localeCompare(b.docs[0].since))
  }, [teamDocuments, activeStage, people])
  const stageCount = waitingRows.reduce((sum, row) => sum + row.docs.length, 0)

  const changeRange = (value: string | null) => {
    if (!value) return
    setRange(value as RangeKey)
    onRangeChange?.(value as RangeKey)
  }

  const nudge = (name: string, docs: WaitingDocument[]) => {
    setNudged((current) => ({ ...current, [`${activeStage}:${name}`]: true }))
    setAnnouncement(
      `Nudged ${name.split(" ")[0]} about ${docs.length} ${docs.length === 1 ? "document" : "documents"}.`
    )
    onNudge?.(name, docs)
  }

  // Keep the export in sync with the visible period and team, including weekend totals.
  function exportReport() {
    const rows = currentDays.map((day) => [
      day.date.replace(/[^0-9-]/g, ""),
      day.requests,
      day.decided,
      day.firstPass,
      Number(day.medianHours.toFixed(2)),
      day.waiting,
      day.signed,
    ])
    const csv = [["Date", "Requests", "Decisions", "First pass", "Median hours", "Waiting", "Signed"], ...rows]
      .map((row) => row.join(","))
      .join("\r\n")
    const file = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = file
    link.download = `approvals-${team}-${range}-${todayIso}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(file), 1000)
    setAnnouncement(`Exported ${rows.length} days of activity.`)
  }

  const segments = STAGES.map((item, i) => {
    const size = teamDocuments.filter((doc) => doc.stage === item.key).length
    const start = teamDocuments.filter((doc) => STAGES.findIndex((entry) => entry.key === doc.stage) < i).length
    const scale = 100 / Math.max(teamDocuments.length, 1)
    return { ...item, color: PIPELINE_COLORS[i], size, start: start * scale, share: size * scale }
  })
  const periodLabel = formatRange(currentDays[0]?.date ?? todayIso, todayIso)
  const previousLabel = previousDays.length
    ? formatRange(previousDays[0].date, previousDays[previousDays.length - 1].date)
    : ""
  const teamLabel = team === "all" ? "All teams" : (teams.find((item) => item.id === team)?.label ?? "")

  const teamItems = [
    { value: "all", label: "All teams" },
    ...teams.map((item) => ({ value: item.id, label: item.label })),
  ]
  const compareItems = [
    { value: "previous", label: "vs. previous" },
    { value: "none", label: "No comparison" },
  ]

  return (
    <section aria-labelledby={titleId} className={cn(PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      <MotionConfig reducedMotion="user">
        <header className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 id={titleId} data-slot="page-title" className={cn(PAGE_TITLE, "max-sm:pe-12")}>
              {title}
            </h2>
            <p className="m-0 mt-1 text-[14px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
              {workspace}
              {series.length > 0 && ` · ${longDay.format(parseDate(todayIso))}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select items={teamItems} value={team} onValueChange={(value) => value && setTeam(value)}>
              <SelectTrigger aria-label="Team" className={QUIET_CONTROL}>
                <Users aria-hidden="true" className="size-4 max-sm:hidden" />
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {teamItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <Select
              items={RANGES.map((item) => ({ value: item.value, label: item.label }))}
              value={range}
              onValueChange={changeRange}
            >
              <SelectTrigger aria-label="Date range" className={QUIET_CONTROL}>
                <CalendarDays aria-hidden="true" className="size-4 max-sm:hidden" />
                <SelectValue />
              </SelectTrigger>
              <SelectPopup align="end">
                {RANGES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            <Button
              variant="outline"
              onClick={exportReport}
              disabled={!currentDays.length}
              aria-label="Export report as CSV"
              className="max-sm:absolute max-sm:end-0 max-sm:top-0 max-sm:px-2.5"
            >
              <Download aria-hidden="true" />
              <span className="max-sm:sr-only">Export</span>
            </Button>
          </div>
        </header>

        {!buckets.length ? (
          <div
            role="status"
            className="mt-8 rounded-[var(--hui-radius-4)] border border-dashed border-[var(--hui-color-border-base-primary)] px-6 py-12 text-center"
          >
            <p className="m-0 text-base font-medium">No activity to show</p>
            <p className="mt-1 text-sm text-[var(--hui-color-foreground-base-secondary)]">
              Try another team or date range.
            </p>
          </div>
        ) : (
          <>
            {/* The figures choose what the chart shows. */}
            <div
              role="group"
              aria-label="Chart figure"
              className="mt-6 grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4"
            >
              {METRIC_ORDER.map((key) => {
                const info = METRICS[key]
                const { icon: MetricIcon, light, dark } = METRIC_STYLE[key]
                const selected = key === metric
                const value = info.value(totals)
                const trend = buckets.map(info.value)
                const low = Math.min(...trend)
                const span = Math.max(...trend) - low
                const points = trend
                  .map(
                    (v, i) =>
                      `${(100 * i) / Math.max(1, trend.length - 1)},${span ? 20 - (18 * (v - low)) / span : 11}`
                  )
                  .join(" ")
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setMetric(key)}
                    className={cn(
                      PANEL,
                      "group relative isolate flex cursor-pointer flex-col gap-2 overflow-hidden p-3 text-start outline-none transition-colors [--tone:var(--light)] hover:border-[var(--tone)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 sm:p-5 dark:[--tone:var(--dark)]",
                      selected && "border-[var(--tone)]"
                    )}
                    style={{ "--light": light, "--dark": dark } as React.CSSProperties}
                  >
                    {selected && (
                      <motion.span
                        aria-hidden="true"
                        layoutId={`${titleId}-metric`}
                        className="absolute inset-0 -z-10 rounded-[inherit] bg-[color-mix(in_srgb,var(--tone)_6%,transparent)]"
                        transition={{ type: "spring", bounce: 0.12, duration: 0.4 }}
                      />
                    )}
                    <span className={cn(MUTED, "flex items-start gap-2 font-medium")}>
                      <MetricIcon
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-[var(--tone)] max-[430px]:hidden"
                      />
                      {info.label}
                    </span>
                    <span className="mt-auto text-[clamp(1.35rem,2.4vw,1.95rem)] leading-tight font-semibold tracking-tight tabular-nums">
                      {info.format(value)}
                    </span>
                    <span className="flex min-h-6 w-full items-center gap-2 text-[13px] leading-5">
                      {comparing && (
                        <Change
                          value={info.change(value, info.value(previousTotals))}
                          className="shrink-0 font-medium"
                        />
                      )}
                      {trend.length > 1 && (
                        <svg
                          viewBox="0 0 100 22"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="ms-auto h-6 min-w-0 w-[55%] flex-1 text-[var(--tone)] sm:max-w-[65%]"
                        >
                          <polygon points={`0,22 ${points} 100,22`} fill="currentColor" fillOpacity=".08" />
                          <polyline
                            points={points}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.65}
                            vectorEffect="non-scaling-stroke"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,31%)]">
              <section
                aria-label="Trend"
                className={cn(
                  PANEL,
                  "flex flex-col p-4 [--metric:var(--light)] sm:p-6 dark:[--metric:var(--dark)]"
                )}
                style={
                  {
                    "--light": METRIC_STYLE[metric].light,
                    "--dark": METRIC_STYLE[metric].dark,
                  } as React.CSSProperties
                }
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3
                      data-slot="section-title"
                      className="text-[18px] leading-6 font-semibold tracking-[-0.025em]"
                    >
                      {METRICS[metric].chartLabel}
                    </h3>
                    <p className={cn(MUTED, "mt-1")}>
                      {teamLabel} · {rangeInfo.weekly ? "Weekly" : "Per working day"}
                    </p>
                  </div>
                  <Select
                    items={compareItems}
                    value={compare}
                    onValueChange={(value) => value && setCompare(value as CompareKey)}
                  >
                    <SelectTrigger aria-label="Comparison" size="small" className={QUIET_CONTROL}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectPopup>
                      {compareItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectPopup>
                  </Select>
                </div>
                <div className={cn(MUTED, "mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 tabular-nums")}>
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-[var(--metric)]" />
                    {periodLabel}
                  </span>
                  {comparing ? (
                    <span className="flex items-center gap-2">
                      <svg
                        aria-hidden="true"
                        className="h-0.5 w-3.5 text-[var(--metric)] opacity-60"
                        viewBox="0 0 14 2"
                      >
                        <path d="M0 1h14" stroke="currentColor" strokeDasharray="2 2" strokeWidth="2" />
                      </svg>
                      {previousLabel}
                    </span>
                  ) : null}
                </div>

                <div className="mt-4 flex-1">
                  <TrendChart
                    buckets={buckets}
                    previous={comparing ? previousBuckets : null}
                    metric={metric}
                    weekly={rangeInfo.weekly}
                    todayIso={todayIso}
                  />
                </div>

                <dl className="mt-6 grid grid-cols-3 gap-2 border-t border-[var(--line)] pt-4">
                  {[
                    ["Signed", numberFormat.format(totals.signed)],
                    ["Sent back", `${Math.round(sentBack * 100)}%`],
                    ["Time to sign", formatDwell(journey)],
                  ].map(([label, value]) => (
                    <div key={label} className="flex flex-col justify-between gap-1">
                      <dt className={MUTED}>{label}</dt>
                      <dd className="text-[16px] font-semibold tracking-[-0.025em] tabular-nums sm:text-[19px]">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section aria-labelledby={pipelineId} className={cn(PANEL, "flex flex-col p-4 sm:p-6")}>
                <h3
                  id={pipelineId}
                  data-slot="section-title"
                  className="text-[18px] leading-6 font-semibold tracking-[-0.025em]"
                >
                  Document pipeline
                </h3>
                <p className={cn(MUTED, "mt-1")}>Open now · Typical time per stage</p>
                <div className="relative mx-auto my-5 grid size-[10.75rem] place-items-center">
                  <svg
                    viewBox="0 0 120 120"
                    aria-hidden="true"
                    className="absolute inset-0 size-full -rotate-90"
                    fill="none"
                    strokeWidth="10"
                  >
                    {!teamDocuments.length && <circle cx="60" cy="60" r="53" stroke="var(--line)" />}
                    {segments
                      .filter((entry) => entry.size)
                      .map((entry) => {
                        const gap = entry.share === 100 ? 0 : Math.min(1, entry.share / 3)
                        return (
                          <circle
                            key={entry.key}
                            cx="60"
                            cy="60"
                            r="53"
                            pathLength="100"
                            stroke={entry.color}
                            strokeDasharray={`${entry.share - gap} ${100 - entry.share + gap}`}
                            strokeDashoffset={-entry.start - gap / 2}
                            onClick={() => setStage(entry.key)}
                            className={cn(
                              "cursor-pointer hover:stroke-[14px] motion-safe:transition-[stroke-width,stroke-dasharray,stroke-dashoffset] motion-safe:duration-300",
                              entry.key === activeStage && "stroke-[14px]"
                            )}
                          />
                        )
                      })}
                  </svg>
                  <p className="pointer-events-none flex flex-col items-center gap-0.5">
                    <span className="text-[34px] leading-10 font-semibold tracking-tight tabular-nums">
                      {teamDocuments.length}
                    </span>
                    <span className={MUTED}>Open now</span>
                  </p>
                </div>
                <div role="group" aria-label="Choose document stage" className="-mx-2 flex flex-col gap-0.5">
                  {segments.map((item) => {
                    const selected = item.key === activeStage
                    return (
                      <button
                        type="button"
                        key={item.key}
                        aria-pressed={selected}
                        aria-controls={waitingId}
                        onClick={() => setStage(item.key)}
                        className={cn(
                          "group relative isolate flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-start text-[13px] leading-5 outline-none hover:bg-[var(--neutral)] focus-visible:[outline:var(--hui-focus-ring)]",
                          selected && "font-medium"
                        )}
                      >
                        {selected && (
                          <motion.span
                            layoutId={`${titleId}-stage`}
                            className="absolute inset-0 -z-10 rounded-[inherit] bg-[var(--neutral)]"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className="size-2 shrink-0 rounded-full"
                          style={{ background: item.color }}
                        />
                        <span className="min-w-0 flex-1">{item.label}</span>
                        <span className={cn(MUTED, "whitespace-nowrap tabular-nums")}>
                          {formatDwell(totals.stageHours[item.key])}
                        </span>
                        <span className="w-7 shrink-0 text-end font-medium tabular-nums">
                          {item.size}
                          <span className="sr-only"> open</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className={cn(MUTED, "mt-auto pt-4 text-pretty")}>
                  <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
                    {slowest.label}
                  </span>{" "}
                  is the slowest stage
                  {comparing && Math.abs(slowestChange) >= 1
                    ? `, ${formatDwell(Math.abs(slowestChange))} ${slowestChange > 0 ? "longer" : "shorter"} than last period`
                    : ` at ${formatDwell(totals.stageHours[slowest.key])}`}
                  .
                </p>
              </section>
            </div>

            <section aria-labelledby={waitingId} className={cn(PANEL, "mt-4 p-4 sm:p-6")}>
              <h3
                id={waitingId}
                data-slot="section-title"
                className="text-[18px] leading-6 font-semibold tracking-[-0.025em]"
              >
                {activeStageInfo.label}
              </h3>
              <p aria-live="polite" className={cn(MUTED, "mt-1")}>
                {stageCount === 0
                  ? `Nothing is waiting in ${activeStageInfo.label.toLowerCase()}`
                  : activeStageInfo.who(stageCount)}
              </p>
              {waitingRows.length === 0 ? (
                <div className="mt-4 flex items-center gap-3 rounded-[var(--hui-radius-4)] bg-[var(--hui-color-background-neutral-primary)] px-4 py-5 text-[14px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                  <Check aria-hidden="true" className="size-4" />
                  {team === "all" ? "Every document" : `Every ${teamLabel} document`} has moved past{" "}
                  {activeStageInfo.label.toLowerCase()}. Choose another stage to see who the rest wait on.
                </div>
              ) : (
                <ul className="mt-4 list-none divide-y divide-[var(--line)] border-t border-[var(--line)] p-0">
                  {waitingRows.map((row) => {
                    const oldest = row.docs[0]
                    const days = daysBetween(oldest.since, todayIso)
                    const late = days >= 3
                    const done = nudged[`${activeStage}:${row.name}`]
                    const first = row.name.split(" ")[0]
                    return (
                      <li
                        key={row.name}
                        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-3.5 hover:bg-[var(--neutral)] md:grid-cols-[auto_minmax(0,13rem)_minmax(0,1fr)_5.5rem_auto] md:gap-x-5"
                      >
                        <Avatar
                          aria-hidden="true"
                          shape="full"
                          size="5"
                          variant="soft"
                          color={row.person?.color ?? "neutral"}
                        >
                          <AvatarFallback>{initials(row.name)}</AvatarFallback>
                          <BlockPortrait name={row.name} />
                        </Avatar>
                        <div className="min-w-0">
                          <p className="m-0 truncate text-[14px] leading-5 [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-primary)]">
                            {row.name}
                          </p>
                          <p className="m-0 truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] max-md:hidden">
                            {row.person?.role ?? ""} · {row.docs.length}{" "}
                            {row.docs.length === 1 ? "document" : "documents"}
                          </p>
                          <p className="m-0 [overflow-wrap:anywhere] text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] md:hidden">
                            {oldest.title}
                            {row.docs.length > 1 ? ` and ${row.docs.length - 1} more` : ""}
                          </p>
                        </div>
                        <div className="min-w-0 max-md:hidden">
                          <p className="m-0 truncate text-[14px] leading-5 text-[var(--hui-color-foreground-base-primary)]">
                            {oldest.title}
                          </p>
                          <p className="m-0 truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                            Oldest, {sincePhrase(oldest.since, todayIso)}
                            {row.docs.length > 1
                              ? ` · also ${row.docs
                                  .slice(1, 3)
                                  .map((doc) => doc.title)
                                  .join(", ")}${row.docs.length > 3 ? "…" : ""}`
                              : ""}
                          </p>
                        </div>
                        <p
                          className={cn(
                            "m-0 text-right text-[13px] leading-5 tabular-nums max-md:hidden",
                            late
                              ? "text-[color-mix(in_oklab,var(--hui-attention-11)_85%,var(--hui-attention-12))]"
                              : "text-[var(--hui-color-foreground-base-secondary)]"
                          )}
                        >
                          {ageLabel(oldest.since, todayIso)}
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "text-[13px] leading-5 tabular-nums md:hidden",
                              late
                                ? "text-[color-mix(in_oklab,var(--hui-attention-11)_85%,var(--hui-attention-12))]"
                                : "text-[var(--hui-color-foreground-base-secondary)]"
                            )}
                          >
                            {ageLabel(oldest.since, todayIso)}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={done}
                            onClick={() => nudge(row.name, row.docs)}
                            aria-label={
                              done
                                ? `Nudged ${first}`
                                : `Nudge ${first} about ${row.docs.length} ${row.docs.length === 1 ? "document" : "documents"}`
                            }
                            className="w-[5.75rem] justify-center text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)] max-md:w-auto"
                          >
                            {done ? <Check aria-hidden="true" /> : <Bell aria-hidden="true" />}
                            <span className="max-md:sr-only">{done ? "Nudged" : "Nudge"}</span>
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
              <p role="status" className="sr-only">
                {announcement}
              </p>
            </section>
          </>
        )}
      </MotionConfig>
    </section>
  )
}

export { DashboardOverview }
export type { DashboardOverviewProps, OverviewDay, OverviewPerson, OverviewTeam, WaitingDocument }
