"use client"

import * as React from "react"
import {
  ArrowLeft as ArrowLeftIcon,
  Bell as BellIcon,
  Check as CheckIcon,
  ChevronsUpDown as ChevronsUpDownIcon,
  CircleAlert as CircleAlertIcon,
  FileText as FileTextIcon,
  Inbox as InboxIcon,
  Plus as PlusIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Users as UsersIcon,
} from "honestui/icons"
import { AnimatePresence, motion, MotionConfig } from "motion/react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"
import { Spinner } from "@/registry/default/ui/spinner"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

/* ---------------------------------------------------------------- Types */

interface WorkspaceColor {
  id: string
  label: string
  /** Fill for the monogram, and the accent the drawn workspace takes on. A CSS color or variable. */
  fill: string
  /** Text on the fill. */
  ink: string
}

interface WorkspaceSetupValues {
  name: string
  monogram: string
  color: string
  approvers: 1 | 2
  reminderDays: number
}

type AvatarColor = "neutral" | "indigo" | "orange" | "mint" | "sky" | "cyan" | "iris" | "purple" | "pink" | "gold" | "grass"

interface SetupPerson {
  name: string
  color: AvatarColor
}

type PreviewStage = "Draft" | "In review"

interface PreviewDocument {
  name: string
  /** A short type code drawn on the page mark, such as MSA or NDA. */
  kind: string
  stage: PreviewStage
  /** Who approves it, in order. The rule decides how many of them are asked. */
  approvers: [string, string]
  /** How many have approved so far, before the rule caps it. */
  approved: number
  /** ISO date the current approver was asked. */
  since?: string
  /** ISO due date. */
  due: string
  owner: string
}

interface OnboardingWorkspaceSetupProps {
  /** Starting values. */
  defaultValues?: Partial<WorkspaceSetupValues>
  /** The flat colors to choose from. */
  colors?: WorkspaceColor[]
  /** Reminder cadences on offer, in days. */
  reminderOptions?: number[]
  /** Documents drawn in the miniature of the workspace. */
  documents?: PreviewDocument[]
  /** People in the drawing, with the tint of their initials. */
  people?: SetupPerson[]
  /** The person setting up, who sends the requests in the drawing. */
  me?: string
  /** ISO date the drawing treats as today. Reminders count from it. */
  today?: string
  /** Called with the settings when the workspace is created. */
  onSubmit?: (values: WorkspaceSetupValues) => void | Promise<void>
  /** Called by the Back button. Hidden when not passed. */
  onBack?: () => void
  /** Optional destination for the next step after success. */
  inviteHref?: string
  className?: string
}

/* ----------------------------------------------------------------- Data */

const DEFAULT_COLORS: WorkspaceColor[] = [
  { id: "ink", label: "Ink", fill: "var(--hui-color-background-neutral-emphasis)", ink: "var(--hui-color-foreground-base-emphasis)" },
  { id: "blue", label: "Blue", fill: "color-mix(in oklch, var(--hui-color-viz-blue-9) 78%, black)", ink: "white" },
  { id: "iris", label: "Iris", fill: "var(--hui-color-viz-iris-9)", ink: "white" },
  { id: "jade", label: "Jade", fill: "color-mix(in oklch, var(--hui-color-viz-jade-9) 72%, black)", ink: "white" },
  { id: "crimson", label: "Crimson", fill: "color-mix(in oklch, var(--hui-color-viz-crimson-9) 80%, black)", ink: "white" },
  { id: "orange", label: "Orange", fill: "color-mix(in oklch, var(--hui-color-viz-orange-9) 74%, black)", ink: "white" },
]

const PEOPLE: SetupPerson[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const DOCUMENTS: PreviewDocument[] = [
  { name: "Harrow MSA v4", kind: "MSA", stage: "In review", approvers: ["Lena Fischer", "Tomás Aller"], approved: 1, since: "2026-12-03", due: "2026-12-11", owner: "Ines Duarte" },
  { name: "Tidewater renewal 2027", kind: "RNW", stage: "In review", approvers: ["Tomás Aller", "Ines Duarte"], approved: 1, since: "2026-12-04", due: "2026-12-09", owner: "Tomás Aller" },
  { name: "Kiln data processing addendum", kind: "DPA", stage: "In review", approvers: ["Priya Nair", "Lena Fischer"], approved: 0, since: "2026-12-07", due: "2026-12-16", owner: "Ines Duarte" },
  { name: "Fathom Lab statement of work", kind: "SOW", stage: "Draft", approvers: ["Tomás Aller", "Ines Duarte"], approved: 0, due: "2026-12-18", owner: "Jonas Weck" },
  { name: "Bract supplier terms", kind: "TRM", stage: "Draft", approvers: ["Jonas Weck", "Lena Fischer"], approved: 0, due: "2026-12-21", owner: "Priya Nair" },
]

const REMINDER_OPTIONS = [1, 2, 3, 7]

/* -------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. */
const TOKENS =
  "[--canvas:#f5f5f6] [--raised:#ffffff] dark:[--raised:#202022] [--stage:#eeeef0] [--page:#ffffff] [--wash:#f5f5f6] [--tab:#ffffff] [--rule:rgb(0_0_0/0.08)] [--caution:#a85400] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--window:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] dark:[--canvas:#0c0c0d] dark:[--stage:#19191b] dark:[--page:#151516] dark:[--wash:#202022] dark:[--tab:#232325] dark:[--rule:rgb(255_255_255/0.09)] dark:[--caution:#ffb454] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--window:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const toDate = (iso: string) => new Date(`${iso}T12:00:00Z`)
const addDays = (iso: string, count: number) => new Date(toDate(iso).getTime() + count * DAY).toISOString().slice(0, 10)
const daysBetween = (from: string, to: string) => Math.round((toDate(to).getTime() - toDate(from).getTime()) / DAY)

function shortDate(iso: string) {
  return toDate(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
}

function longDay(iso: string) {
  return toDate(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
}

function since(iso: string | undefined, today: string) {
  if (!iso) return ""
  const ago = daysBetween(iso, today)
  if (ago <= 0) return "since this morning"
  if (ago === 1) return "since yesterday"
  if (ago < 7) return `since ${WEEKDAYS[toDate(iso).getUTCDay()]}`
  return `since ${shortDate(iso)}`
}

function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ""
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

function slugOf(name: string) {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "your-workspace"
  )
}

const first = (name: string) => name.split(" ")[0]

/** Reminder dates after a request goes out. One that lands on a weekend waits for Monday. */
function reminderDates(today: string, every: number, span: number) {
  const dates: string[] = []
  let cursor = today
  while (dates.length < 40) {
    cursor = addDays(cursor, every)
    const weekday = toDate(cursor).getUTCDay()
    const due = weekday === 6 ? addDays(cursor, 2) : weekday === 0 ? addDays(cursor, 1) : cursor
    if (daysBetween(today, due) >= span) break
    if (!dates.includes(due)) dates.push(due)
    cursor = due
  }
  return dates
}

function nextReminder(today: string, every: number) {
  return reminderDates(today, every, 60)[0] ?? addDays(today, every)
}

function cadence(daysCount: number) {
  if (daysCount === 1) return "Daily"
  if (daysCount === 7) return "Weekly"
  return `${daysCount} days`
}

function cadenceWords(daysCount: number) {
  if (daysCount === 1) return "every day"
  if (daysCount === 7) return "every week"
  return `every ${daysCount} days`
}

/* --------------------------------------------------------------- Pieces */

function RectoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" fill="none">
      <path d="M3.6 4.2h5.9v11.6H3.6a1.1 1.1 0 0 1-1.1-1.1V5.3c0-.6.5-1.1 1.1-1.1Z" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 2.5h5.4c.9 0 1.6.7 1.6 1.6v11.8c0 .9-.7 1.6-1.6 1.6h-5.4v-15Z" fill="currentColor" />
    </svg>
  )
}

/** A small page with a folded corner and the document's type on it. */
function DocMark({ kind, className }: { kind: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative block h-[34px] w-7 shrink-0", className)}>
      <svg className="absolute inset-0 size-full" fill="none" viewBox="0 0 28 34">
        <path
          d="M4.25.75h14.5l6.5 6.5v22.5a3.5 3.5 0 0 1-3.5 3.5H4.25a3.5 3.5 0 0 1-3.5-3.5V4.25a3.5 3.5 0 0 1 3.5-3.5Z"
          fill="var(--sheet)"
          stroke="var(--sheet-edge)"
          strokeWidth="0.75"
        />
        <path d="M18.75.75v4a2.5 2.5 0 0 0 2.5 2.5h4" stroke="var(--sheet-edge)" strokeWidth="0.75" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="11" x="5.5" y="10" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="15" x="5.5" y="13.25" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="9" x="5.5" y="16.5" />
      </svg>
      <span className="absolute inset-x-0 bottom-1 text-center text-[10px] leading-none font-medium tracking-[-0.04em] text-[var(--hui-color-foreground-base-secondary)]">
        {kind}
      </span>
    </span>
  )
}

/** The stage glyph from the documents table. In review takes the workspace color. */
function StageIcon({ stage, className }: { stage: PreviewStage | "Signed"; className?: string }) {
  const common = cn("size-3.5 shrink-0", className)
  if (stage === "Draft") {
    return (
      <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
        <circle cx="7" cy="7" r="5.75" stroke="var(--hui-color-foreground-base-secondary)" strokeDasharray="2.2 1.8" strokeWidth="1.5" />
      </svg>
    )
  }
  if (stage === "Signed") {
    return (
      <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
        <circle cx="7" cy="7" r="6.5" fill="var(--hui-color-foreground-base-primary)" />
        <path d="m4.4 7.2 1.8 1.8 3.5-3.7" stroke="var(--hui-color-background-base-primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      </svg>
    )
  }
  return (
    <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
      <circle cx="7" cy="7" r="5.75" stroke="var(--tint)" strokeWidth="1.5" className="motion-safe:transition-[stroke] motion-safe:duration-200" />
      <path d="M7 3.5a3.5 3.5 0 0 1 0 7Z" fill="var(--tint)" className="motion-safe:transition-[fill] motion-safe:duration-200" />
    </svg>
  )
}

type SlotState = "approved" | "waiting" | "queued"

/** One approver in a stack: their tint once approved, a ring in the workspace color while it is their turn. */
function Approver({ name, state, color, size = "3" }: { name: string; state: SlotState; color: AvatarColor; size?: "3" | "5" }) {
  return (
    <Avatar
      color={state === "approved" ? color : "neutral"}
      size={size}
      className={cn(
        "motion-safe:transition-[box-shadow,background-color] motion-safe:duration-200",
        state !== "approved" && "text-[var(--hui-color-foreground-base-secondary)]",
        state === "waiting" &&
          "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_1.5px_var(--row,var(--page)),0_0_0_3px_var(--tint)]"
      )}
    >
      <AvatarFallback>{initialsOf(name)}</AvatarFallback>
    </Avatar>
  )
}

/** Fades a tint over whatever changed, so the eye finds it. */
function Flash({ watch, className }: { watch: string; className?: string }) {
  const [seen, setSeen] = React.useState({ watch, count: 0 })
  if (seen.watch !== watch) setSeen({ watch, count: seen.count + 1 })
  const count = seen.watch !== watch ? seen.count + 1 : seen.count
  if (count === 0) return null
  return (
    <motion.span
      key={count}
      aria-hidden="true"
      initial={{ opacity: 0.9 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 1.1, ease: "easeOut" }}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit] bg-[color-mix(in_oklch,var(--tint)_14%,transparent)]",
        className
      )}
    />
  )
}

/* --------------------------------------------------------- The miniature */


interface MiniProps {
  name: string
  monogram: string
  swatch: WorkspaceColor
  approvers: 1 | 2
  reminderDays: number
  documents: PreviewDocument[]
  colors: Map<string, AvatarColor>
  me: string
  today: string
}

function rowSlots(doc: PreviewDocument, approvers: 1 | 2) {
  const asked = doc.approvers.slice(2 - approvers)
  const approved = doc.stage === "Draft" ? 0 : Math.min(doc.approved, approvers - 1)
  return asked.map((name, index) => ({
    name,
    state: (doc.stage === "Draft" ? "queued" : index < approved ? "approved" : index === approved ? "waiting" : "queued") as SlotState,
  }))
}

function statusLine(doc: PreviewDocument, slots: { name: string; state: SlotState }[], me: string, today: string, reminderDays: number) {
  if (doc.stage === "Draft") return `${doc.owner === me ? "You are" : `${first(doc.owner)} is`} drafting`
  const waiting = slots.find((slot) => slot.state === "waiting")
  if (!waiting) return "With the approvers"
  const who = waiting.name === me ? "you" : first(waiting.name)
  if (doc.since === today) {
    const next = nextReminder(today, reminderDays)
    return `Sent to ${who} today · reminder ${WEEKDAYS[toDate(next).getUTCDay()].slice(0, 3)} ${shortDate(next)}`
  }
  return `Waiting on ${who} ${since(doc.since, today)}`
}

/** Documents at real size, cut by the panel's right and bottom edges. Narrow panels drop the sidebar. */
function MiniWorkspace({ name, monogram, swatch, approvers, reminderDays, documents, colors, me, today }: MiniProps) {
  const groups = (["In review", "Draft"] as const).map((stage) => ({
    stage,
    rows: documents.filter((doc) => doc.stage === stage),
  }))
  const mine = documents.filter((doc) => rowSlots(doc, approvers).some((slot) => slot.state === "waiting" && slot.name === me)).length
  const overdue = documents.filter((doc) => doc.stage !== "Draft" && daysBetween(doc.due, today) > 0).length

  return (
    <div className="flex size-full gap-2 bg-[var(--canvas)] p-2 text-left text-[var(--hui-color-foreground-base-primary)] select-none">
      {/* Sidebar */}
      <div className="hidden w-[200px] shrink-0 flex-col px-2 pt-2.5 pb-6 @[46rem]/mini:flex">
        <div className="relative flex items-center gap-2.5 rounded-[10px] px-1.5 py-1.5">
          <Flash watch={`${name}|${monogram}|${swatch.id}`} />
          <span
            className="relative flex size-7 shrink-0 items-center justify-center rounded-[8px] text-[12px] font-semibold tracking-[0.02em] motion-safe:transition-colors motion-safe:duration-200"
            style={{ background: swatch.fill, color: swatch.ink }}
          >
            {monogram}
          </span>
          <span className="relative min-w-0 flex-1 truncate text-[14px] leading-5 font-medium tracking-[-0.006em]">{name}</span>
          <ChevronsUpDownIcon className="relative size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
        </div>
        <div className="mt-3 flex h-8 items-center gap-2 rounded-[10px] bg-[var(--stage)] px-2.5 text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
          <SearchIcon className="size-3.5" />
          Search
          <span className="ms-auto text-[12px]">⌘K</span>
        </div>
        <div className="mt-5 flex flex-col gap-0.5 text-[13px] leading-5">
          {[
            { label: "Documents", icon: FileTextIcon, count: documents.length, active: true },
            { label: "Waiting on me", icon: InboxIcon, count: mine },
          ].map((item) => (
            <span
              key={item.label}
              className={cn(
                "flex h-8 items-center gap-2.5 rounded-[10px] px-2.5",
                item.active
                  ? "bg-[var(--page)] font-medium shadow-[var(--card)]"
                  : "text-[var(--hui-color-foreground-base-secondary)]"
              )}
            >
              <item.icon className={cn("size-4", item.active ? "text-[var(--tint)]" : "")} />
              {item.label}
              <span className="ms-auto font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{item.count}</span>
            </span>
          ))}
        </div>
        <span className="mt-6 px-2.5 text-[12px] text-[var(--hui-color-foreground-base-secondary)]">Workspace</span>
        <div className="mt-1.5 flex flex-col gap-0.5 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          <span className="flex h-8 items-center gap-2.5 px-2.5">
            <UsersIcon className="size-4" />
            Team
          </span>
          <span className="flex h-8 items-center gap-2.5 px-2.5">
            <SettingsIcon className="size-4" />
            Approval rules
          </span>
        </div>
        <span className="mt-auto flex items-center gap-2.5 px-1.5 text-[13px]">
          <Avatar color={colors.get(me) ?? "iris"} size="3">
            <AvatarFallback>{initialsOf(me)}</AvatarFallback>
          </Avatar>
          {me}
        </span>
      </div>

      {/* Page */}
      <div className="min-w-0 flex-1 rounded-[14px] bg-[var(--page)] ps-7 pe-12 pt-7 shadow-[var(--card)] @[46rem]/mini:ps-9 @[46rem]/mini:pe-14 @[46rem]/mini:pt-8">
        {/* Without the sidebar, the workspace switcher sits above the page title. */}
        <div className="relative mb-6 flex items-center gap-2.5 @[46rem]/mini:hidden">
          <Flash watch={`${name}|${monogram}|${swatch.id}`} className="-inset-x-1.5 -inset-y-1" />
          <span
            className="relative flex size-7 shrink-0 items-center justify-center rounded-[8px] text-[12px] font-semibold tracking-[0.02em] motion-safe:transition-colors motion-safe:duration-200"
            style={{ background: swatch.fill, color: swatch.ink }}
          >
            {monogram}
          </span>
          <span className="relative min-w-0 truncate text-[14px] leading-5 font-medium tracking-[-0.006em]">{name}</span>
          <ChevronsUpDownIcon className="relative size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
        </div>
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="text-[24px] leading-8 font-medium tracking-[-0.022em]">Documents</p>
            <p className="mt-1 truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
              Everything moving through {name}, from first draft to signature.
            </p>
          </div>
          <span
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium motion-safe:transition-colors motion-safe:duration-200"
            style={{ background: swatch.fill, color: swatch.ink }}
          >
            <PlusIcon className="size-3.5" />
            New document
          </span>
        </div>

        <div className="mt-7 flex items-center gap-0.5 text-[13px] leading-5">
          {[
            { label: "All", count: documents.length },
            { label: "Waiting on me", count: mine },
            { label: "Overdue", count: overdue },
          ].map((tab, index) => (
            <span
              key={tab.label}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-[10px] px-2.5",
                index === 0 && "bg-[var(--tab)] shadow-[var(--card)]"
              )}
            >
              {tab.label}
              <span className="tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{tab.count}</span>
            </span>
          ))}
        </div>

        <div className="mt-5 flex text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
          <span className="flex-1 ps-[52px]">Document</span>
          <span className="w-[84px] @[46rem]/mini:w-[150px]">Approvals</span>
          <span className="w-[76px]">Due</span>
        </div>

        {groups.map((group, index) => (
          <div key={group.stage} className={index === 0 ? "mt-2" : "mt-5"}>
            <div className="-mx-3 flex h-9 items-center gap-2 rounded-[10px] bg-[var(--wash)] px-3 text-[13px] font-medium">
              <StageIcon stage={group.stage} />
              {group.stage}
              <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{group.rows.length}</span>
            </div>
            {group.rows.map((doc) => {
              const slots = rowSlots(doc, approvers)
              const done = slots.filter((slot) => slot.state === "approved").length
              const late = doc.stage !== "Draft" && daysBetween(doc.due, today) > 0
              return (
                <div key={doc.name} className="flex items-center py-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <DocMark kind={doc.kind} />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] leading-5 font-medium tracking-[-0.006em]">{doc.name}</p>
                      <p className="truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                        {statusLine(doc, slots, me, today, reminderDays)}
                      </p>
                    </div>
                  </div>
                  <div className="flex w-[84px] items-center gap-2.5 @[46rem]/mini:w-[150px]">
                    <span className="flex items-center gap-[5px]">
                      <AnimatePresence initial={false} mode="popLayout">
                        {slots.map((slot) => (
                          <motion.span
                            key={slot.name}
                            layout
                            initial={{ opacity: 0, scale: 0.4 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.4 }}
                            transition={{ type: "spring", stiffness: 520, damping: 32 }}
                          >
                            <Approver name={slot.name} state={slot.state} color={colors.get(slot.name) ?? "neutral"} />
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </span>
                    <span className="hidden text-[13px] tabular-nums text-[var(--hui-color-foreground-base-secondary)] @[46rem]/mini:inline">
                      {done} of {slots.length}
                    </span>
                  </div>
                  <span className={cn("w-[76px] text-[13px] tabular-nums", late && "font-medium text-[var(--caution)]")}>
                    {shortDate(doc.due)}
                  </span>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/** The rule, drawn as the route a new request takes and the days its reminders land on. */
function RuleCard({
  name,
  approvers,
  reminderDays,
  route,
  colors,
  me,
  today,
  compact,
}: {
  name: string
  approvers: 1 | 2
  reminderDays: number
  route: [string, string]
  colors: Map<string, AvatarColor>
  me: string
  today: string
  compact?: boolean
}) {
  const asked = route.slice(2 - approvers)
  const span = compact ? 10 : 14
  const daysShown = Array.from({ length: span }, (_, index) => addDays(today, index))
  const next = nextReminder(today, reminderDays)
  const bells = new Set(reminderDates(today, reminderDays, span))
  const stops = [
    { key: "sent", label: "You send", person: me },
    ...asked.map((person, index) => ({
      key: person,
      label: approvers === 2 ? (index === 0 ? `${first(person)} first` : `then ${first(person)}`) : `${first(person)} approves`,
      person,
    })),
    { key: "sign", label: "Ready to sign", person: "" },
  ]

  return (
    <div className="relative">
      <p className="relative text-[13px] leading-5 font-medium">New requests in {name}</p>

      {/* The route */}
      <div className="relative mt-4 flex items-start">
        <AnimatePresence initial={false} mode="popLayout">
          {stops.map((stop, index) => (
            <motion.div
              key={stop.key}
              layout
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 480, damping: 34 }}
              className={cn("flex min-w-0 flex-1 flex-col items-center gap-1.5", index === stops.length - 1 && "flex-none")}
            >
              <div className="flex w-full items-center">
                {stop.key === "sign" ? (
                  <span className="flex size-6 items-center justify-center">
                    <StageIcon stage="Signed" className="size-4" />
                  </span>
                ) : (
                  <Approver
                    name={stop.person}
                    state={stop.key === "sent" ? "approved" : index === 1 ? "waiting" : "queued"}
                    color={colors.get(stop.person) ?? "neutral"}
                  />
                )}
                {index < stops.length - 1 && (
                  <span aria-hidden="true" className="mx-1.5 h-px flex-1 bg-[var(--rule)]" />
                )}
              </div>
              <span
                className={cn(
                  "w-full truncate text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]",
                  index === stops.length - 1 ? "text-center" : "text-start"
                )}
              >
                {stop.label}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* The reminder days */}
      <div className="relative mt-4">
        <div className="flex items-end gap-[3px]">
          {daysShown.map((iso, index) => {
            const bell = bells.has(iso)
            const weekend = [0, 6].includes(toDate(iso).getUTCDay())
            return (
              <span key={iso} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="flex h-3.5 items-end">
                  <AnimatePresence initial={false}>
                    {bell && (
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.2 }}
                      >
                        <BellIcon className="size-3 text-[var(--tint)]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span
                  className={cn(
                    "h-1.5 w-full rounded-full motion-safe:transition-colors motion-safe:duration-200",
                    index === 0
                      ? "bg-[var(--hui-color-foreground-base-primary)]"
                      : bell
                        ? "bg-[var(--tint)]"
                        : weekend
                          ? "bg-[var(--stage)]"
                          : "bg-[var(--sheet-line)]"
                  )}
                />
              </span>
            )
          })}
        </div>
        <div className="mt-1.5 flex justify-between text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
          <span>Sent today</span>
          <span>
            Next reminder{" "}
            <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
              {WEEKDAYS[toDate(next).getUTCDay()].slice(0, 3)} {shortDate(next)}
            </span>
          </span>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Block */

export function OnboardingWorkspaceSetup({
  defaultValues,
  colors = DEFAULT_COLORS,
  reminderOptions = REMINDER_OPTIONS,
  documents = DOCUMENTS,
  people = PEOPLE,
  me = "Ines Duarte",
  today = "2026-12-07",
  onSubmit,
  onBack,
  inviteHref,
  className,
}: OnboardingWorkspaceSetupProps) {
  const titleId = React.useId()
  const uid = React.useId()
  const id = (part: string) => `${uid}-${part}`

  const [name, setName] = React.useState(defaultValues?.name ?? "Harrow Legal")
  const [monogramDraft, setMonogramDraft] = React.useState(defaultValues?.monogram ?? "")
  const [monogramEdited, setMonogramEdited] = React.useState(Boolean(defaultValues?.monogram))
  const [color, setColor] = React.useState(defaultValues?.color ?? "iris")
  const [approvers, setApprovers] = React.useState<1 | 2>(defaultValues?.approvers ?? 2)
  const [reminderDays, setReminderDays] = React.useState(defaultValues?.reminderDays ?? 3)
  const [nameError, setNameError] = React.useState<string | null>(null)
  const [submitError, setSubmitError] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [done, setDone] = React.useState(false)
  const nameRef = React.useRef<HTMLInputElement>(null)
  const doneRef = React.useRef<HTMLHeadingElement>(null)

  const colorMap = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const monogram = (monogramEdited ? monogramDraft : initialsOf(name)) || "?"
  const swatch = colors.find((item) => item.id === color) ?? colors[0]
  const displayName = name.trim() || "Your workspace"
  const slug = slugOf(name)
  const firstReminder = nextReminder(today, reminderDays)
  // The rule card follows the first document that is sent today, or the first in review.
  const routeDoc = documents.find((doc) => doc.since === today) ?? documents.find((doc) => doc.stage === "In review") ?? documents[0]
  const route = routeDoc?.approvers ?? (["Tomás Aller", "Lena Fischer"] as [string, string])

  React.useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (saving) return
    setSubmitError(false)
    if (!name.trim()) {
      setNameError("Give the workspace a name. Your team sees it on every page.")
      nameRef.current?.focus()
      return
    }
    setSaving(true)
    const values = { name: name.trim(), monogram, color, approvers, reminderDays }
    try {
      await (onSubmit ? onSubmit(values) : new Promise((resolve) => setTimeout(resolve, 700)))
      setDone(true)
    } catch {
      setSubmitError(true)
    } finally {
      setSaving(false)
    }
  }

  const asked = route.slice(2 - approvers)
  const ruleSummary =
    approvers === 1
      ? `${first(asked[0])} approves, then it is ready to sign.`
      : `${first(asked[0])} approves first, then ${first(asked[1])}.`

  const ruleCardProps = { name: displayName, approvers, reminderDays, route, colors: colorMap, me, today }

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby={titleId}
        className={cn(
          TOKENS,
          "grid h-svh min-h-[40rem] w-full grid-cols-[minmax(0,1fr)] overflow-hidden bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] [--hui-density-control-height:40px] lg:grid-cols-[minmax(25rem,31rem)_minmax(0,1fr)] max-sm:min-h-0",
          className
        )}
        style={{ "--tint": swatch.fill } as React.CSSProperties}
      >
        {/* The form */}
        <div className="flex min-h-0 flex-col px-5 pt-5 pb-5 sm:px-12 sm:pt-7 sm:pb-8">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2">
              <RectoMark className="size-5" />
              <span className="text-[15px] leading-none font-semibold tracking-[-0.03em]">Recto</span>
            </span>
            <span className="flex items-center gap-2.5 text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
              <span aria-hidden="true" className="flex gap-1">
                {[0, 1, 2].map((step) => (
                  <span
                    key={step}
                    className={cn(
                      "h-1 w-4 rounded-full",
                      step < (done ? 2 : 1)
                        ? "bg-[var(--hui-color-foreground-base-primary)]"
                        : step === (done ? 2 : 1)
                          ? "bg-[var(--hui-color-foreground-base-secondary)]"
                          : "bg-[var(--sheet-line)]"
                    )}
                  />
                ))}
              </span>
              Step {done ? 3 : 2} of 3
            </span>
          </div>

          {done ? (
            <div className="flex flex-1 flex-col justify-center py-10" aria-live="polite">
              <span
                className="flex size-11 items-center justify-center rounded-[12px] text-[15px] font-semibold tracking-[0.02em]"
                style={{ background: swatch.fill, color: swatch.ink }}
                aria-hidden="true"
              >
                {monogram}
              </span>
              <h2
                ref={doneRef}
                tabIndex={-1}
                id={titleId}
                data-slot="page-title"
                className="mt-6 text-[28px] leading-9 font-medium tracking-[-0.022em] outline-none"
              >
                {displayName} is ready
              </h2>
              <p className="mt-2 max-w-[26rem] text-[14px] leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
                New requests need {approvers === 1 ? "one approval" : "two approvals, in order"} and remind people{" "}
                {cadenceWords(reminderDays)}. You can change the rule for any single request.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {inviteHref && <Button render={<a href={inviteHref} />}>Invite your team</Button>}
                <Button variant="ghost" onClick={() => setDone(false)}>
                  Change settings
                </Button>
              </div>
            </div>
          ) : (
            <form noValidate aria-busy={saving || undefined} onSubmit={submit} className="flex min-h-0 flex-1 flex-col pt-6 sm:pt-10 lg:justify-center lg:pt-0">
              <h2
                id={titleId}
                data-slot="page-title"
                className="text-[24px] leading-8 font-medium tracking-[-0.022em] sm:text-[28px] sm:leading-9"
              >
                Set up your workspace
              </h2>
              <p className="mt-1.5 text-[14px] leading-[22px] text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                How it looks to your team, and how a request gets approved.
              </p>

              <div inert={saving || undefined} className="mt-6 flex flex-col gap-5 sm:mt-8 sm:gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor={id("name")}>Workspace name</Label>
                  <Input
                    ref={nameRef}
                    id={id("name")}
                    value={name}
                    maxLength={40}
                    autoComplete="organization"
                    onChange={(event) => {
                      setName(event.target.value)
                      setNameError(null)
                    }}
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? id("name-error") : id("name-hint")}
                  />
                  {nameError ? (
                    <p id={id("name-error")} className="flex gap-1.5 text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]">
                      <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                      {nameError}
                    </p>
                  ) : (
                    <p id={id("name-hint")} className={cn(SECONDARY, "truncate max-sm:hidden")}>
                      recto.app/<span className="text-[var(--hui-color-foreground-base-primary)]">{slug}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-start gap-x-6 gap-y-5">
                  <div className="flex flex-col gap-2">
                    <span id={id("color-label")} className="text-[14px] leading-4 font-medium">
                      Color
                    </span>
                    <ToggleGroup
                      aria-labelledby={id("color-label")}
                      value={[color]}
                      onValueChange={(value) => {
                        if (value[0]) setColor(value[0] as string)
                      }}
                      className="gap-0.5"
                    >
                      {colors.map((item) => (
                        <Toggle key={item.id} value={item.id} aria-label={item.label} className="px-0">
                          <span
                            aria-hidden="true"
                            className="flex size-5 items-center justify-center rounded-full"
                            style={{ background: item.fill, color: item.ink }}
                          >
                            {item.id === color ? <CheckIcon className="size-3" /> : null}
                          </span>
                        </Toggle>
                      ))}
                    </ToggleGroup>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor={id("monogram")}>Monogram</Label>
                    <Input
                      id={id("monogram")}
                      className="w-[4.5rem] [&_input]:text-center [&_input]:font-medium [&_input]:tracking-[0.04em]"
                      value={monogramEdited ? monogramDraft : initialsOf(name)}
                      maxLength={2}
                      spellCheck={false}
                      autoComplete="off"
                      onChange={(event) => {
                        setMonogramEdited(true)
                        setMonogramDraft(event.target.value.replace(/\s/g, "").toUpperCase())
                      }}
                      aria-describedby={id("monogram-hint")}
                    />
                    <span id={id("monogram-hint")} className="sr-only">
                      Two letters at most. It follows the name&apos;s initials until you type your own.
                    </span>
                  </div>
                </div>

                <fieldset className="flex flex-col">
                  <legend className="mb-2 text-[14px] leading-4 font-medium">Approvals on a new request</legend>
                  <RadioGroup
                    value={String(approvers)}
                    onValueChange={(value) => setApprovers(value === "1" ? 1 : 2)}
                    className="grid grid-cols-2 gap-2"
                  >
                    {([1, 2] as const).map((count) => (
                      <label
                        key={count}
                        className={cn(
                          "flex cursor-pointer items-start gap-2.5 rounded-[12px] px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--rule)] motion-safe:transition-[background-color,box-shadow] has-[[data-slot=radio]:focus-visible]:[outline:var(--hui-focus-ring)]",
                          approvers === count
                            ? "bg-[var(--wash)] shadow-[inset_0_0_0_1px_var(--hui-color-foreground-base-primary)]"
                            : "hover:bg-[var(--wash)]"
                        )}
                      >
                        <Radio value={String(count)} className="mt-0.5" />
                        <span className="flex min-w-0 flex-col">
                          <span className="text-[14px] leading-5 font-medium">{count === 1 ? "One approver" : "Two, in order"}</span>
                          <span className="text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                            {count === 1 ? "For routine renewals" : "For contracts"}
                          </span>
                        </span>
                      </label>
                    ))}
                  </RadioGroup>
                </fieldset>

                <div className="flex flex-col gap-2">
                  <span id={id("remind-label")} className="text-[14px] leading-4 font-medium">
                    Remind approvers
                  </span>
                  <ToggleGroup
                    aria-labelledby={id("remind-label")}
                    aria-describedby={id("remind-hint")}
                    value={[String(reminderDays)]}
                    onValueChange={(value) => {
                      if (value[0]) setReminderDays(Number(value[0]))
                    }}
                    className="w-full"
                  >
                    {reminderOptions.map((option) => (
                      <Toggle key={option} value={String(option)} className="flex-1 tabular-nums">
                        {cadence(option)}
                      </Toggle>
                    ))}
                  </ToggleGroup>
                  <p id={id("remind-hint")} className={SECONDARY}>
                    Weekends skipped. The first goes out {longDay(firstReminder)}.
                  </p>
                </div>
              </div>

              {/* On phones the drawing shrinks to the two things that change: the workspace and the rule. */}
              <div aria-hidden="true" className="mt-6 rounded-[14px] bg-[var(--wash)] p-3.5 lg:hidden">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex size-7 shrink-0 items-center justify-center rounded-[8px] text-[12px] font-semibold tracking-[0.02em] motion-safe:transition-colors"
                    style={{ background: swatch.fill, color: swatch.ink }}
                  >
                    {monogram}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] leading-5 font-medium">{displayName}</span>
                    <span className="block truncate text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                      recto.app/{slug}
                    </span>
                  </span>
                  <span className="flex items-center gap-[5px]">
                    {asked.map((person, index) => (
                      <Approver key={person} name={person} state={index === 0 ? "waiting" : "queued"} color={colorMap.get(person) ?? "neutral"} />
                    ))}
                  </span>
                </div>
                <p className="mt-2.5 flex items-start gap-1.5 border-t border-[var(--rule)] pt-2.5 text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                  <BellIcon className="mt-0.5 size-3 shrink-0 text-[var(--tint)]" />
                  <span className="min-w-0 text-pretty [overflow-wrap:anywhere]">
                    {ruleSummary.replace(/\.$/, "")} · reminders {cadenceWords(reminderDays)}
                  </span>
                </p>
              </div>

              {submitError && (
                <p role="alert" className="mt-4 text-sm text-[var(--hui-color-foreground-danger-primary)]">
                  Couldn’t create the workspace. Your settings are still here. Try again.
                </p>
              )}
              <div className="mt-auto flex items-center gap-2 pt-6 lg:mt-10 lg:pt-0">
                {onBack ? (
                  <Button type="button" disabled={saving} variant="ghost" onClick={onBack}>
                    <ArrowLeftIcon aria-hidden="true" />
                    Back
                  </Button>
                ) : null}
                <Button type="submit" disabled={saving} className="max-sm:flex-1 sm:ms-auto">
                  {saving ? <Spinner decorative /> : null}
                  {saving ? "Creating workspace…" : "Create workspace"}
                </Button>
              </div>
            </form>
          )}
          <p className="sr-only" aria-live="polite">
            {displayName}, monogram {monogram}, {swatch.label}. {ruleSummary} Reminders {cadenceWords(reminderDays)}, first on{" "}
            {longDay(firstReminder)}.
          </p>
        </div>

        {/* The workspace, drawn live, with the rule floating over its corner */}
        <div className="relative m-2 hidden min-h-0 overflow-hidden rounded-[18px] bg-[var(--stage)] lg:block" aria-hidden="true">
          <div className="@container/mini absolute top-10 -right-6 -bottom-6 left-10 overflow-hidden rounded-tl-[16px] shadow-[var(--window)]">
            <MiniWorkspace
              name={displayName}
              monogram={monogram}
              swatch={swatch}
              approvers={approvers}
              reminderDays={reminderDays}
              documents={documents}
              colors={colorMap}
              me={me}
              today={today}
            />
          </div>
          <div className="absolute right-6 bottom-6 w-[21rem] rounded-[16px] bg-[var(--raised)] [--row:var(--raised)] p-5 shadow-[var(--float)] xl:right-10 xl:bottom-10">
            <Flash watch={`${approvers}|${reminderDays}`} />
            <RuleCard {...ruleCardProps} />
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}

export type { OnboardingWorkspaceSetupProps, PreviewDocument, SetupPerson, WorkspaceColor, WorkspaceSetupValues }
