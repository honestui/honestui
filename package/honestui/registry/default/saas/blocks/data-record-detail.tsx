"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import {
  ArrowDown as ArrowDownIcon,
  ArrowUp as ArrowUpIcon,
  Bell as BellIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  ChevronLeft as ChevronLeftIcon,
  FileSearch,
  Pencil as PencilIcon,
  Plus as PlusIcon,
  Send as SendIcon,
  Upload as UploadIcon,
  X as XIcon,
} from "honestui/icons"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog"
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
import { Calendar } from "@/registry/default/ui/calendar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/default/ui/dropdown-menu"
import { Input } from "@/registry/default/ui/input"
import { Popover, PopoverPopup, PopoverTrigger } from "@/registry/default/ui/popover"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"
import { Textarea } from "@/registry/default/ui/textarea"

/* --------------------------------------------------------------- Types */

type RecordStage = "Draft" | "In review" | "Changes requested" | "Approved" | "Signed"

type ApprovalState = "approved" | "waiting" | "changes" | "queued"

interface Approval {
  /** Full name, matched against `people` for the avatar color. */
  name: string
  /** approved, waiting (it is their turn), changes (they sent it back), queued (not their turn yet). */
  state: ApprovalState
  /** ISO date they were asked. */
  asked?: string
  /** ISO date they answered, or were asked if they have not answered yet. */
  since?: string
  /** Rounds of changes they asked for before approving. */
  rounds?: number
}

interface RecordDocument {
  title: string
  /** A short type code drawn on the page mark, such as MSA or NDA. */
  kind: string
  /** What the type code stands for, shown under the title. */
  kindName?: string
  stage: RecordStage
  owner: string
  /** Approvers in signing order. */
  approvals: Approval[]
  /** ISO date. */
  due: string
  tags: string[]
  pages: number
  version: number
  /** ISO date it was drafted. */
  created: string
  /** ISO date it was first sent for review. */
  sent?: string
}

/** A passage of the document a comment points at. */
interface ClauseQuote {
  /** Clause number, such as 9.2. */
  clause: string
  heading: string
  text: string
  /** Words this version changed inside `text`, shown struck and replaced. */
  change?: { from: string; to: string }
}

type EventType =
  | "created"
  | "version"
  | "sent"
  | "changes"
  | "approved"
  | "comment"
  | "asked"
  | "reminded"
  | "edited"

interface RecordEvent {
  id: string
  type: EventType
  who: string
  /** ISO date and time. */
  at: string
  /** What happened, for system lines (after the name), or a comment's text. */
  text?: string
  quote?: ClauseQuote
  /** Set while an optimistic change is still being saved. */
  pending?: boolean
}

type AvatarColor =
  | "neutral"
  | "indigo"
  | "orange"
  | "mint"
  | "sky"
  | "cyan"
  | "iris"
  | "purple"
  | "pink"
  | "gold"
  | "grass"

interface Person {
  name: string
  /** Shown beside the name in the thread, such as Finance. */
  team?: string
  color: AvatarColor
}

interface DataRecordDetailProps {
  document?: RecordDocument
  events?: RecordEvent[]
  /** People who can own or approve, with the tint of their initials. */
  people?: Person[]
  /** The signed-in person, who comments and edits. */
  me?: string
  /** The date and time the page treats as now. */
  now?: string
  /**
   * Saves a property change. The page updates at once and shows "Saving"; return a promise that
   * rejects to put the old value back and say it failed.
   */
  onDocumentChange?: (document: RecordDocument) => void | Promise<void>
  /** Called when a comment is posted. */
  onComment?: (text: string) => void | Promise<void>
  /** Called when the waiting approver is reminded. */
  onRemind?: (person: string) => void
  /** Called by the Documents link above the title. */
  onBack?: () => void
  documentsHref?: string
  navigation?: PageNavigation
  className?: string
}

/* ---------------------------------------------------------------- Data */

const PEOPLE: Person[] = [
  { name: "Ines Duarte", team: "Legal", color: "iris" },
  { name: "Tomás Aller", team: "Finance", color: "gold" },
  { name: "Priya Nair", team: "Support", color: "pink" },
  { name: "Jonas Weck", team: "Operations", color: "cyan" },
  { name: "Mara Osei", team: "Brand", color: "purple" },
  { name: "Lena Fischer", team: "Legal", color: "grass" },
  { name: "Sam Okafor", team: "Sales", color: "sky" },
]

const DOCUMENT: RecordDocument = {
  title: "Harrow MSA v4",
  kind: "MSA",
  kindName: "Master services agreement",
  stage: "In review",
  owner: "Ines Duarte",
  approvals: [
    { name: "Lena Fischer", state: "approved", asked: "2026-11-30", since: "2026-12-01", rounds: 1 },
    { name: "Tomás Aller", state: "waiting", asked: "2026-12-03", since: "2026-12-03" },
    { name: "Sam Okafor", state: "queued" },
  ],
  due: "2026-12-11",
  tags: ["Contract", "Renewal", "Finance sign-off"],
  pages: 18,
  version: 4,
  created: "2026-11-12",
  sent: "2026-11-30",
}

const EVENTS: RecordEvent[] = [
  {
    id: "e1",
    type: "created",
    who: "Ines Duarte",
    at: "2026-11-12T10:04",
    text: "drafted it from the MSA template",
  },
  {
    id: "e2",
    type: "version",
    who: "Ines Duarte",
    at: "2026-11-27T15:22",
    text: "uploaded version 3 · payment terms moved to net 30",
  },
  {
    id: "e3",
    type: "sent",
    who: "Ines Duarte",
    at: "2026-11-30T09:40",
    text: "sent it for review to Lena, Tomás and Sam",
  },
  {
    id: "e4",
    type: "changes",
    who: "Lena Fischer",
    at: "2026-11-30T14:18",
    text: "Harrow agreed twelve months on the call. Can we fix this before Tomás reads it?",
    quote: {
      clause: "9.2",
      heading: "Limitation of liability",
      text: "Each party’s total liability is capped at the fees paid in the six months before the claim.",
    },
  },
  {
    id: "e5",
    type: "version",
    who: "Ines Duarte",
    at: "2026-12-01T11:05",
    text: "uploaded version 4",
    quote: {
      clause: "9.2",
      heading: "Limitation of liability",
      text: "Each party’s total liability is capped at the fees paid in the twelve months before the claim.",
      change: { from: "six months", to: "twelve months" },
    },
  },
  {
    id: "e6",
    type: "approved",
    who: "Lena Fischer",
    at: "2026-12-01T16:40",
    text: "Reads right now. Approving for Legal.",
  },
  { id: "e7", type: "asked", who: "Tomás Aller", at: "2026-12-03T09:12", text: "was asked to approve" },
  {
    id: "e8",
    type: "comment",
    who: "Tomás Aller",
    at: "2026-12-04T08:55",
    text: "Reading this today. I want to check the payment terms against the Q4 pricing policy first.",
    quote: {
      clause: "4.1",
      heading: "Payment terms",
      text: "Invoices are payable within thirty (30) days of receipt, in euros, to the account Harrow names.",
    },
  },
]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. */
const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--face:#ffffff] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--quote:#f5f5f6] [--chip:#f3f3f4] [--tab:#ffffff] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--future:rgb(0_0_0/0.22)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4%,var(--wash))] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_12%,transparent)] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--face:#1d1d1f] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1b1b1d] dark:[--quote:#1f1f21] dark:[--chip:#222224] dark:[--tab:#1e1e20] dark:[--sheet:#262628] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--future:rgb(255_255_255/0.24)] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_6%,var(--wash))] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_26%,transparent)]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const dateOf = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`)
const days = (from: string, to: string) => Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / DAY)
const shortDate = (iso: string) =>
  dateOf(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
const dayDate = (iso: string) =>
  dateOf(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
const longDay = (iso: string) =>
  dateOf(iso).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
const localDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number)
  return new Date(y, m - 1, d)
}

function since(iso: string | undefined, today: string) {
  if (!iso) return ""
  const ago = days(iso, today)
  if (ago <= 0) return "since this morning"
  if (ago === 1) return "since yesterday"
  if (ago < 7) return `since ${WEEKDAYS[dateOf(iso).getUTCDay()]}`
  return `since ${shortDate(iso)}`
}

function span(count: number) {
  if (count <= 0) return "Same day"
  return `${count} day${count === 1 ? "" : "s"}`
}

const first = (name: string) => name.split(" ")[0]
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)

/** Who holds the document now: the first approver yet to approve. */
function sequence(approvals: Approval[], today: string, stage: RecordStage): Approval[] {
  let held = false
  return approvals.map((approval) => {
    if (approval.state === "approved") return approval
    if (held) return { name: approval.name, state: "queued" }
    held = true
    if (stage === "Draft") return { name: approval.name, state: "queued" }
    if (approval.state === "waiting" || approval.state === "changes") return approval
    return { ...approval, state: "waiting", asked: today, since: today }
  })
}

const WORDS: Record<string, string> = {
  owner: "the owner",
  approvals: "the approvers",
  due: "the due date",
  tags: "the tags",
  title: "the title",
}

/* -------------------------------------------------------------- Pieces */

/** The stage as a small status glyph, filled further along the pipeline. */
function StageIcon({ stage, className }: { stage: RecordStage; className?: string }) {
  const common = cn("size-3.5 shrink-0", className)
  switch (stage) {
    case "Draft":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle
            cx="7"
            cy="7"
            r="5.75"
            stroke="var(--hui-color-foreground-base-secondary)"
            strokeDasharray="2.2 1.8"
            strokeWidth="1.5"
          />
        </svg>
      )
    case "In review":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle
            cx="7"
            cy="7"
            r="5.75"
            stroke="var(--hui-color-background-accent-emphasis)"
            strokeWidth="1.5"
          />
          <path d="M7 3.5a3.5 3.5 0 0 1 0 7Z" fill="var(--hui-color-background-accent-emphasis)" />
        </svg>
      )
    case "Changes requested":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle cx="7" cy="7" r="5.75" stroke="var(--caution)" strokeWidth="1.5" />
          <path d="M7 3.5a3.5 3.5 0 1 1-3.5 3.5H7Z" fill="var(--caution)" />
        </svg>
      )
    case "Approved":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle cx="7" cy="7" r="6.5" fill="var(--hui-color-background-success-emphasis)" />
          <path
            d="m4.4 7.2 1.8 1.8 3.5-3.7"
            stroke="var(--hui-color-foreground-success-emphasis)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      )
    case "Signed":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle cx="7" cy="7" r="6.5" fill="var(--hui-color-foreground-base-primary)" />
          <path
            d="m4.4 7.2 1.8 1.8 3.5-3.7"
            stroke="var(--hui-color-background-base-primary)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      )
  }
}

function Face({
  name,
  colors,
  size = "4",
  state = "approved",
  className,
}: {
  name: string
  colors: Map<string, AvatarColor>
  size?: "2" | "3" | "4"
  state?: ApprovalState
  className?: string
}) {
  return (
    <Avatar
      aria-hidden="true"
      color={state === "approved" ? (colors.get(name) ?? "neutral") : "neutral"}
      size={size}
      className={cn(
        "[--fallback-font-size:10px] motion-safe:transition-[box-shadow,background-color] motion-safe:duration-200",
        state === "queued" && "text-[var(--hui-color-foreground-base-secondary)]",
        state === "changes" &&
          "shadow-[0_0_0_2px_var(--ring-gap,var(--hui-color-background-base-primary)),0_0_0_3.5px_var(--caution)]",
        className
      )}
    >
      <AvatarFallback>{initials(name)}</AvatarFallback>
      <BlockPortrait name={name} />
    </Avatar>
  )
}

/* The journey: where the document has been, where it is, who is next. */

type StationState = "done" | "current" | "next" | "later"

interface Station {
  key: string
  title: string
  meta: string
  extra?: string
  state: StationState
  caution?: boolean
  stage?: RecordStage
  approval?: Approval
  /** How long the step into this station took, drawn on the line before it. */
  took?: string
}

function stationsFor(doc: RecordDocument, today: string, me: string): Station[] {
  const who = (name: string) => (name === me ? "You" : first(name))
  const list: Station[] = [
    {
      key: "drafted",
      title: "Drafted",
      meta: `${who(doc.owner)} · ${dayDate(doc.created)}`,
      state: "done",
      stage: "Draft",
    },
  ]
  const sent = doc.stage !== "Draft" && doc.sent
  list.push({
    key: "sent",
    title: "Sent for review",
    meta: sent ? dayDate(doc.sent!) : "Not sent yet",
    state: sent ? "done" : "current",
    stage: "In review",
    took: sent ? span(days(doc.created, doc.sent!)) : undefined,
  })
  let seenCurrent = !sent
  for (const approval of doc.approvals) {
    if (approval.state === "approved") {
      list.push({
        key: approval.name,
        title: approval.name,
        meta: `Approved ${dayDate(approval.since ?? today)}`,
        state: "done",
        approval,
        took: approval.asked && approval.since ? span(days(approval.asked, approval.since)) : undefined,
      })
    } else if (!seenCurrent && (approval.state === "waiting" || approval.state === "changes")) {
      seenCurrent = true
      const waited = days(approval.asked ?? approval.since ?? today, today)
      list.push({
        key: approval.name,
        title: approval.name,
        meta:
          approval.state === "changes"
            ? `Asked for changes ${since(approval.since, today).replace("since ", "on ")}`
            : `Approving now`,
        extra:
          approval.state === "waiting"
            ? `Asked ${dayDate(approval.asked ?? approval.since ?? today)}`
            : undefined,
        state: "current",
        caution: approval.state === "changes",
        approval,
        took: waited <= 0 ? "Today" : `${span(waited)} so far`,
      })
    } else {
      const isNext = !list.some((station) => station.state === "next") && seenCurrent
      list.push({
        key: approval.name,
        title: approval.name,
        meta: isNext ? "Approves next" : "Then approves",
        state: isNext ? "next" : "later",
        approval,
      })
    }
  }
  const left = days(today, doc.due)
  const everyone = doc.approvals.length > 0 && doc.approvals.every((approval) => approval.state === "approved")
  list.push({
    key: "signed",
    title: doc.stage === "Signed" ? "Signed" : "Signature",
    meta: `Due ${dayDate(doc.due)}`,
    extra:
      doc.stage === "Signed"
        ? undefined
        : left < 0
          ? `${span(-left)} late`
          : left === 0
            ? "Today"
            : `In ${span(left).toLowerCase()}`,
    caution: doc.stage !== "Signed" && left < 0,
    state: doc.stage === "Signed" ? "done" : everyone && sent ? "current" : seenCurrent ? "later" : "next",
    stage: "Signed",
  })
  return list
}

function Journey({
  doc,
  today,
  me,
  colors,
}: {
  doc: RecordDocument
  today: string
  me: string
  colors: Map<string, AvatarColor>
}) {
  const stations = stationsFor(doc, today, me)
  const reduced = useReducedMotion()
  const segment = (index: number) => {
    // The line into station `index` takes that station's state.
    const state = stations[index].state
    return state === "done" ? "done" : state === "current" ? "current" : "future"
  }

  const node = (station: Station) => {
    if (station.approval) {
      return (
        <span className="relative">
          <Face name={station.approval.name} colors={colors} size="4" state={station.approval.state} />
          {station.state === "done" && (
            <span className="absolute -end-1 -bottom-1 rounded-full bg-[var(--hui-color-background-base-primary)] p-[1.5px]">
              <StageIcon stage="Approved" className="size-3" />
            </span>
          )}
        </span>
      )
    }
    const icon =
      station.key === "drafted" ? (
        <PencilIcon aria-hidden="true" />
      ) : station.key === "sent" ? (
        <SendIcon aria-hidden="true" />
      ) : (
        <svg aria-hidden="true" fill="none" viewBox="0 0 14 14">
          <path
            d="M1.5 9.2c1.2-2.5 2.4-3.2 2.8-2.3.4 1.2-1.6 3.5-.8 3.7.8.2 2-2.4 2.9-2.1.8.3.1 1.7.9 1.8.9.1 1.9-1.4 2.8-1.2"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.3"
          />
          <path d="M1.5 12h11" stroke="currentColor" strokeLinecap="round" strokeOpacity=".4" strokeWidth="1" />
        </svg>
      )
    return (
      <span
        className={cn(
          "flex size-7 items-center justify-center rounded-full [&_svg]:size-3.5",
          station.state === "done" &&
            "bg-[var(--chip)] text-[var(--hui-color-foreground-base-primary)] shadow-[inset_0_0_0_0.5px_var(--rule)]",
          station.state === "current" &&
            "bg-[var(--face)] text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_2px_var(--ring-gap,var(--hui-color-background-base-primary)),0_0_0_3.5px_var(--hui-color-background-accent-emphasis)]",
          (station.state === "next" || station.state === "later") &&
            "border-[1.5px] border-dashed border-[var(--future)] text-[var(--hui-color-foreground-base-secondary)]"
        )}
      >
        {icon}
      </span>
    )
  }

  return (
    <div className="@container">
      {/* Allow at least 10rem per station for the avatar and elapsed time. */}
      <ol
        className={cn(
          "relative isolate hidden",
          stations.length <= 6 && "@min-[60rem]:grid",
          stations.length === 7 && "@min-[70rem]:grid"
        )}
        style={{ gridTemplateColumns: `repeat(${stations.length}, minmax(0, 1fr))` }}
      >
        {stations.map((station, index) => {
          const nextSeg = index < stations.length - 1 ? segment(index + 1) : null
          return (
            <motion.li
              key={station.key}
              layout={reduced ? false : "position"}
              transition={{ layout: { duration: 0.28, ease: [0.25, 0.7, 0.2, 1] } }}
              className={cn(
                "relative min-w-0 pe-6",
                station.state === "current" && "[--ring-gap:var(--soft-blue)]"
              )}
            >
              {station.state === "current" && (
                <span
                  aria-hidden="true"
                  className="absolute -inset-y-3 -start-3 end-3 -z-10 rounded-[14px] bg-[var(--soft-blue)]"
                />
              )}
              <div className="relative flex h-7 items-center">
                {nextSeg && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute start-9 -end-4 top-1/2 -translate-y-1/2",
                      nextSeg === "done" && "h-[1.5px] bg-[var(--line)]",
                      nextSeg === "current" && "h-[1.5px] bg-[var(--hui-color-background-accent-emphasis)]",
                      nextSeg === "future" && "h-0 border-t-[1.5px] border-dashed border-[var(--future)]"
                    )}
                  />
                )}
                {nextSeg && stations[index + 1].took && (
                  <span
                    className={cn(
                      "absolute start-[calc(50%+26px)] top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--hui-color-background-base-primary)] px-2 text-[13px] leading-[18px] whitespace-nowrap tabular-nums",
                      nextSeg === "current"
                        ? "font-medium text-[var(--hui-color-foreground-accent-primary)]"
                        : "text-[var(--hui-color-foreground-base-secondary)]"
                    )}
                  >
                    {stations[index + 1].took}
                  </span>
                )}
                <span className="relative">{node(station)}</span>
              </div>
              <div className="relative mt-3 flex flex-col">
                <span
                  className={cn(
                    "truncate text-[13px] leading-5 font-medium",
                    station.state === "later" && "text-[var(--hui-color-foreground-base-secondary)]"
                  )}
                >
                  {station.title}
                </span>
                <span
                  className={cn(
                    SECONDARY,
                    station.state === "current" && "text-[var(--hui-color-foreground-base-primary)]"
                  )}
                >
                  {station.meta}
                </span>
                {station.extra && (
                  <span className={cn(SECONDARY, station.caution && "text-[var(--caution)]")}>
                    {station.extra}
                  </span>
                )}
              </div>
            </motion.li>
          )
        })}
      </ol>

      {/* Narrow panels and longer paths stack vertically. */}
      <ol
        className={cn(
          stations.length <= 6 && "@min-[60rem]:hidden",
          stations.length === 7 && "@min-[70rem]:hidden"
        )}
      >
        {stations.map((station, index) => {
          const nextSeg = index < stations.length - 1 ? segment(index + 1) : null
          return (
            <li key={station.key} className="relative flex gap-3 pb-3 last:pb-0">
              {nextSeg && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute start-[13px] top-8 bottom-0",
                    nextSeg === "done" && "w-[1.5px] bg-[var(--hui-color-foreground-base-primary)]",
                    nextSeg === "current" && "w-[1.5px] bg-[var(--hui-color-background-accent-emphasis)]",
                    nextSeg === "future" && "w-0 border-s-[1.5px] border-dashed border-[var(--future)]"
                  )}
                />
              )}
              <span className="relative shrink-0">{node(station)}</span>
              <div className="flex min-w-0 flex-1 flex-col pt-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span
                    className={cn(
                      "truncate text-[13px] leading-5 font-medium",
                      station.state === "later" && "text-[var(--hui-color-foreground-base-secondary)]"
                    )}
                  >
                    {station.title}
                  </span>
                  {station.took && (
                    <span
                      className={cn(
                        "shrink-0 text-[13px] leading-[18px] tabular-nums",
                        station.state === "current"
                          ? "font-medium text-[var(--hui-color-foreground-accent-primary)]"
                          : "text-[var(--hui-color-foreground-base-secondary)]"
                      )}
                    >
                      {station.took}
                    </span>
                  )}
                </span>
                <span className={SECONDARY}>
                  {station.meta}
                  {station.extra && (
                    <span className={cn(station.caution && "text-[var(--caution)]")}> · {station.extra}</span>
                  )}
                </span>
              </div>
            </li>
          )
        })}
      </ol>

      {/* Kept for screen readers: the path as one sentence. */}
      <p className="sr-only">
        {stations
          .map((station) => `${station.title}: ${station.meta}${station.extra ? `, ${station.extra}` : ""}`)
          .join(". ")}
      </p>
    </div>
  )
}

/** A passage of the document, with the words this version changed. */
function Quote({ quote }: { quote: ClauseQuote }) {
  let body: React.ReactNode = quote.text
  if (quote.change) {
    const at = quote.text.indexOf(quote.change.to)
    if (at !== -1) {
      body = (
        <>
          {quote.text.slice(0, at)}
          <del className="text-[var(--hui-color-foreground-base-secondary)] decoration-[var(--hui-color-foreground-base-secondary)]">
            {quote.change.from}
          </del>{" "}
          <ins className="rounded-[4px] bg-[var(--picked)] px-0.5 no-underline">{quote.change.to}</ins>
          {quote.text.slice(at + quote.change.to.length)}
        </>
      )
    }
  }
  return (
    <figure className="mt-2.5 rounded-[10px] border-s-2 border-[var(--hui-color-background-accent-emphasis)] bg-[var(--quote)] px-3.5 py-3">
      <figcaption className="flex items-center gap-1.5 text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
        <span className="font-medium text-[var(--hui-color-foreground-base-primary)] tabular-nums">
          § {quote.clause}
        </span>
        {quote.heading}
      </figcaption>
      <blockquote className="mt-1.5 text-[13px] leading-[21px] text-pretty">“{body}”</blockquote>
    </figure>
  )
}

/* ---------------------------------------------------------------- Block */

type Saving = { field: string; state: "saving" | "saved" | "failed" } | null

export function DataRecordDetail({
  document: initialDocument = DOCUMENT,
  events: initialEvents = EVENTS,
  people = PEOPLE,
  me = "Ines Duarte",
  now = "2026-12-07T09:41",
  onDocumentChange,
  onComment,
  onRemind,
  onBack,
  documentsHref,
  navigation,
  className,
}: DataRecordDetailProps) {
  const titleId = React.useId()
  const today = now.slice(0, 10)
  const [doc, setDoc] = React.useState(initialDocument)
  const [events, setEvents] = React.useState(initialEvents)
  const [saving, setSaving] = React.useState<Saving>(null)
  const [tab, setTab] = React.useState("activity")
  const [properties, setProperties] = React.useState(false)
  const [newestFirst, setNewestFirst] = React.useState(true)
  const [draft, setDraft] = React.useState("")
  const [editingTitle, setEditingTitle] = React.useState(false)
  const [titleDraft, setTitleDraft] = React.useState(doc.title)
  const [tagDraft, setTagDraft] = React.useState("")
  const [addingTag, setAddingTag] = React.useState(false)
  const [dueOpen, setDueOpen] = React.useState(false)
  const [said, setSaid] = React.useState("")
  const titleButton = React.useRef<HTMLButtonElement>(null)
  const tagButton = React.useRef<HTMLButtonElement>(null)
  const seq = React.useRef(0)
  const panel = React.useRef<HTMLElement>(null)
  const focusAfter = React.useRef<{ name: string; move: "up" | "down" } | null>(null)

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const teams = React.useMemo(() => new Map(people.map((person) => [person.name, person.team])), [people])
  const who = (name: string) => (name === me ? "You" : first(name))
  const stamp = () => `${today}T${now.slice(11, 16)}`

  // A reordered approver keeps focus on the same arrow, or the other one once that end is reached.
  React.useEffect(() => {
    const target = focusAfter.current
    if (!target) return
    focusAfter.current = null
    const row = panel.current?.querySelector(`[data-approver="${target.name}"]`)
    const same = row?.querySelector<HTMLButtonElement>(`[data-move="${target.move}"]`)
    const other = row?.querySelector<HTMLButtonElement>(`[data-move="${target.move === "up" ? "down" : "up"}"]`)
    ;(same && !same.disabled ? same : other)?.focus()
  }, [doc])

  React.useEffect(() => {
    if (saving?.state !== "saved") return
    const timer = window.setTimeout(() => setSaving(null), 1800)
    return () => window.clearTimeout(timer)
  }, [saving])

  /** Shows a change at once, then saves it; a failed save puts the old value back. */
  function save(field: keyof RecordDocument, next: RecordDocument, line: string, type: EventType = "edited") {
    const previous = doc
    const id = `local-${++seq.current}`
    setDoc(next)
    setSaving({ field, state: "saving" })
    setEvents((current) => [...current, { id, type, who: me, at: stamp(), text: line, pending: true }])
    setSaid(`Saving ${WORDS[field] ?? field}.`)
    const done = Promise.resolve()
      .then(() => onDocumentChange?.(next))
      .then(() => new Promise<void>((resolve) => window.setTimeout(resolve, onDocumentChange ? 0 : 650)))
    done.then(
      () => {
        setSaving({ field, state: "saved" })
        setEvents((current) => current.map((event) => (event.id === id ? { ...event, pending: false } : event)))
        setSaid(`Saved ${WORDS[field] ?? field}.`)
      },
      () => {
        setDoc(previous)
        setSaving({ field, state: "failed" })
        setEvents((current) => current.filter((event) => event.id !== id))
        setSaid(`Could not save ${WORDS[field] ?? field}. The old value is back.`)
      }
    )
  }

  /* Edits */

  function commitTitle() {
    const next = titleDraft.trim()
    setEditingTitle(false)
    if (next && next !== doc.title) save("title", { ...doc, title: next }, `renamed it “${next}”`)
  }

  function setOwner(name: string) {
    if (name === doc.owner) return
    save("owner", { ...doc, owner: name }, `made ${name === me ? "themselves" : first(name)} the owner`)
  }

  function reorder(name: string, by: -1 | 1) {
    const list = [...doc.approvals]
    const from = list.findIndex((approval) => approval.name === name)
    const to = from + by
    if (to < 0 || to >= list.length || list[to].state === "approved") return
    ;[list[from], list[to]] = [list[to], list[from]]
    // Whoever is first in line now holds it; the one moved back waits their turn.
    const reset = list.map((approval) =>
      approval.state === "approved" ? approval : { ...approval, state: "queued" as ApprovalState }
    )
    const prev = doc.approvals.find((approval) => approval.state === "waiting")
    const ordered = sequence(reset, today, doc.stage).map((approval) =>
      approval.state === "waiting" && prev?.name === approval.name
        ? { ...approval, asked: prev.asked, since: prev.since }
        : approval
    )
    save(
      "approvals",
      { ...doc, approvals: ordered },
      `moved ${first(name)} ${by < 0 ? "up" : "down"} the approval order`
    )
    focusAfter.current = { name, move: by < 0 ? "up" : "down" }
  }

  function removeApprover(name: string) {
    const rest = doc.approvals.filter((approval) => approval.name !== name)
    save(
      "approvals",
      { ...doc, approvals: sequence(rest, today, doc.stage) },
      `removed ${first(name)} as an approver`
    )
  }

  function addApprover(name: string) {
    const next = sequence([...doc.approvals, { name, state: "queued" }], today, doc.stage)
    save(
      "approvals",
      { ...doc, approvals: next },
      `added ${name === me ? "themselves" : first(name)} as an approver`
    )
  }

  function setDue(date: Date | undefined) {
    setDueOpen(false)
    if (!date) return
    const iso = isoDay(date)
    if (iso === doc.due) return
    save("due", { ...doc, due: iso }, `moved the due date to ${dayDate(iso)}`)
  }

  function addTag() {
    const tag = tagDraft.trim()
    setTagDraft("")
    setAddingTag(false)
    window.requestAnimationFrame(() => tagButton.current?.focus())
    if (!tag || doc.tags.some((item) => item.toLowerCase() === tag.toLowerCase())) return
    save("tags", { ...doc, tags: [...doc.tags, tag] }, `tagged it ${tag}`)
  }

  function removeTag(tag: string) {
    save("tags", { ...doc, tags: doc.tags.filter((item) => item !== tag) }, `removed the tag ${tag}`)
  }

  /* Actions */

  const waiting = doc.approvals.find((approval) => approval.state === "waiting")
  const myTurn = waiting?.name === me
  const reminded = events.some(
    (event) =>
      event.type === "reminded" &&
      event.at.startsWith(today) &&
      event.text?.includes(first(waiting?.name ?? ""))
  )

  function remind() {
    if (!waiting) return
    setEvents((current) => [
      ...current,
      {
        id: `local-${++seq.current}`,
        type: "reminded",
        who: me,
        at: stamp(),
        text: `reminded ${first(waiting.name)}`,
      },
    ])
    onRemind?.(waiting.name)
    setSaid(`Reminded ${waiting.name}.`)
  }

  function approve() {
    if (!waiting || waiting.name !== me) return
    const approvals = sequence(
      doc.approvals.map((approval) =>
        approval.name === me ? { ...approval, state: "approved" as ApprovalState, since: today } : approval
      ),
      today,
      doc.stage
    )
    const everyone = approvals.every((approval) => approval.state === "approved")
    save("approvals", { ...doc, approvals, stage: everyone ? "Approved" : doc.stage }, "", "approved")
    setSaid(everyone ? "Approved. Everyone has approved." : "Approved.")
  }

  function post() {
    const text = draft.trim()
    if (!text) return
    const id = `local-${++seq.current}`
    setDraft("")
    setEvents((current) => [...current, { id, type: "comment", who: me, at: stamp(), text, pending: true }])
    Promise.resolve()
      .then(() => onComment?.(text))
      .then(() => new Promise<void>((resolve) => window.setTimeout(resolve, 500)))
      .then(
        () =>
          setEvents((current) =>
            current.map((event) => (event.id === id ? { ...event, pending: false } : event))
          ),
        () => {
          setEvents((current) => current.filter((event) => event.id !== id))
          setDraft((current) => (current ? `${text}\n${current}` : text))
          setSaid("The comment did not send. It is back in the box.")
        }
      )
    setSaid("Comment posted.")
  }

  /* The lede: the path in one sentence. */

  const left = days(today, doc.due)
  const lede = waiting
    ? `Waiting on ${myTurn ? "you" : first(waiting.name)} ${since(waiting.since, today)}.`
    : doc.approvals.length && doc.approvals.every((approval) => approval.state === "approved")
      ? "Everyone has approved."
      : doc.stage === "Draft"
        ? "Still a draft."
        : "With the approvers."

  /* Thread */

  const comments = events.filter(
    (event) => event.text && (event.type === "comment" || event.type === "changes" || event.type === "approved")
  )
  const shown = tab === "comments" ? comments : events
  const byDay = React.useMemo(() => {
    const groups: { day: string; events: RecordEvent[] }[] = []
    for (const event of newestFirst ? [...shown].reverse() : shown) {
      const day = event.at.slice(0, 10)
      const last = groups[groups.length - 1]
      if (last?.day === day) last.events.push(event)
      else groups.push({ day, events: [event] })
    }
    return groups
  }, [shown, newestFirst])

  const dayName = (day: string) => {
    const ago = days(day, today)
    if (ago === 0) return "Today"
    if (ago === 1) return "Yesterday"
    return longDay(day)
  }

  const SYSTEM_GLYPH: Partial<Record<EventType, React.ReactNode>> = {
    created: <StageIcon stage="Draft" />,
    sent: <StageIcon stage="In review" />,
    asked: <StageIcon stage="In review" />,
    version: (
      <UploadIcon aria-hidden="true" className="size-3.5 text-[var(--hui-color-foreground-base-secondary)]" />
    ),
    reminded: (
      <BellIcon aria-hidden="true" className="size-3.5 text-[var(--hui-color-foreground-base-secondary)]" />
    ),
    edited: (
      <PencilIcon aria-hidden="true" className="size-3.5 text-[var(--hui-color-foreground-base-secondary)]" />
    ),
    approved: <StageIcon stage="Approved" />,
  }

  function renderEvent(event: RecordEvent) {
    const time = event.at.slice(11, 16)
    const isNote =
      event.type === "comment" || event.type === "changes" || (event.type === "approved" && event.text)
    if (!isNote) {
      return (
        <li key={event.id} className="relative flex gap-3 py-1.5">
          <span className="flex size-7 shrink-0 items-center justify-center">
            <span className="flex size-5 items-center justify-center rounded-full bg-[var(--hui-color-background-base-primary)]">
              {SYSTEM_GLYPH[event.type]}
            </span>
          </span>
          <div className="min-w-0 flex-1 py-1">
            <p className={SECONDARY}>
              <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
                {event.type === "asked" ? (event.who === me ? "You" : event.who) : who(event.who)}
              </span>{" "}
              {event.type === "approved" ? "approved version " + doc.version : event.text}
              <span className="tabular-nums"> · {event.pending ? "Saving…" : time}</span>
            </p>
            {event.quote && <Quote quote={event.quote} />}
          </div>
        </li>
      )
    }
    const verb =
      event.type === "changes"
        ? "asked for changes"
        : event.type === "approved"
          ? `approved version ${doc.version}`
          : null
    return (
      <li key={event.id} className={cn("relative flex gap-3 py-2.5", event.pending && "opacity-70")}>
        <span className="relative h-fit shrink-0">
          <Face name={event.who} colors={colors} size="4" />
          {event.type !== "comment" && (
            <span className="absolute -end-1 -bottom-1 rounded-full bg-[var(--hui-color-background-base-primary)] p-[1.5px]">
              <StageIcon
                stage={event.type === "changes" ? "Changes requested" : "Approved"}
                className="size-3"
              />
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-1.5 text-[13px] leading-5">
            <span className="font-medium">{event.who === me ? "You" : event.who}</span>
            {verb ? (
              <span
                className={
                  event.type === "changes"
                    ? "text-[var(--caution)]"
                    : "text-[var(--hui-color-foreground-base-secondary)]"
                }
              >
                {verb}
              </span>
            ) : (
              event.who !== me &&
              teams.get(event.who) && (
                <span className="text-[var(--hui-color-foreground-base-secondary)]">
                  {teams.get(event.who)}
                </span>
              )
            )}
            <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
              · {event.pending ? "Sending…" : time}
            </span>
          </p>
          <p className="mt-1 max-w-[62ch] text-sm leading-[22px] text-pretty whitespace-pre-line">
            {event.text}
          </p>
          {event.quote && <Quote quote={event.quote} />}
        </div>
      </li>
    )
  }

  const savingFor = (field: string) =>
    saving?.field === field ? (
      <span
        className={cn(
          "inline-flex items-center gap-1 text-[13px] leading-[18px]",
          saving.state === "failed"
            ? "text-[var(--caution)]"
            : "text-[var(--hui-color-foreground-base-secondary)]"
        )}
      >
        {saving.state === "saved" && <CheckIcon aria-hidden="true" className="size-3" />}
        {saving.state === "saving" ? "Saving…" : saving.state === "saved" ? "Saved" : "Not saved"}
      </span>
    ) : null

  const VALUE =
    "-mx-2 flex min-h-8 w-[calc(100%+1rem)] cursor-pointer items-center gap-2 rounded-[8px] px-2 text-start text-sm leading-5 outline-none hover:bg-[var(--hover)] focus-visible:[outline:var(--hui-focus-ring)] data-popup-open:bg-[var(--hover)]"

  const row = (label: string, field: string, children: React.ReactNode) => (
    <div className="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0">
      <dt className="flex h-4 items-center justify-between text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
        {label}
        {savingFor(field)}
      </dt>
      <dd className="m-0 min-w-0">{children}</dd>
    </div>
  )

  const excerpts = new Map<string, ClauseQuote>()
  for (const event of events) {
    if (event.quote) excerpts.set(event.quote.clause, event.quote)
  }
  const approved = doc.approvals.filter((item) => item.state === "approved").length
  const candidates = people.filter((person) => !doc.approvals.some((approval) => approval.name === person.name))

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      {(onBack || documentsHref) && !navigation && (
        <Button
          variant="ghost"
          size="sm"
          render={!onBack && documentsHref ? <a href={documentsHref} /> : undefined}
          onClick={onBack}
          className="-ms-2 gap-1 px-2 text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-3.5"
        >
          <ChevronLeftIcon aria-hidden="true" />
          Documents
        </Button>
      )}

      <header className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-72 items-start gap-3 sm:gap-4">
          <DocMark kind={doc.kind} className="mt-0.5 h-11 w-9 sm:h-14 sm:w-12" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {editingTitle ? (
              <Input
                aria-label="Document title"
                autoFocus
                value={titleDraft}
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) => setTitleDraft(event.target.value)}
                onBlur={commitTitle}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    commitTitle()
                    window.requestAnimationFrame(() => titleButton.current?.focus())
                  } else if (event.key === "Escape") {
                    event.preventDefault()
                    setEditingTitle(false)
                    window.requestAnimationFrame(() => titleButton.current?.focus())
                  }
                }}
                className="-ms-2 h-9 max-w-lg [&_input]:px-2 [&_input]:text-[26px] [&_input]:font-medium [&_input]:tracking-[-0.02em]"
              />
            ) : (
              <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
                <button
                  ref={titleButton}
                  type="button"
                  onClick={() => {
                    setTitleDraft(doc.title)
                    setEditingTitle(true)
                  }}
                  className="group -mx-1 inline-flex max-w-full cursor-text items-center gap-2 rounded-[10px] px-1 text-start outline-none hover:bg-[var(--wash)] focus-visible:[outline:var(--hui-focus-ring)]"
                >
                  <span className="[overflow-wrap:anywhere]">{doc.title}</span>
                  <PencilIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)] opacity-60 group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
                  <span className="sr-only">, rename</span>
                </button>
              </h2>
            )}
            <p className="flex flex-wrap items-center gap-x-2 text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              <span className="inline-flex items-center gap-1.5 text-[var(--hui-color-foreground-base-primary)]">
                <StageIcon stage={doc.stage} />
                {doc.stage}
              </span>
              <span aria-hidden="true" className="max-sm:hidden">
                ·
              </span>
              <span className="max-sm:hidden">{doc.kindName ?? doc.kind}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {doc.pages} pages · v{doc.version}
              </span>
              {savingFor("title")}
            </p>
          </div>
        </div>
        <div className="flex max-w-full flex-wrap items-center gap-2">
          {excerpts.size > 0 && (
            <Dialog>
              <DialogTrigger render={<Button variant="outline" className="max-sm:px-3" />}>
                <FileSearch aria-hidden="true" />
                Excerpts
              </DialogTrigger>
              <DialogPopup className={cn(TOKENS, "sm:max-w-[34rem]")}>
                <DialogHeader>
                  <DialogTitle>Review excerpts</DialogTitle>
                  <DialogDescription>Latest wording of the clauses in this thread.</DialogDescription>
                </DialogHeader>
                <div className="bg-[var(--wash)] p-4 sm:p-7">
                  <div className="rounded-[6px] bg-[var(--face)] p-5 shadow-[var(--card)] sm:p-8">
                    <div className="mb-6 flex items-center gap-3 border-b border-[var(--rule)] pb-5">
                      <DocMark kind={doc.kind} />
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold">{doc.title}</p>
                        <p className={SECONDARY}>
                          {doc.kindName ?? doc.kind} · v{doc.version}
                        </p>
                      </div>
                    </div>
                    {[...excerpts.values()]
                      .sort((a, b) => a.clause.localeCompare(b.clause, "en", { numeric: true }))
                      .map((quote) => (
                        <div
                          key={quote.clause}
                          className="mt-5 [&_blockquote]:text-base [&_blockquote]:leading-relaxed [&_figure]:bg-transparent [&_figure]:p-0"
                        >
                          <Quote quote={quote} />
                        </div>
                      ))}
                  </div>
                </div>
              </DialogPopup>
            </Dialog>
          )}
          {myTurn ? (
            <Button variant="accent" onClick={approve}>
              <CheckIcon aria-hidden="true" />
              Approve
            </Button>
          ) : waiting ? (
            <Button variant="accent" onClick={remind} disabled={reminded} className="max-sm:px-3">
              {reminded ? <CheckIcon aria-hidden="true" /> : <BellIcon aria-hidden="true" />}
              {reminded ? `Reminded ${first(waiting.name)}` : `Remind ${first(waiting.name)}`}
            </Button>
          ) : null}
        </div>
      </header>

      <section aria-label="Approval path" className={cn(PANEL, "mt-6 px-4 py-4 sm:px-7 sm:pt-5 sm:pb-8")}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3 sm:pb-4">
          <h3 data-slot="section-title" className="text-[15px] leading-6 font-medium tracking-[-0.01em]">
            {lede}
          </h3>
          {doc.approvals.length > 0 && (
            <div className={cn(SECONDARY, "flex items-center gap-2")}>
              <div aria-hidden="true" className="flex gap-1">
                {doc.approvals.map((person) => (
                  <span
                    key={person.name}
                    className={cn(
                      "h-1.5 w-5 rounded-full",
                      person.state === "approved"
                        ? "bg-emerald-500"
                        : person.state === "waiting"
                          ? "bg-[var(--hui-color-background-accent-emphasis)]"
                          : "bg-[var(--line)]"
                    )}
                  />
                ))}
              </div>
              {approved} of {doc.approvals.length} approved
            </div>
          )}
        </div>
        <div className="mt-4 sm:mt-7">
          <Journey doc={doc} today={today} me={me} colors={colors} />
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-7">
        <Tabs value={tab} onValueChange={(value) => setTab(String(value))} className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList
              aria-label="Thread"
              className="w-auto gap-0.5 bg-[var(--neutral)] p-1"
              indicatorClassName="rounded-[8px] bg-[var(--tab)] shadow-[var(--card)]"
            >
              <TabsTab
                value="activity"
                className="h-8 flex-none gap-1.5 rounded-[8px] px-2.5 text-[13px] leading-5"
              >
                Activity
                <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                  {events.length}
                </span>
              </TabsTab>
              <TabsTab
                value="comments"
                className="h-8 flex-none gap-1.5 rounded-[8px] px-2.5 text-[13px] leading-5"
              >
                Comments
                <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                  {comments.length}
                </span>
              </TabsTab>
            </TabsList>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setNewestFirst(!newestFirst)}
              aria-label={newestFirst ? "Newest first, show oldest first" : "Oldest first, show newest first"}
            >
              {newestFirst ? <ArrowDownIcon aria-hidden="true" /> : <ArrowUpIcon aria-hidden="true" />}
              {newestFirst ? "Newest" : "Oldest"}
            </Button>
          </div>
          {["activity", "comments"].map((value) => (
            <TabsPanel key={value} value={value} tabIndex={-1} className="mt-1 focus-visible:[outline:none]">
              {value === tab && (
                <div className="relative">
                  <form
                    className="relative mb-4 flex gap-3"
                    onSubmit={(event) => {
                      event.preventDefault()
                      post()
                    }}
                  >
                    <Face name={me} colors={colors} size="4" className="shrink-0" />
                    <div className="min-w-0 flex-1 rounded-[14px] bg-[var(--face)] shadow-[var(--card)] has-[textarea:focus-visible]:[outline:var(--hui-focus-ring)]">
                      <Textarea
                        aria-label="Comment"
                        placeholder={
                          waiting && !myTurn
                            ? `Reply, or ask ${first(waiting.name)} something`
                            : "Write a comment"
                        }
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                            event.preventDefault()
                            post()
                          }
                        }}
                        className="min-h-12 resize-none border-0 bg-transparent px-3.5 pt-3 text-sm shadow-none outline-none focus-visible:[outline:none] [&_textarea]:outline-none"
                      />
                      <div className="flex items-center justify-between gap-3 px-3 pb-2.5">
                        <span className={cn(SECONDARY, "max-sm:hidden")}>Ctrl / ⌘ + Enter to send</span>
                        <Button
                          type="submit"
                          variant="accent"
                          size="sm"
                          disabled={!draft.trim()}
                          className="ms-auto"
                        >
                          Comment
                        </Button>
                      </div>
                    </div>
                  </form>
                  {/* The rail that ties the thread together. */}
                  <span
                    aria-hidden="true"
                    className="absolute start-[13.5px] top-32 bottom-10 w-px bg-[var(--line)]"
                  />
                  {byDay.map((group) => (
                    <div key={group.day} className="relative pb-4">
                      <h3
                        data-slot="thread-day"
                        className="relative ms-10 py-1.5 text-[13px] leading-[18px] font-medium text-[var(--hui-color-foreground-base-secondary)]"
                      >
                        {dayName(group.day)}
                      </h3>
                      <ol>{group.events.map(renderEvent)}</ol>
                    </div>
                  ))}
                </div>
              )}
            </TabsPanel>
          ))}
        </Tabs>

        {/* Properties, edited where they stand. */}
        <aside
          ref={panel}
          aria-label="Properties"
          className="max-lg:order-first lg:sticky lg:top-6 lg:self-start"
        >
          <div className={cn(PANEL, "p-4 lg:p-5")}>
            <h3 data-slot="panel-title" className="text-[15px] leading-5 font-medium">
              <span className="max-lg:hidden">Properties</span>
              <button
                type="button"
                aria-expanded={properties}
                onClick={() => setProperties(!properties)}
                className="flex w-full cursor-pointer items-center justify-between rounded-sm focus-visible:[outline:var(--hui-focus-ring)] lg:hidden"
              >
                Properties
                <ChevronDownIcon className={cn("size-4", properties && "rotate-180")} aria-hidden="true" />
              </button>
            </h3>
            <dl
              className={cn(
                "mt-4 flex flex-col divide-y divide-[var(--rule)] [&>div]:border-[var(--rule)]",
                !properties && "max-lg:hidden"
              )}
            >
              {row(
                "Owner",
                "owner",
                <DropdownMenu>
                  <DropdownMenuTrigger className={VALUE} aria-label={`Owner, ${doc.owner}. Change`}>
                    <Face name={doc.owner} colors={colors} size="2" />
                    <span className="truncate">{doc.owner}</span>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className="ms-auto size-3.5 text-[var(--hui-color-foreground-base-secondary)]"
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className={cn(TOKENS, "min-w-56")}>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Owner</DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={doc.owner}
                        onValueChange={(value) => setOwner(String(value))}
                      >
                        {people.map((person) => (
                          <DropdownMenuRadioItem key={person.name} value={person.name}>
                            <Face name={person.name} colors={colors} size="2" />
                            {person.name}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {row(
                "Approvers, in order",
                "approvals",
                <div>
                  <ol className="flex flex-col">
                    {doc.approvals.map((approval, index) => {
                      const locked = approval.state === "approved"
                      const canUp = !locked && index > 0 && doc.approvals[index - 1].state !== "approved"
                      const canDown = !locked && index < doc.approvals.length - 1
                      return (
                        <motion.li
                          key={approval.name}
                          layout="position"
                          transition={{ layout: { duration: 0.22, ease: [0.25, 0.7, 0.2, 1] } }}
                          data-approver={approval.name}
                          className="group/approver -mx-2 flex min-h-9 items-center gap-2.5 rounded-[8px] px-2 [--ring-gap:var(--wash)] hover:bg-[var(--hover)] has-focus-visible:bg-[var(--hover)]"
                        >
                          <span className="w-3 text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                            {index + 1}
                          </span>
                          <Face name={approval.name} colors={colors} size="2" state={approval.state} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm leading-5">{approval.name}</span>
                          </span>
                          {locked ? (
                            <span className="inline-flex items-center gap-1 text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
                              <StageIcon stage="Approved" className="size-3" />
                              {shortDate(approval.since ?? today)}
                            </span>
                          ) : (
                            <span className="flex items-center opacity-0 group-hover/approver:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 motion-safe:transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                data-move="up"
                                aria-label={`Move ${approval.name} earlier`}
                                disabled={!canUp}
                                onClick={() => reorder(approval.name, -1)}
                                className="size-6 text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-3.5"
                              >
                                <ArrowUpIcon aria-hidden="true" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                data-move="down"
                                aria-label={`Move ${approval.name} later`}
                                disabled={!canDown}
                                onClick={() => reorder(approval.name, 1)}
                                className="size-6 text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-3.5"
                              >
                                <ArrowDownIcon aria-hidden="true" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Remove ${approval.name}`}
                                onClick={() => removeApprover(approval.name)}
                                className="size-6 text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-3.5"
                              >
                                <XIcon aria-hidden="true" />
                              </Button>
                            </span>
                          )}
                        </motion.li>
                      )
                    })}
                  </ol>
                  {candidates.length > 0 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="sm"
                            className="-ms-2 mt-1 gap-1.5 px-2 text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-3.5"
                          />
                        }
                      >
                        <PlusIcon aria-hidden="true" />
                        Add approver
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className={cn(TOKENS, "min-w-52")}>
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>Approves last</DropdownMenuLabel>
                          {candidates.map((person) => (
                            <DropdownMenuItem key={person.name} onClick={() => addApprover(person.name)}>
                              <Face name={person.name} colors={colors} size="2" />
                              {person.name}
                              {person.name === me && (
                                <span className="text-[var(--hui-color-foreground-base-secondary)]">(you)</span>
                              )}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              )}
              {row(
                "Due",
                "due",
                <Popover open={dueOpen} onOpenChange={setDueOpen}>
                  <PopoverTrigger className={VALUE} aria-label={`Due ${dayDate(doc.due)}. Change`}>
                    <span className="tabular-nums">{dayDate(doc.due)}</span>
                    <span
                      className={cn(
                        "text-[13px]",
                        left < 0 ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]"
                      )}
                    >
                      {left < 0
                        ? `${span(-left)} late`
                        : left === 0
                          ? "today"
                          : `in ${span(left).toLowerCase()}`}
                    </span>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className="ms-auto size-3.5 text-[var(--hui-color-foreground-base-secondary)]"
                    />
                  </PopoverTrigger>
                  <PopoverPopup align="start" aria-label="Due date" className="w-auto p-1">
                    <Calendar
                      mode="single"
                      weekStartsOn={1}
                      today={localDate(today)}
                      defaultMonth={localDate(doc.due)}
                      selected={localDate(doc.due)}
                      onSelect={setDue}
                    />
                  </PopoverPopup>
                </Popover>
              )}
              {row(
                "Tags",
                "tags",
                <ul className="flex flex-wrap items-center gap-1.5">
                  {doc.tags.map((tag) => (
                    <li
                      key={tag}
                      className="inline-flex h-7 items-center gap-0.5 rounded-[8px] bg-[var(--face)] ps-2.5 pe-0.5 text-[13px] leading-5 shadow-[var(--card)]"
                    >
                      {tag}
                      <button
                        type="button"
                        aria-label={`Remove the tag ${tag}`}
                        onClick={() => removeTag(tag)}
                        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        <XIcon aria-hidden="true" className="size-3" />
                      </button>
                    </li>
                  ))}
                  <li>
                    {addingTag ? (
                      <Input
                        autoFocus
                        size="sm"
                        aria-label="New tag"
                        placeholder="Tag, then Enter"
                        className="w-36"
                        value={tagDraft}
                        onChange={(event) => setTagDraft(event.target.value)}
                        onBlur={() => {
                          setTagDraft("")
                          setAddingTag(false)
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault()
                            addTag()
                          } else if (event.key === "Escape") {
                            event.preventDefault()
                            setTagDraft("")
                            setAddingTag(false)
                            window.requestAnimationFrame(() => tagButton.current?.focus())
                          }
                        }}
                      />
                    ) : (
                      <button
                        ref={tagButton}
                        type="button"
                        onClick={() => setAddingTag(true)}
                        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)] outline-none hover:bg-[var(--hover)] hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        <PlusIcon aria-hidden="true" className="size-3.5" />
                        Add
                      </button>
                    )}
                  </li>
                </ul>
              )}
              <div className="flex flex-col gap-1 py-3.5 last:pb-0">
                <dt className="text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                  Drafted
                </dt>
                <dd className="m-0 text-sm leading-5">
                  {dayDate(doc.created)}
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">
                    {" "}
                    · {doc.pages} pages
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </section>
  )
}

export type {
  DataRecordDetailProps,
  RecordDocument,
  RecordEvent,
  Approval,
  ApprovalState,
  ClauseQuote,
  Person,
  RecordStage,
}
