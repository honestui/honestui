"use client"

import * as React from "react"
import {
  Archive as ArchiveIcon,
  ArrowUpDown,
  CalendarDays,
  ListFilter,
  ArrowDown as ArrowDownIcon,
  ArrowUp as ArrowUpIcon,
  Bell as BellIcon,
  ChevronDown as ChevronDownIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Ellipsis as EllipsisIcon,
  Plus as PlusIcon,
  Search as SearchIcon,
  Undo2 as UndoIcon,
  X as XIcon,
} from "honestui/icons"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import {
  PAGE,
  PAGE_TITLE,
  WorkspaceBar,
  type PageNavigation,
} from "@/registry/default/blocks/components/saas-page"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog"
import { Input } from "@/registry/default/ui/input"
import { Checkbox } from "@/registry/default/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/default/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/default/ui/input-group"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/default/ui/table"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

/* --------------------------------------------------------------- Types */

type Stage = "Draft" | "In review" | "Changes requested" | "Approved" | "Signed"

type ApprovalState = "approved" | "waiting" | "changes" | "queued"

interface Approval {
  /** Full name, matched against `people` for the avatar color. */
  name: string
  /** approved, waiting (it is their turn), changes (they sent it back), queued (not their turn yet). */
  state: ApprovalState
  /** ISO date they were asked or answered. */
  since?: string
}

interface DocumentRow {
  id: string
  name: string
  /** A short type code drawn on the page mark, such as MSA, NDA or SOW. */
  kind: string
  stage: Stage
  owner: string
  /** Approvers in signing order. */
  approvals: Approval[]
  /** ISO date of the last change. */
  updated: string
  /** ISO date the document is due, if it has one. */
  due?: string
  pages?: number
  /** Replaces the generated status line, e.g. what the changes were about. */
  note?: string
  /** Set when someone sent a reminder today. */
  reminded?: boolean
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
  color: AvatarColor
}

type View = "all" | "mine" | "overdue" | "signed"
type SortKey = "due" | "updated" | "progress" | "name"

interface DataDocumentsTableProps {
  documents?: DocumentRow[]
  /** People who can approve, with the tint of their initials. */
  people?: Person[]
  /** The signed-in person, for "Waiting on me". */
  me?: string
  /** The date the table treats as today, for "overdue" and relative times. */
  today?: string
  /** Stages folded shut on first load. */
  defaultCollapsed?: Stage[]
  /** Optional detail URLs, keyed by document id. */
  documentLinks?: Record<string, string>
  onNewDocument?: () => void
  /** Called after any change to the rows (bulk action, row action or undo), with the new rows. */
  onDocumentsChange?: (documents: DocumentRow[]) => void
  navigation?: PageNavigation
  className?: string
}

/* ---------------------------------------------------------------- Data */

const STAGES: Stage[] = ["Draft", "In review", "Changes requested", "Approved", "Signed"]

const PEOPLE: Person[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const DOCUMENTS: DocumentRow[] = [
  {
    id: "msa",
    name: "Harrow MSA v4",
    kind: "MSA",
    stage: "In review",
    owner: "Ines Duarte",
    approvals: [
      { name: "Lena Fischer", state: "approved", since: "2026-12-01" },
      { name: "Tomás Aller", state: "waiting", since: "2026-12-03" },
      { name: "Sam Okafor", state: "queued" },
    ],
    updated: "2026-12-07",
    due: "2026-12-11",
    pages: 18,
  },
  {
    id: "kiln",
    name: "Kiln data processing addendum",
    kind: "DPA",
    stage: "Changes requested",
    owner: "Lena Fischer",
    approvals: [
      { name: "Priya Nair", state: "approved", since: "2026-11-30" },
      { name: "Lena Fischer", state: "changes", since: "2026-12-04" },
    ],
    updated: "2026-12-04",
    due: "2026-12-04",
    pages: 6,
    note: "Lena asked for changes to clause 7",
  },
  {
    id: "tidewater",
    name: "Tidewater renewal 2027",
    kind: "RNW",
    stage: "In review",
    owner: "Tomás Aller",
    approvals: [
      { name: "Tomás Aller", state: "approved", since: "2026-12-03" },
      { name: "Ines Duarte", state: "waiting", since: "2026-12-04" },
    ],
    updated: "2026-12-04",
    due: "2026-12-09",
    pages: 9,
  },
  {
    id: "osprey",
    name: "Osprey Rail NDA",
    kind: "NDA",
    stage: "Approved",
    owner: "Sam Okafor",
    approvals: [
      { name: "Lena Fischer", state: "approved", since: "2026-12-01" },
      { name: "Sam Okafor", state: "approved", since: "2026-12-02" },
    ],
    updated: "2026-12-02",
    due: "2026-12-14",
    pages: 3,
  },
  {
    id: "fathom",
    name: "Fathom Lab statement of work",
    kind: "SOW",
    stage: "Draft",
    owner: "Jonas Weck",
    approvals: [
      { name: "Tomás Aller", state: "queued" },
      { name: "Ines Duarte", state: "queued" },
    ],
    updated: "2026-12-06",
    due: "2026-12-18",
    pages: 11,
  },
  {
    id: "nomen",
    name: "Nomen brand guidelines",
    kind: "POL",
    stage: "Signed",
    owner: "Mara Osei",
    approvals: [
      { name: "Mara Osei", state: "approved", since: "2026-11-24" },
      { name: "Ines Duarte", state: "approved", since: "2026-11-27" },
    ],
    updated: "2026-11-27",
    pages: 24,
  },
  {
    id: "alder",
    name: "Alder & Co lease",
    kind: "LSE",
    stage: "In review",
    owner: "Jonas Weck",
    approvals: [
      { name: "Tomás Aller", state: "approved", since: "2026-11-27" },
      { name: "Ines Duarte", state: "waiting", since: "2026-11-30" },
    ],
    updated: "2026-11-30",
    due: "2026-12-02",
    pages: 32,
  },
  {
    id: "pricing",
    name: "Q4 pricing policy",
    kind: "POL",
    stage: "In review",
    owner: "Tomás Aller",
    approvals: [
      { name: "Sam Okafor", state: "approved", since: "2026-12-01" },
      { name: "Ines Duarte", state: "waiting", since: "2026-12-02" },
      { name: "Mara Osei", state: "queued" },
    ],
    updated: "2026-12-02",
    due: "2026-12-15",
    pages: 5,
  },
  {
    id: "bract",
    name: "Bract supplier terms",
    kind: "TRM",
    stage: "Draft",
    owner: "Priya Nair",
    approvals: [
      { name: "Jonas Weck", state: "queued" },
      { name: "Lena Fischer", state: "queued" },
    ],
    updated: "2026-12-01",
    due: "2026-12-21",
    pages: 14,
  },
  {
    id: "sundial",
    name: "Sundial security review",
    kind: "SEC",
    stage: "Changes requested",
    owner: "Jonas Weck",
    approvals: [
      { name: "Lena Fischer", state: "approved", since: "2026-12-02" },
      { name: "Priya Nair", state: "changes", since: "2026-12-05" },
    ],
    updated: "2026-12-05",
    due: "2026-12-08",
    pages: 8,
    note: "Priya flagged two open findings",
  },
  {
    id: "kiln-order",
    name: "Kiln order form 2027",
    kind: "ORD",
    stage: "In review",
    owner: "Sam Okafor",
    approvals: [
      { name: "Tomás Aller", state: "waiting", since: "2026-12-07" },
      { name: "Ines Duarte", state: "queued" },
    ],
    updated: "2026-12-07",
    due: "2027-01-08",
    pages: 2,
  },
  {
    id: "osprey-sow",
    name: "Osprey Rail statement of work",
    kind: "SOW",
    stage: "Approved",
    owner: "Sam Okafor",
    approvals: [
      { name: "Tomás Aller", state: "approved", since: "2026-11-30" },
      { name: "Lena Fischer", state: "approved", since: "2026-12-02" },
      { name: "Ines Duarte", state: "approved", since: "2026-12-03" },
    ],
    updated: "2026-12-03",
    due: "2026-12-10",
    pages: 12,
  },
  {
    id: "harrow-dpa",
    name: "Harrow DPA template",
    kind: "DPA",
    stage: "Signed",
    owner: "Lena Fischer",
    approvals: [
      { name: "Lena Fischer", state: "approved", since: "2026-11-10" },
      { name: "Ines Duarte", state: "approved", since: "2026-11-12" },
    ],
    updated: "2026-11-12",
    pages: 7,
  },
  {
    id: "tidewater-nda",
    name: "Tidewater NDA amendment",
    kind: "NDA",
    stage: "Signed",
    owner: "Sam Okafor",
    approvals: [
      { name: "Sam Okafor", state: "approved", since: "2026-11-26" },
      { name: "Lena Fischer", state: "approved", since: "2026-11-30" },
    ],
    updated: "2026-11-30",
    pages: 2,
  },
]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. */
const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--tab:#ffffff] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--bar-rule:rgb(255_255_255/0.16)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--hui-color-background-base-primary))] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--hui-color-background-base-primary))] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--tab:#1e1e20] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--bar:#2b2b2e] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--hui-color-background-base-primary))] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_16%,var(--hui-color-background-base-primary))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

function days(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY)
}

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
}

function since(iso: string | undefined, today: string) {
  if (!iso) return ""
  const ago = days(iso, today)
  if (ago <= 0) return "since this morning"
  if (ago === 1) return "since yesterday"
  if (ago < 7) return `since ${WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]}`
  return `since ${shortDate(iso)}`
}

function relative(iso: string, today: string) {
  const ago = days(iso, today)
  if (ago <= 0) return "Today"
  if (ago === 1) return "Yesterday"
  if (ago < 7) return `${ago} days ago`
  return shortDate(iso)
}

function first(name: string) {
  return name.split(" ")[0]
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

function list(words: string[]) {
  if (words.length <= 1) return words.join("")
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
}

const isDone = (doc: DocumentRow) => doc.stage === "Approved" || doc.stage === "Signed"
const waitingOn = (doc: DocumentRow) =>
  doc.stage === "In review" ? doc.approvals.find((approval) => approval.state === "waiting") : undefined
const lateBy = (doc: DocumentRow, today: string) =>
  doc.due && !isDone(doc) ? Math.max(0, days(doc.due, today)) : 0
const progress = (doc: DocumentRow) =>
  doc.approvals.length === 0
    ? 0
    : doc.approvals.filter((approval) => approval.state === "approved").length / doc.approvals.length

/** Keeps the approvers in step with a stage a document was moved to by hand. */
function restage(doc: DocumentRow, stage: Stage, today: string): DocumentRow {
  let approvals = doc.approvals
  if (stage === "Approved" || stage === "Signed") {
    approvals = approvals.map((approval) =>
      approval.state === "approved" ? approval : { ...approval, state: "approved", since: today }
    )
  } else if (stage === "Draft") {
    approvals = approvals.map((approval) => ({ name: approval.name, state: "queued" }))
  } else {
    // In review or changes requested: the first person yet to approve holds it.
    let held = false
    approvals = approvals.map((approval) => {
      if (approval.state === "approved") return approval
      if (held) return { ...approval, state: "queued" }
      held = true
      return {
        ...approval,
        state: stage === "In review" ? "waiting" : "changes",
        since: approval.state === "queued" ? today : approval.since,
      }
    })
  }
  return { ...doc, stage, approvals, updated: today, reminded: false, note: undefined }
}

function compare(a: DocumentRow, b: DocumentRow, key: SortKey) {
  switch (key) {
    case "due":
      // Documents without a due date sort last either way round.
      return (a.due ?? "9999").localeCompare(b.due ?? "9999")
    case "updated":
      return a.updated.localeCompare(b.updated)
    case "progress":
      return progress(a) - progress(b)
    default:
      return a.name.localeCompare(b.name)
  }
}

/** The one line under a title that says what the document is waiting for. */
function statusLine(doc: DocumentRow, today: string, me: string) {
  const who = (name: string) => (name === me ? "you" : first(name))
  switch (doc.stage) {
    case "Draft":
      return `${doc.owner === me ? "You are" : `${first(doc.owner)} is`} drafting${doc.pages ? ` · ${plural(doc.pages, "page")}` : ""}`
    case "Changes requested": {
      if (doc.note) return doc.note
      const asker = doc.approvals.find((approval) => approval.state === "changes")
      return asker
        ? `${who(asker.name).replace(/^you$/, "You")} asked for changes ${since(asker.since, today).replace("since ", "on ")}`
        : "Changes requested"
    }
    case "In review": {
      const waiting = waitingOn(doc)
      if (!waiting) return "With the approvers"
      if (doc.reminded) return `Reminded ${who(waiting.name)} just now`
      return `Waiting on ${who(waiting.name)} ${since(waiting.since, today)}`
    }
    case "Approved":
      return `All ${doc.approvals.length} approved · ready to send for signature`
    case "Signed":
      return `Signed ${shortDate(doc.updated)}`
  }
}

/* -------------------------------------------------------------- Pieces */

/** The stage as a small status glyph, filled further along the pipeline. */
function StageIcon({ stage, className }: { stage: Stage; className?: string }) {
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

const APPROVAL_WORDS: Record<ApprovalState, string> = {
  approved: "approved",
  waiting: "to approve now",
  changes: "asked for changes",
  queued: "not yet asked",
}

/**
 * Approvers in order. People who approved wear their color; the one it is
 * waiting on has brighter initials, the one who sent it back a caution ring, and
 * people not asked yet stay grey.
 */
function Approvals({ approvals, colors }: { approvals: Approval[]; colors: Map<string, AvatarColor> }) {
  const done = approvals.filter((approval) => approval.state === "approved").length
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden="true" className="flex items-center gap-[5px]">
        {approvals.map((approval) => (
          <Avatar
            key={approval.name}
            color={approval.state === "approved" ? (colors.get(approval.name) ?? "indigo") : "neutral"}
            size="3"
            className={cn(
              "[--fallback-font-size:10px] motion-safe:transition-[box-shadow,background-color] motion-safe:duration-200",
              approval.state !== "approved" && "text-[var(--hui-color-foreground-base-secondary)]",
              approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]",
              approval.state === "changes" &&
                "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_1.5px_var(--row,var(--hui-color-background-base-primary)),0_0_0_3px_var(--caution)]"
            )}
          >
            <AvatarFallback>{initials(approval.name)}</AvatarFallback>
            <BlockPortrait name={approval.name} />
          </Avatar>
        ))}
      </span>
      <span className="text-[13px] leading-5 tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
        {done} of {approvals.length}
      </span>
      <span className="sr-only">
        {approvals.map((approval) => `${approval.name} ${APPROVAL_WORDS[approval.state]}`).join(", ")}
      </span>
    </span>
  )
}

/** On phones: one tick per approver, in signing order. */
function ApprovalTicks({ approvals }: { approvals: Approval[] }) {
  const done = approvals.filter((approval) => approval.state === "approved").length
  return (
    <span className="flex items-center gap-[3px]">
      {approvals.map((approval) => (
        <span
          key={approval.name}
          aria-hidden="true"
          className={cn(
            "h-3 w-[3px] rounded-full",
            approval.state === "approved" && "bg-[var(--hui-color-foreground-base-primary)]",
            approval.state === "waiting" && "bg-[var(--hui-color-background-accent-emphasis)]",
            approval.state === "changes" && "bg-[var(--caution)]",
            approval.state === "queued" && "bg-[var(--sheet-line)]"
          )}
        />
      ))}
      <span className="sr-only">
        {done} of {approvals.length} approved:{" "}
        {approvals.map((approval) => `${approval.name} ${APPROVAL_WORDS[approval.state]}`).join(", ")}
      </span>
    </span>
  )
}

function Due({ doc, today }: { doc: DocumentRow; today: string }) {
  if (!doc.due) return <span className="text-[var(--hui-color-foreground-base-secondary)]">No date</span>
  const left = days(today, doc.due)
  if (isDone(doc)) {
    return (
      <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
        {shortDate(doc.due)}
      </span>
    )
  }
  if (left < 0)
    return <span className="font-medium text-[var(--caution)] tabular-nums">{shortDate(doc.due)}</span>
  if (left === 0) return <span className="font-medium">Today</span>
  if (left === 1) return <span className="font-medium">Tomorrow</span>
  return <span className="tabular-nums">{shortDate(doc.due)}</span>
}

function Status({ doc, today, me }: { doc: DocumentRow; today: string; me: string }) {
  const late = lateBy(doc, today)
  return (
    <span className={cn("block [overflow-wrap:anywhere] sm:line-clamp-2", SECONDARY)}>
      {late > 0 && <span className="text-[var(--caution)]">{plural(late, "day")} late · </span>}
      {statusLine(doc, today, me)}
    </span>
  )
}

/* ------------------------------------------------------------- Runway */

const RUNWAY_BEFORE = 7
const RUNWAY_AFTER = 14
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

function addDays(iso: string, count: number) {
  return new Date(Date.parse(`${iso}T12:00:00Z`) + count * DAY).toISOString().slice(0, 10)
}

/**
 * Every open document pinned to its due date on a three-week track, with today
 * as a rule and the late stretch drawn in caution. Pins and rows light each
 * other up; pressing a pin selects the document in the table below.
 */
function Runway({
  documents,
  today,
  shown,
  selected,
  spot,
  onSpot,
  onPick,
}: {
  documents: DocumentRow[]
  today: string
  shown: Set<string>
  selected: Set<string>
  spot: string | null
  onSpot: (id: string | null) => void
  onPick: (doc: DocumentRow) => void
}) {
  const scroller = React.useRef<HTMLDivElement>(null)
  const axis = React.useRef<HTMLDivElement>(null)

  const [expanded, setExpanded] = React.useState(true)
  const [edges, setEdges] = React.useState({ first: true, last: true })
  const measure = React.useCallback(() => {
    const box = scroller.current
    if (!box) return
    const first = box.scrollLeft < 2
    const last = box.scrollLeft + box.clientWidth >= box.scrollWidth - 2
    setEdges((old) => (old.first === first && old.last === last ? old : { first, last }))
  }, [])

  const move = React.useCallback(
    (target: "today" | "earlier" | "later", instant = false) => {
      const box = scroller.current
      const track = axis.current
      if (!box || !track) return
      const bounds = track.getBoundingClientRect()
      const origin = bounds.left - box.getBoundingClientRect().left + box.scrollLeft
      const todayX = origin + (RUNWAY_BEFORE / (RUNWAY_BEFORE + RUNWAY_AFTER)) * bounds.width
      const delta = Math.max(1, box.clientWidth - 80)
      const left =
        target === "today"
          ? todayX - box.clientWidth / 2
          : box.scrollLeft + (target === "earlier" ? -delta : delta)
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      box.scrollTo({ left, behavior: instant || reduce ? "instant" : "smooth" })
      if (instant || reduce) measure()
    },
    [measure]
  )

  React.useEffect(() => {
    const box = scroller.current
    if (!box) return
    let overflow = false
    const observer = new ResizeObserver(() => {
      const canScroll = box.scrollWidth > box.clientWidth
      if (canScroll && !overflow) move("today", true)
      overflow = canScroll
      measure()
    })
    observer.observe(box)
    if (box.firstElementChild) observer.observe(box.firstElementChild)
    return () => observer.disconnect()
  }, [measure, move, today])

  const start = addDays(today, -RUNWAY_BEFORE)
  const span = RUNWAY_BEFORE + RUNWAY_AFTER
  const open = documents
    .filter((doc) => doc.due && doc.stage !== "Signed")
    .sort((a, b) => (a.due ?? "").localeCompare(b.due ?? "") || a.name.localeCompare(b.name))
  const onTrack = open.filter((doc) => {
    const at = days(start, doc.due!)
    return at >= 0 && at <= span
  })
  const later = open.filter((doc) => days(start, doc.due!) > span)
  const earlier = open.filter((doc) => days(start, doc.due!) < 0)

  // Pins a day apart share a lane; closer ones stack upwards.
  const lanes: number[] = []
  const placed = onTrack.map((doc) => {
    const at = days(start, doc.due!)
    let lane = lanes.findIndex((last) => at - last >= 2)
    if (lane === -1) lane = lanes.length
    lanes[lane] = at
    return { doc, at, lane }
  })
  const laneCount = Math.max(1, lanes.length, earlier.length, later.length)
  const highlighted = open.find((doc) => doc.id === spot)

  const late = open.filter((doc) => lateBy(doc, today) > 0)
  const firstLate = late.reduce((min, doc) => Math.min(min, days(start, doc.due!)), RUNWAY_BEFORE)
  const thisWeek = open.filter((doc) => {
    const left = days(today, doc.due!)
    return left >= 0 && left < 7 && !isDone(doc)
  }).length

  const x = (at: number) => `${(at / span) * 100}%`
  const LANE = 34

  const pin = (doc: DocumentRow, className?: string, style?: React.CSSProperties, dated = false) => {
    const isLate = lateBy(doc, today) > 0
    const picked = selected.has(doc.id)
    const lit = spot === doc.id
    const faded = !shown.has(doc.id)
    return (
      <button
        key={doc.id}
        type="button"
        aria-pressed={picked}
        aria-label={`${doc.name}, ${doc.stage}, due ${shortDate(doc.due!)}${isLate ? `, ${plural(lateBy(doc, today), "day")} late` : ""}`}
        onClick={() => onPick(doc)}
        onMouseEnter={() => onSpot(doc.id)}
        onMouseLeave={() => onSpot(null)}
        onFocus={() => onSpot(doc.id)}
        onBlur={() => onSpot(null)}
        style={style}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] ps-1.5 pe-2 text-[13px] leading-4 font-medium whitespace-nowrap outline-none motion-safe:transition-[background-color,color,box-shadow,opacity] motion-safe:duration-150 focus-visible:[outline:var(--hui-focus-ring)]",
          picked
            ? "bg-[var(--hui-color-background-accent-emphasis)] text-[var(--hui-color-foreground-accent-emphasis)]"
            : lit
              ? "bg-[var(--hui-color-background-base-primary)] shadow-[var(--float)]"
              : "bg-[var(--hui-color-background-base-primary)] shadow-[var(--card)]",
          !picked && isLate && "text-[var(--caution)]",
          faded && !picked && !lit && "opacity-40",
          className
        )}
      >
        <StageIcon
          stage={doc.stage}
          className={cn("size-3", picked && "[&_*]:[stroke:currentColor] [&_path]:[fill:currentColor]")}
        />
        {doc.kind}
        {/* On the runway the stem already points at the day; only pins parked off the ends carry a date. */}
        {dated && (
          <span
            className={cn(
              "font-normal tabular-nums",
              picked ? "opacity-80" : isLate ? "" : "text-[var(--hui-color-foreground-base-secondary)]"
            )}
          >
            {shortDate(doc.due!)}
          </span>
        )}
      </button>
    )
  }

  // Documents due outside the three weeks wait at either end, level with the first lane.
  const aside = (docs: DocumentRow[], label: string) => (
    <div className="flex shrink-0 flex-col items-start">
      <div
        className="flex flex-col items-start justify-end gap-1.5 pb-3.5"
        style={{ height: laneCount * LANE + 14 }}
      >
        {docs.map((doc) => pin(doc, undefined, undefined, true))}
      </div>
      <div className="h-1.5" />
      <span className="mt-2 text-[12px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
        {label}
      </span>
    </div>
  )

  const ticks = Array.from({ length: span + 1 }, (_, at) => {
    const iso = addDays(start, at)
    const date = new Date(`${iso}T12:00:00Z`)
    return { at, iso, day: date.getUTCDate(), weekday: date.getUTCDay(), month: date.getUTCMonth() }
  })

  return (
    <div className="mt-5 rounded-[16px] border border-[var(--line)] bg-gradient-to-b from-[var(--neutral)] to-[var(--surface)] px-3 py-3 sm:mt-6 sm:px-5 sm:py-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-2 rounded-md text-sm font-medium focus-visible:[outline:var(--hui-focus-ring)]"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <CalendarDays aria-hidden="true" className="size-4 text-[var(--ink-blue)]" />
          Due dates
          <ChevronDownIcon
            aria-hidden="true"
            className={cn("size-3.5 motion-safe:transition-transform", !expanded && "-rotate-90")}
          />
        </button>
        <p className={cn(SECONDARY, "min-w-0 flex-1 basis-40 truncate max-md:order-last")}>
          {highlighted && expanded ? (
            <span className="font-medium text-[var(--ink-blue)]">
              {highlighted.name} · {shortDate(highlighted.due!)}
            </span>
          ) : (
            <>
              {late.length > 0 && (
                <span className="font-medium text-[var(--caution)]">{late.length} late · </span>
              )}
              {thisWeek} due in the next 7 days
            </>
          )}
        </p>
        {expanded && (!edges.first || !edges.last) && (
          <div className="flex items-center gap-1" role="group" aria-label="Browse due dates">
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Earlier dates"
              disabled={edges.first}
              onClick={() => move("earlier")}
            >
              <ChevronLeftIcon aria-hidden="true" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => move("today")}>
              Today
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Later dates"
              disabled={edges.last}
              onClick={() => move("later")}
            >
              <ChevronRightIcon aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>

      <div
        dir="ltr"
        hidden={!expanded}
        ref={scroller}
        onScroll={measure}
        data-slot="due-dates"
        className={cn(
          "-mx-3 mt-3 overflow-x-auto px-3 pt-1 [scrollbar-width:none] sm:-mx-2 sm:px-2",
          !edges.first &&
            !edges.last &&
            "[mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)]"
        )}
      >
        <div className="flex min-w-[960px] items-end gap-4 md:min-w-[880px]">
          {earlier.length > 0 && aside(earlier, "Earlier")}
          <div className="relative min-w-0 flex-1 px-8">
            {/* Pins and their stems */}
            <div className="relative" style={{ height: laneCount * LANE + 14 }}>
              {placed.map(({ doc, at, lane }) => {
                const lit = spot === doc.id || selected.has(doc.id)
                return (
                  <React.Fragment key={doc.id}>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute bottom-0 w-px -translate-x-1/2 motion-safe:transition-colors",
                        lit ? "bg-[var(--hui-color-foreground-base-primary)]" : "bg-[var(--rule)]"
                      )}
                      style={{ left: x(at), height: lane * LANE + 14 }}
                    />
                    {pin(doc, "absolute -translate-x-1/2", { left: x(at), bottom: lane * LANE + 14 })}
                  </React.Fragment>
                )
              })}
            </div>
            {/* The axis, with the late stretch in caution and a dot per due date */}
            <div ref={axis} data-first-late={firstLate} className="relative h-1 rounded-full bg-[var(--line)]">
              {late.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 rounded-full bg-[var(--caution)] opacity-30"
                  style={{ left: x(firstLate), width: `${((RUNWAY_BEFORE - firstLate) / span) * 100}%` }}
                />
              )}
              {placed.map(({ doc, at }) => (
                <span
                  key={doc.id}
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1/2 size-2 -translate-1/2 rounded-full ring-2 ring-[var(--hui-color-background-base-primary)]",
                    lateBy(doc, today) > 0
                      ? "bg-[var(--caution)]"
                      : selected.has(doc.id)
                        ? "bg-[var(--hui-color-background-accent-emphasis)]"
                        : "bg-[var(--hui-color-foreground-base-primary)]"
                  )}
                  style={{ left: x(at) }}
                />
              ))}
              <span
                aria-hidden="true"
                className="absolute -top-2 -bottom-2 w-0.5 -translate-x-1/2 rounded-full bg-[var(--ink-blue)]"
                style={{ left: x(RUNWAY_BEFORE) }}
              />
            </div>
            {/* Day numbers; Mondays carry the month, today is named */}
            <div aria-hidden="true" className="relative mt-2 h-5 text-[12px] leading-5 tabular-nums">
              {ticks.map((tick) => {
                const isToday = tick.at === RUNWAY_BEFORE
                const monday = tick.weekday === 1
                return (
                  <span
                    key={tick.iso}
                    className={cn(
                      "absolute -translate-x-1/2 whitespace-nowrap",
                      isToday
                        ? "rounded-md bg-[var(--soft-blue)] px-1.5 font-medium text-[var(--ink-blue)]"
                        : monday
                          ? "text-[var(--hui-color-foreground-base-primary)]"
                          : "text-[var(--hui-color-foreground-base-secondary)]",
                      // Neighbours of today and of Mondays give way to the longer label.
                      !isToday && Math.abs(tick.at - RUNWAY_BEFORE) === 1 && "invisible"
                    )}
                    style={{ left: x(tick.at) }}
                  >
                    {isToday ? "Today" : monday ? `${tick.day} ${MONTHS[tick.month]}` : tick.day}
                  </span>
                )
              })}
            </div>
          </div>
          {later.length > 0 && aside(later, "Later")}
        </div>
      </div>
    </div>
  )
}

/* Buttons on the dark selection bar. */
const BAR_BUTTON =
  "text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] not-disabled:active:bg-[var(--bar-hover)] data-popup-open:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"

/* Filters become icon buttons on narrow screens. */
const GHOST =
  "gap-1.5 px-3 text-[13px] font-medium max-sm:size-9 max-sm:px-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)]"

const VIEWS: { id: View; label: string; short: string }[] = [
  { id: "all", label: "All", short: "All" },
  { id: "mine", label: "Waiting on me", short: "Mine" },
  { id: "overdue", label: "Overdue", short: "Overdue" },
  { id: "signed", label: "Signed", short: "Signed" },
]

const SORTS: { key: SortKey; label: string; dir: "asc" | "desc" }[] = [
  { key: "due", label: "Due date", dir: "asc" },
  { key: "updated", label: "Last updated", dir: "desc" },
  { key: "progress", label: "Approvals", dir: "asc" },
  { key: "name", label: "Name", dir: "asc" },
]

const EMPTY: Record<View, { title: string; body: string }> = {
  all: { title: "No documents yet", body: "New drafts and anything sent to Harrow Legal land here." },
  mine: {
    title: "Nothing is waiting on you",
    body: "When it is your turn to approve, the document shows up here.",
  },
  overdue: { title: "Nothing is overdue", body: "Every open document is still inside its due date." },
  signed: { title: "Nothing signed yet", body: "Signed documents collect here once everyone has approved." },
}

interface Notice {
  text: string
  /** The rows and selection before the change, when it can be undone. */
  previous?: { documents: DocumentRow[]; selected: Set<string> }
}

function CreateDraft({
  people,
  kinds,
  me,
  today,
  onCreate,
}: {
  people: Person[]
  kinds: string[]
  me: string
  today: string
  onCreate: (row: DocumentRow) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [kind, setKind] = React.useState(kinds.includes("MSA") ? "MSA" : (kinds[0] ?? "PDF"))
  const select =
    "h-10 min-w-0 w-full cursor-pointer rounded-[10px] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] px-3 text-sm font-normal focus-visible:[outline:var(--hui-focus-ring)]"

  function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return
    const data = new FormData(event.currentTarget)
    const reviewer = String(data.get("reviewer") ?? "")
    onCreate({
      id: crypto.randomUUID(),
      name: name.trim(),
      owner: me,
      kind,
      stage: "Draft",
      updated: today,
      due: String(data.get("due") ?? "") || undefined,
      approvals: reviewer ? [{ name: reviewer, state: "queued" }] : [],
    })
    setName("")
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="accent" className="max-sm:px-3" />}>
        <PlusIcon aria-hidden="true" />
        New document
      </DialogTrigger>
      <DialogPopup className="sm:max-w-[28rem]">
        <DialogHeader>
          <DialogTitle>New document</DialogTitle>
          <DialogDescription>Save a draft before asking for approval.</DialogDescription>
        </DialogHeader>
        <form className="grid min-w-0 gap-4 px-5 pt-4 pb-5 text-sm font-medium" onSubmit={create}>
          <div className="flex min-w-0 items-center gap-3 rounded-xl bg-[var(--hui-color-background-base-secondary)] p-4">
            <DocMark kind={kind} />
            <div className="min-w-0">
              <p className="truncate">{name.trim() || "Untitled document"}</p>
              <p className={SECONDARY}>Draft · {me}</p>
            </div>
          </div>
          <label className="grid gap-1.5">
            Document name
            <Input
              required
              maxLength={160}
              placeholder="e.g. Partner agreement"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-[2fr_3fr] gap-3">
            <label className="grid min-w-0 gap-1.5">
              Type
              <select className={select} value={kind} onChange={(e) => setKind(e.target.value)}>
                {(kinds.length ? kinds : ["PDF", "MSA", "NDA", "SOW"]).map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="grid min-w-0 gap-1.5">
              Due date
              <Input className="h-10 min-w-0" type="date" name="due" min={today} />
            </label>
          </div>
          <label className="grid gap-1.5">
            First approver
            <select
              className={select}
              name="reviewer"
              defaultValue={people.find((person) => person.name !== me)?.name ?? ""}
            >
              <option value="">Choose later</option>
              {people.map(({ name }) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" variant="accent" disabled={!name.trim()}>
              Save draft
            </Button>
          </div>
        </form>
      </DialogPopup>
    </Dialog>
  )
}

/* ---------------------------------------------------------------- Block */

export function DataDocumentsTable({
  documents: initialDocuments = DOCUMENTS,
  people = PEOPLE,
  me = "Ines Duarte",
  today = "2026-12-07",
  defaultCollapsed = ["Signed"],
  onNewDocument,
  documentLinks,
  onDocumentsChange,
  navigation,
  className,
}: DataDocumentsTableProps) {
  const titleId = React.useId()
  const [documents, setDocuments] = React.useState(initialDocuments)
  const [view, setView] = React.useState<View>("all")
  const [query, setQuery] = React.useState("")
  const [kind, setKind] = React.useState("any")
  const [sort, setSort] = React.useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "due", dir: "asc" })
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set())
  const [collapsed, setCollapsed] = React.useState<Set<string>>(
    () => new Set(defaultCollapsed.map((stage) => `all:${stage}`))
  )
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const [spot, setSpot] = React.useState<string | null>(null)
  const anchor = React.useRef<string | null>(null)

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])

  const inView = React.useCallback(
    (doc: DocumentRow, which: View) => {
      if (which === "mine") return waitingOn(doc)?.name === me
      if (which === "overdue") return lateBy(doc, today) > 0
      if (which === "signed") return doc.stage === "Signed"
      return true
    },
    [me, today]
  )

  const counts = React.useMemo(() => {
    const result = {} as Record<View, number>
    for (const item of VIEWS) result[item.id] = documents.filter((doc) => inView(doc, item.id)).length
    return result
  }, [documents, inView])

  const kinds = React.useMemo(() => [...new Set(documents.map((doc) => doc.kind))].sort(), [documents])

  const groups = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    const rows = documents.filter(
      (doc) =>
        inView(doc, view) &&
        (kind === "any" || doc.kind === kind) &&
        (q === "" ||
          doc.name.toLowerCase().includes(q) ||
          doc.owner.toLowerCase().includes(q) ||
          doc.approvals.some((approval) => approval.name.toLowerCase().includes(q)))
    )
    rows.sort((a, b) => compare(a, b, sort.key) * (sort.dir === "asc" ? 1 : -1) || a.name.localeCompare(b.name))
    return STAGES.map((stage) => ({
      stage,
      key: `${view}:${stage}`,
      rows: rows.filter((doc) => doc.stage === stage),
    })).filter((group) => group.rows.length > 0)
  }, [documents, inView, view, kind, query, sort])

  // Rows a person can reach, top to bottom, for ranges and the arrow keys.
  const order = React.useMemo(
    () => groups.flatMap((group) => (collapsed.has(group.key) ? [] : group.rows.map((doc) => doc.id))),
    [groups, collapsed]
  )
  const shownCount = groups.reduce((sum, group) => sum + group.rows.length, 0)
  const shown = React.useMemo(
    () => new Set(groups.flatMap((group) => group.rows.map((doc) => doc.id))),
    [groups]
  )

  const count = selected.size
  const selecting = count > 0

  // Notices clear themselves; the undo stays a keypress away until then.
  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 7000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function commit(next: DocumentRow[], text: string) {
    setNotice({ text, previous: { documents, selected } })
    setDocuments(next)
    setSelected(new Set())
    anchor.current = null
    onDocumentsChange?.(next)
  }

  const undo = React.useCallback(() => {
    if (!notice?.previous) return
    setDocuments(notice.previous.documents)
    setSelected(notice.previous.selected)
    onDocumentsChange?.(notice.previous.documents)
    setNotice({ text: "Undone." })
  }, [notice, onDocumentsChange])

  React.useEffect(() => {
    if (!notice?.previous) return
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, [contenteditable=true]")) return
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === "z") {
        event.preventDefault()
        undo()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [notice, undo])

  /* Selection */

  function toggle(id: string, range: boolean) {
    const turnOn = !selected.has(id)
    setSelected((current) => {
      const next = new Set(current)
      const from = anchor.current ? order.indexOf(anchor.current) : -1
      const to = order.indexOf(id)
      if (range && from !== -1 && to !== -1) {
        const [start, end] = from < to ? [from, to] : [to, from]
        for (const rowId of order.slice(start, end + 1)) {
          if (turnOn) next.add(rowId)
          else next.delete(rowId)
        }
        return next
      }
      if (turnOn) next.add(id)
      else next.delete(id)
      return next
    })
    anchor.current = id
  }

  function setMany(ids: string[], on: boolean) {
    setSelected((current) => {
      const next = new Set(current)
      for (const id of ids) {
        if (on) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  function clear() {
    setSelected(new Set())
    anchor.current = null
  }

  function focusRow(container: HTMLElement, id: string) {
    container.querySelector<HTMLElement>(`[data-row="${id}"] [data-slot=checkbox]`)?.focus()
  }

  // Up and down (or j and k) move between rows; Shift brings rows along,
  // x selects the focused row, Escape lets go of the selection.
  function onListKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    const target = event.target as HTMLElement
    if (target.closest("[role=menu], input")) return
    if (event.key === "Escape" && selecting) {
      event.preventDefault()
      clear()
      return
    }
    const row = target.closest<HTMLElement>("[data-row]")
    const id = row?.dataset.row
    if (!id) return
    const index = order.indexOf(id)
    const down = event.key === "ArrowDown" || event.key === "j"
    const up = event.key === "ArrowUp" || event.key === "k"
    if (down || up) {
      const next = order[index + (down ? 1 : -1)]
      if (!next) return
      event.preventDefault()
      if (event.shiftKey) {
        setMany([id, next], true)
        anchor.current = next
      }
      focusRow(event.currentTarget, next)
    } else if (event.key === "x") {
      event.preventDefault()
      toggle(id, event.shiftKey)
    }
  }

  function documentName(doc: DocumentRow) {
    const href = documentLinks?.[doc.id]
    return href ? (
      <a
        href={href}
        className="rounded-sm text-[var(--ink-blue)] underline-offset-4 hover:underline focus-visible:[outline:var(--hui-focus-ring)]"
      >
        {doc.name}
      </a>
    ) : (
      doc.name
    )
  }

  function onRowClick(event: React.MouseEvent, id: string) {
    const target = event.target as HTMLElement
    if (target.closest("button, a, input, [role=checkbox], [role=menuitem], [data-actions]")) return
    toggle(id, event.shiftKey)
  }

  /* Actions, for the selection or for one row */

  function moveTo(ids: Set<string>, stage: Stage) {
    const moving = documents.filter((doc) => ids.has(doc.id) && doc.stage !== stage)
    if (moving.length === 0) {
      setNotice({ text: `Already in ${stage}.` })
      return
    }
    commit(
      documents.map((doc) => (ids.has(doc.id) && doc.stage !== stage ? restage(doc, stage, today) : doc)),
      `${moving.length === 1 ? `“${moving[0].name}”` : plural(moving.length, "document")} moved to ${stage}.`
    )
  }

  function remind(ids: Set<string>) {
    const names: string[] = []
    const next = documents.map((doc) => {
      const waiting = ids.has(doc.id) ? waitingOn(doc) : undefined
      if (!waiting || waiting.name === me) return doc
      if (!names.includes(first(waiting.name))) names.push(first(waiting.name))
      return { ...doc, reminded: true }
    })
    if (names.length === 0) {
      setNotice({ text: "No one else is holding these up." })
      return
    }
    commit(next, `Reminded ${list(names)}.`)
  }

  function assign(ids: Set<string>, person: string) {
    let added = 0
    const next = documents.map((doc) => {
      if (!ids.has(doc.id) || doc.approvals.some((approval) => approval.name === person)) return doc
      added += 1
      const state: ApprovalState = doc.stage === "In review" && !waitingOn(doc) ? "waiting" : "queued"
      return { ...doc, approvals: [...doc.approvals, { name: person, state, since: today }] }
    })
    if (added === 0) {
      setNotice({ text: `${first(person)} already approves ${ids.size === 1 ? "this one" : "all of these"}.` })
      return
    }
    commit(next, `Added ${first(person)} as an approver on ${plural(added, "document")}.`)
  }

  function archive(ids: Set<string>) {
    const gone = documents.filter((doc) => ids.has(doc.id))
    commit(
      documents.filter((doc) => !ids.has(doc.id)),
      `Archived ${gone.length === 1 ? `“${gone[0].name}”` : plural(gone.length, "document")}.`
    )
  }

  function sortBy(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: SORTS.find((item) => item.key === key)?.dir ?? "asc" }
    )
  }

  function toggleGroup(key: string) {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  // A pin on the runway selects its row, bringing it into view if a filter or a fold hid it.
  function pick(doc: DocumentRow) {
    let nextView = view
    if (!shown.has(doc.id)) {
      nextView = "all"
      setView("all")
      setQuery("")
      setKind("any")
    }
    setCollapsed((current) => {
      const next = new Set(current)
      next.delete(`${nextView}:${doc.stage}`)
      return next
    })
    toggle(doc.id, false)
  }

  function changeView(next: View) {
    setView(next)
    clear()
  }

  /* Rendering helpers */

  const sortLabel = SORTS.find((item) => item.key === sort.key)?.label ?? "Due date"

  const stageMenu = (ids: Set<string>) =>
    STAGES.map((stage) => (
      <DropdownMenuItem key={stage} onClick={() => moveTo(ids, stage)}>
        <StageIcon stage={stage} />
        {stage}
      </DropdownMenuItem>
    ))

  const peopleMenu = (ids: Set<string>) =>
    people.map((person) => (
      <DropdownMenuItem key={person.name} onClick={() => assign(ids, person.name)}>
        <Avatar aria-hidden="true" color={person.color} size="3" className="[--fallback-font-size:10px]">
          <AvatarFallback>{initials(person.name)}</AvatarFallback>
          <BlockPortrait name={person.name} />
        </Avatar>
        {person.name}
        {person.name === me && <span className="text-[var(--hui-color-foreground-base-secondary)]">(you)</span>}
      </DropdownMenuItem>
    ))

  const rowCheck = (doc: DocumentRow, className?: string) => (
    <Checkbox
      size="small"
      aria-label={`Select ${doc.name}`}
      checked={selected.has(doc.id)}
      className={className}
      // Shift-click selects a range; stop the browser selecting text as well.
      onMouseDown={(event) => {
        if (event.shiftKey) event.preventDefault()
      }}
      onCheckedChange={(_checked, details) => {
        const event = details.event as Partial<MouseEvent> | undefined
        toggle(doc.id, Boolean(event?.shiftKey))
      }}
    />
  )

  const sortHeader = (key: SortKey, label: string, className?: string) => {
    const active = sort.key === key
    const Icon = sort.dir === "asc" ? ArrowUpIcon : ArrowDownIcon
    return (
      <TableHead
        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}
        className={cn("h-9 border-0 bg-transparent px-0 py-0 font-normal", className)}
      >
        <button
          type="button"
          onClick={() => sortBy(key)}
          className={cn(
            "-mx-1.5 inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] px-1.5 text-[13px] leading-5 outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]",
            active
              ? "text-[var(--hui-color-foreground-base-primary)]"
              : "text-[var(--hui-color-foreground-base-secondary)]"
          )}
        >
          {label}
          <Icon aria-hidden="true" className={cn("size-3.5", !active && "invisible")} />
        </button>
      </TableHead>
    )
  }

  const visibleIds = order
  const allVisibleChecked = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id))
  const someVisibleChecked = !allVisibleChecked && visibleIds.some((id) => selected.has(id))

  // Keep selection available without a hover gesture.
  const reveal = cn(
    "motion-safe:transition-opacity focus-visible:opacity-100 data-checked:opacity-100 data-indeterminate:opacity-100 pointer-coarse:opacity-100",
    !selecting && "opacity-70"
  )

  function renderEmpty() {
    const searching = query.trim() !== "" || kind !== "any"
    const empty = EMPTY[view]
    return (
      <div className="flex flex-col items-center gap-1 py-20 text-center">
        <div aria-hidden="true" className="mb-4 flex items-end -space-x-2">
          <DocMark kind="" className="-rotate-6 opacity-60" />
          <DocMark kind="" className="z-1" />
          <DocMark kind="" className="rotate-6 opacity-60" />
        </div>
        <p className="text-sm leading-5 font-medium">
          {searching ? `Nothing matches “${query.trim() || kind}”` : empty.title}
        </p>
        <p className={SECONDARY}>
          {searching
            ? `in ${VIEWS.find((item) => item.id === view)?.label.toLowerCase()} documents.`
            : empty.body}
        </p>
        {searching && (
          <Button
            variant="link"
            size="sm"
            className="mt-2"
            onClick={() => {
              setQuery("")
              setKind("any")
            }}
          >
            Clear search
          </Button>
        )}
      </div>
    )
  }

  function rowActions(doc: DocumentRow) {
    const waiting = waitingOn(doc)
    const ids = new Set([doc.id])
    return (
      <div data-actions="" className="flex items-center justify-end gap-0.5">
        {waiting && waiting.name !== me && !doc.reminded && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Remind ${waiting.name} about ${doc.name}`}
            className="text-[var(--hui-color-foreground-base-secondary)]"
            onClick={() => remind(ids)}
          >
            <BellIcon aria-hidden="true" />
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`More for ${doc.name}`}
                className="text-[var(--hui-color-foreground-base-secondary)]"
              />
            }
          >
            <EllipsisIcon aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>{stageMenu(ids)}</DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Add an approver</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>{peopleMenu(ids)}</DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => archive(ids)}>
              <ArchiveIcon aria-hidden="true" />
              Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    )
  }

  // Keyboard focus rings the row's wash: each cell draws its share of the ring.
  const RING_MID = "shadow-[inset_0_1.5px_0_var(--ring),inset_0_-1.5px_0_var(--ring)]"
  // Cells paint the row so the wash can round its ends.
  const CELL =
    "border-0 bg-[var(--row)] px-0 py-0 text-[13px] leading-5 text-[var(--hui-color-foreground-base-primary)]"

  function renderTable() {
    return (
      <div
        className="overflow-hidden rounded-[16px] border border-[var(--line)] max-sm:hidden"
        onKeyDown={onListKeyDown}
      >
        <Table
          aria-labelledby={titleId}
          containerClassName="overflow-visible"
          className="table-fixed border-separate border-spacing-0"
        >
          <TableHeader className="static bg-transparent">
            <TableRow className="bg-transparent">
              <TableHead className="h-11 w-10 border-0 bg-transparent py-0 ps-4 pe-0">
                <Checkbox
                  size="small"
                  aria-label="Select every shown document"
                  checked={allVisibleChecked}
                  indeterminate={someVisibleChecked}
                  className={reveal}
                  onCheckedChange={(checked) => setMany(visibleIds, checked)}
                />
              </TableHead>
              {sortHeader("name", "Document", "w-auto ps-[52px]")}
              {sortHeader("progress", "Approvals", "w-40")}
              {sortHeader("due", "Due", "w-24")}
              {sortHeader("updated", "Updated", "w-28 max-lg:hidden")}
              <TableHead className="w-[84px] border-0 bg-transparent p-0">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          {groups.map((group) => {
            const open = !collapsed.has(group.key)
            const ids = group.rows.map((doc) => doc.id)
            const all = ids.every((id) => selected.has(id))
            const some = !all && ids.some((id) => selected.has(id))
            return (
              <TableBody key={group.key} className="group/body">
                <TableRow className="group/head bg-transparent in-data-[slot=table-body]:hover:bg-transparent">
                  <TableCell className="border-0 bg-[var(--neutral)] py-0 ps-4 pe-0 align-middle">
                    <Checkbox
                      size="small"
                      aria-label={`Select every document in ${group.stage}`}
                      checked={all}
                      indeterminate={some}
                      className={cn(reveal, "group-hover/head:opacity-100")}
                      onCheckedChange={(checked) => setMany(ids, checked)}
                    />
                  </TableCell>
                  <TableHead scope="rowgroup" colSpan={5} className="border-0 bg-[var(--neutral)] p-0">
                    <div className="flex h-9 items-center ps-1.5">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => toggleGroup(group.key)}
                        className="inline-flex h-7 cursor-pointer items-center gap-2 rounded-[8px] ps-1.5 pe-2 text-[13px] leading-5 font-medium text-[var(--hui-color-foreground-base-primary)] outline-none focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        <ChevronDownIcon
                          aria-hidden="true"
                          className={cn(
                            "size-3.5 text-[var(--hui-color-foreground-base-secondary)] motion-safe:transition-transform",
                            !open && "-rotate-90"
                          )}
                        />
                        <StageIcon stage={group.stage} />
                        {group.stage}
                        <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                          {group.rows.length}
                        </span>
                      </button>
                    </div>
                  </TableHead>
                </TableRow>
                {open &&
                  group.rows.map((doc) => {
                    const isSelected = selected.has(doc.id)
                    return (
                      <TableRow
                        key={doc.id}
                        data-row={doc.id}
                        data-state={isSelected ? "selected" : undefined}
                        onClick={(event) => onRowClick(event, doc.id)}
                        onMouseEnter={() => setSpot(doc.id)}
                        onMouseLeave={() => setSpot(null)}
                        onMouseDown={(event) => {
                          if (event.shiftKey) event.preventDefault()
                        }}
                        className={cn(
                          // Keyboard focus rings the whole row's wash, not the checkbox or the list.
                          "group/row cursor-pointer bg-transparent [--ring:transparent] [--row:var(--hui-color-background-base-primary)] has-[[data-slot=checkbox]:focus-visible]:[--ring:var(--hui-color-background-accent-emphasis)] has-[[data-slot=checkbox]:focus-visible]:[--row:var(--hover)] in-data-[slot=table-body]:hover:bg-transparent data-[state=selected]:bg-transparent data-[state=selected]:hover:bg-transparent",
                          isSelected
                            ? "[--row:var(--picked)]"
                            : spot === doc.id
                              ? "[--row:var(--hover)]"
                              : "hover:[--row:var(--hover)]"
                        )}
                      >
                        <TableCell className={cn(CELL, "ps-4")}>
                          {rowCheck(
                            doc,
                            cn(reveal, "group-hover/row:opacity-100 focus-visible:[outline:none]")
                          )}
                        </TableCell>
                        <TableCell
                          className={cn(
                            CELL,
                            "py-3 ps-3 pe-3 shadow-[inset_1.5px_0_0_var(--ring),inset_0_1.5px_0_var(--ring),inset_0_-1.5px_0_var(--ring)]"
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <DocMark kind={doc.kind} signed={doc.stage === "Signed"} />
                            <div className="min-w-0">
                              <span className="block truncate text-sm leading-5 font-medium tracking-[-0.006em]">
                                {documentName(doc)}
                                <span className="sr-only">, {doc.kind}</span>
                              </span>
                              <Status doc={doc} today={today} me={me} />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className={cn(CELL, RING_MID)}>
                          <Approvals approvals={doc.approvals} colors={colors} />
                        </TableCell>
                        <TableCell className={cn(CELL, RING_MID)}>
                          <Due doc={doc} today={today} />
                        </TableCell>
                        <TableCell
                          className={cn(
                            CELL,
                            RING_MID,
                            "text-[var(--hui-color-foreground-base-secondary)] max-lg:hidden"
                          )}
                        >
                          {relative(doc.updated, today)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            CELL,
                            "pe-3 shadow-[inset_-1.5px_0_0_var(--ring),inset_0_1.5px_0_var(--ring),inset_0_-1.5px_0_var(--ring)]"
                          )}
                        >
                          {rowActions(doc)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            )
          })}
        </Table>
      </div>
    )
  }

  function renderList() {
    return (
      <div className="sm:hidden" onKeyDown={onListKeyDown}>
        {groups.map((group) => {
          const open = !collapsed.has(group.key)
          return (
            <section key={group.key} aria-label={group.stage} className="pt-5 first:pt-0">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggleGroup(group.key)}
                className="-mx-2 flex h-9 w-[calc(100%+1rem)] cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--wash)] px-2.5 text-[13px] leading-5 font-medium outline-none focus-visible:[outline:var(--hui-focus-ring)]"
              >
                <StageIcon stage={group.stage} />
                {group.stage}
                <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                  {group.rows.length}
                </span>
                <ChevronDownIcon
                  aria-hidden="true"
                  className={cn(
                    "ms-auto size-4 text-[var(--hui-color-foreground-base-secondary)] motion-safe:transition-transform",
                    !open && "-rotate-90"
                  )}
                />
              </button>
              {open && (
                <ul className="-mx-2 mt-1 flex flex-col">
                  {group.rows.map((doc) => {
                    const isSelected = selected.has(doc.id)
                    return (
                      <li
                        key={doc.id}
                        data-row={doc.id}
                        onClick={(event) => onRowClick(event, doc.id)}
                        onMouseDown={(event) => {
                          if (event.shiftKey) event.preventDefault()
                        }}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-[12px] px-2 py-3 has-[[data-slot=checkbox]:focus-visible]:shadow-[inset_0_0_0_1.5px_var(--hui-color-background-accent-emphasis)]",
                          isSelected
                            ? "[--row:var(--picked)] bg-[var(--picked)]"
                            : spot === doc.id
                              ? "[--row:var(--hover)] bg-[var(--hover)]"
                              : "[--row:var(--hui-color-background-base-primary)]"
                        )}
                      >
                        <span className="group/mark relative shrink-0">
                          <DocMark
                            kind={doc.kind}
                            signed={doc.stage === "Signed"}
                            className={cn(
                              "motion-safe:transition-opacity group-has-[[data-slot=checkbox]:focus-visible]/mark:opacity-0",
                              isSelected && "opacity-0"
                            )}
                          />
                          {rowCheck(
                            doc,
                            cn(
                              "absolute inset-0 m-auto after:absolute after:-inset-3 after:content-[''] focus-visible:[outline:none]",
                              !isSelected && "opacity-0 focus-visible:opacity-100"
                            )
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="relative truncate text-sm leading-5 font-medium tracking-[-0.006em]">
                            {documentName(doc)}
                            <span className="sr-only">, {doc.kind}</span>
                          </p>
                          <Status doc={doc} today={today} me={me} />
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1.5 text-[13px] leading-5">
                          <Due doc={doc} today={today} />
                          <ApprovalTicks approvals={doc.approvals} />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    )
  }

  const announce = selecting ? `${count} selected` : (notice?.text ?? "")

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
          <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
            Documents
          </h2>
          <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
            {plural(documents.filter((doc) => !isDone(doc)).length, "open document")} · {counts.mine} waiting on
            you
          </p>
        </div>
        {onNewDocument ? (
          <Button onClick={onNewDocument} variant="accent">
            <PlusIcon aria-hidden="true" />
            New document
          </Button>
        ) : (
          <CreateDraft
            people={people}
            kinds={kinds}
            me={me}
            today={today}
            onCreate={(draft) => {
              changeView("all")
              setQuery("")
              setKind("any")
              setCollapsed((current) => {
                const next = new Set(current)
                next.delete("all:Draft")
                return next
              })
              commit([draft, ...documents], `Saved ${draft.name} as a draft.`)
            }}
          />
        )}
      </header>

      <Runway
        documents={documents}
        today={today}
        shown={shown}
        selected={selected}
        spot={spot}
        onSpot={setSpot}
        onPick={pick}
      />

      <Tabs value={view} onValueChange={(value) => changeView(value as View)} className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <TabsList
            aria-label="Views"
            className="w-auto max-w-full gap-0.5 overflow-x-auto bg-[var(--neutral)] p-1 [scrollbar-width:none]"
            indicatorClassName="rounded-[8px] bg-[var(--tab)] shadow-[var(--card)]"
          >
            {VIEWS.map((item) => (
              <TabsTab
                key={item.id}
                value={item.id}
                className="h-8 flex-none gap-1.5 rounded-[8px] px-2.5 text-[13px] leading-5 max-sm:px-2 max-[360px]:gap-1 max-[360px]:px-1.5"
              >
                <span className="max-sm:hidden">{item.label}</span>
                <span className="sm:hidden">{item.short}</span>
                <span
                  className={cn(
                    "font-normal tabular-nums",
                    item.id === "overdue" && counts.overdue > 0
                      ? "text-[var(--caution)]"
                      : "text-[var(--hui-color-foreground-base-secondary)]"
                  )}
                >
                  {counts[item.id]}
                </span>
              </TabsTab>
            ))}
          </TabsList>

          <div className="flex min-w-0 items-center gap-2 max-sm:w-full">
            <InputGroup className="h-9 w-52 max-sm:min-w-0 max-sm:flex-1">
              <InputGroupAddon>
                <SearchIcon aria-hidden="true" className="size-3.5" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search documents"
                placeholder="Search documents"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="text-[13px]"
              />
            </InputGroup>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Document type, ${kind === "any" ? "any" : kind}`}
                render={
                  <Button variant="outline" className={cn(GHOST, kind !== "any" && "text-[var(--ink-blue)]")} />
                }
              >
                <ListFilter aria-hidden="true" />
                <span className="max-sm:hidden">{kind === "any" ? "Type" : kind}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Document type</DropdownMenuLabel>
                  <DropdownMenuRadioGroup value={kind} onValueChange={(value) => setKind(String(value))}>
                    <DropdownMenuRadioItem value="any">Any type</DropdownMenuRadioItem>
                    {kinds.map((item) => (
                      <DropdownMenuRadioItem key={item} value={item}>
                        {item}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Sort by ${sortLabel}`}
                render={<Button variant="outline" className={GHOST} />}
              >
                <ArrowUpDown aria-hidden="true" />
                <span className="max-sm:hidden">{sortLabel}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Sort within each stage</DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={sort.key}
                    onValueChange={(value) => {
                      const key = value as SortKey
                      setSort({ key, dir: SORTS.find((item) => item.key === key)?.dir ?? "asc" })
                    }}
                  >
                    {SORTS.map((item) => (
                      <DropdownMenuRadioItem key={item.key} value={item.key}>
                        {item.label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {VIEWS.map((item) => (
          <TabsPanel key={item.id} value={item.id} tabIndex={-1} className="mt-1 focus-visible:[outline:none]">
            {item.id === view &&
              (shownCount === 0 ? (
                renderEmpty()
              ) : (
                <>
                  {renderTable()}
                  {renderList()}
                </>
              ))}
          </TabsPanel>
        ))}
      </Tabs>

      {shownCount > 0 && (
        <p className={cn("mt-6 max-sm:hidden", SECONDARY)}>
          {plural(shownCount, "document")} · Shift-click selects a run · ↑ ↓ to move, X to select, Esc to clear
        </p>
      )}

      <p aria-live="polite" className="sr-only">
        {announce}
      </p>

      {/* The bar floats over the bottom of the list while rows are chosen. */}
      <div className="pointer-events-none sticky bottom-4 z-20 mt-6 flex justify-center sm:bottom-6">
        {selecting ? (
          <div
            role="group"
            aria-label={`${count} selected`}
            className="pointer-events-auto flex max-w-full flex-wrap items-center gap-0.5 rounded-[14px] bg-[var(--bar)] p-1 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200"
          >
            <span className="flex h-8 items-center gap-2 ps-2 pe-1 text-[13px] leading-5 font-medium tabular-nums">
              <span className="flex h-5 min-w-5 items-center justify-center rounded-[6px] bg-[var(--hui-color-background-accent-emphasis)] px-1 text-[13px] text-[var(--hui-color-foreground-accent-emphasis)]">
                {count}
              </span>
              <span className="max-sm:sr-only">selected</span>
            </span>
            <Button
              variant="link"
              size="icon-sm"
              aria-label="Clear selection"
              className={BAR_BUTTON}
              onClick={clear}
            >
              <XIcon aria-hidden="true" />
            </Button>
            <span aria-hidden="true" className="mx-1 h-4 w-px bg-[var(--bar-rule)] max-sm:hidden" />
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="link" size="sm" className={BAR_BUTTON} />}>
                <span className="max-sm:hidden">Move to</span>
                <span className="sm:hidden">Move</span>
                <ChevronDownIcon aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" sideOffset={8} className="min-w-48">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Move {plural(count, "document")} to</DropdownMenuLabel>
                  {stageMenu(selected)}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="link"
              size="sm"
              className={cn(BAR_BUTTON, "max-sm:px-2")}
              onClick={() => remind(selected)}
            >
              <BellIcon aria-hidden="true" className="max-sm:hidden" />
              Remind
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="link" size="sm" className={BAR_BUTTON} />}>
                Assign
                <ChevronDownIcon aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" sideOffset={8} className="min-w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Add an approver</DropdownMenuLabel>
                  {peopleMenu(selected)}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant="link"
              size="sm"
              aria-label="Archive"
              className={cn(BAR_BUTTON, "max-sm:px-2")}
              onClick={() => archive(selected)}
            >
              <ArchiveIcon aria-hidden="true" />
              <span className="max-sm:hidden">Archive</span>
            </Button>
          </div>
        ) : notice ? (
          <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0">
            <span className="min-w-0 [overflow-wrap:anywhere] py-1.5 pe-2 text-[13px] leading-5">
              {notice.text}
            </span>
            {notice.previous && (
              <Button variant="link" size="sm" className={BAR_BUTTON} onClick={undo}>
                <UndoIcon aria-hidden="true" />
                Undo
                <span className="text-[var(--bar-dim)] max-sm:hidden">⌘Z</span>
              </Button>
            )}
            <Button
              variant="link"
              size="icon-sm"
              aria-label="Dismiss"
              className={BAR_BUTTON}
              onClick={() => setNotice(null)}
            >
              <XIcon aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export type { DataDocumentsTableProps, DocumentRow, Approval, ApprovalState, Person, Stage }
