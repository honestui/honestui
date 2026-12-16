"use client"

import * as React from "react"
import {
  ArrowLeft as ArrowLeftIcon,
  CalendarDays,
  ChartColumn,
  Columns3,
  Users,
  Bell,
  Rows3,
  Check as CheckIcon,
  ChevronRight as ChevronRightIcon,
  ChevronsUpDown as ChevronsUpDownIcon,
  CircleCheck as CircleCheckIcon,
  CircleUser as CircleUserIcon,
  CornerUpLeft as CornerUpLeftIcon,
  FileText as FileTextIcon,
  Inbox as InboxIcon,
  Keyboard as KeyboardIcon,
  LogOut as LogOutIcon,
  Menu as MenuIcon,
  PanelLeftClose as PanelLeftCloseIcon,
  PanelLeftOpen as PanelLeftOpenIcon,
  Pin as PinIcon,
  Plus as PlusIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Signature as SignatureIcon,
  Undo2 as UndoIcon,
  X as XIcon,
} from "honestui/icons"

import { RectoMark } from "@/registry/default/blocks/components/recto-mark"
import { Dialog, DialogDescription, DialogHeader, DialogPopup, DialogTitle } from "@/registry/default/ui/dialog"
import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import {
  Command,
  CommandContent,
  CommandDialog,
  CommandDialogContent,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandLabel,
} from "@/registry/default/ui/command"
import {
  Menu,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/default/ui/menu"
import { Sheet, SheetPopup, SheetTitle } from "@/registry/default/ui/sheet"
import { Textarea } from "@/registry/default/ui/textarea"
import { Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger } from "@/registry/default/ui/tooltip"

/* --------------------------------------------------------------- Types */

type Stage = "Draft" | "In review" | "Changes requested" | "Approved" | "Signed"

type ApprovalState = "approved" | "waiting" | "changes" | "queued"

interface ShellApproval {
  name: string
  /** approved, waiting (their turn), changes (they sent it back), queued (not their turn yet). */
  state: ApprovalState
  note?: string
  /** ISO date they were asked or answered. */
  since?: string
}

interface ShellDocument {
  id: string
  name: string
  /** A short type code drawn on the page mark, such as MSA, NDA or SOW. */
  kind: string
  stage: Stage
  owner: string
  /** Approvers in signing order. */
  approvals: ShellApproval[]
  /** ISO date of the last change. */
  updated: string
  /** ISO date the document is due, if it has one. */
  due?: string
  pages?: number
  /** Replaces the generated status line. */
  note?: string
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

interface ShellPerson {
  name: string
  color: AvatarColor
}

interface ShellWorkspace {
  id: string
  name: string
  plan: string
  documents?: ShellDocument[]
}

interface ShellUser {
  name: string
  email: string
  role: string
}

type ShellView = "waiting" | "documents" | "ready" | "signed"

/* ---------------------------------------------------------------- Data */

const STAGES: Stage[] = ["Draft", "In review", "Changes requested", "Approved", "Signed"]

const PEOPLE: ShellPerson[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const DOCUMENTS: ShellDocument[] = [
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

const WORKSPACES: ShellWorkspace[] = [
  { id: "harrow", name: "Harrow Legal", plan: "Team · 14 seats" },
  {
    id: "harrow-sales",
    name: "Harrow Sales",
    plan: "Team · 6 seats",
    documents: DOCUMENTS.filter((doc) => ["ORD", "SOW", "NDA"].includes(doc.kind)),
  },
  { id: "sandbox", name: "Sandbox", plan: "Free", documents: [] },
]

const USER: ShellUser = { name: "Ines Duarte", email: "ines@harrow.co", role: "Legal lead" }

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. */
const TOKENS =
  "[--canvas:#f5f5f6] [--page:#ffffff] [--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--tab:#ffffff] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--side-hover:rgb(0_0_0/0.045)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--page))] dark:[--canvas:#0c0c0d] dark:[--page:#151516] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--tab:#1e1e20] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--bar:#2b2b2e] dark:[--side-hover:rgb(255_255_255/0.05)] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--page))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[-2px]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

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

function when(iso: string, today: string) {
  const ago = days(iso, today)
  if (ago <= 0) return "today"
  if (ago === 1) return "yesterday"
  if (ago < 7) return WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]
  return shortDate(iso)
}

const first = (name: string) => name.split(" ")[0]
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

const isDone = (doc: ShellDocument) => doc.stage === "Approved" || doc.stage === "Signed"
const waitingOn = (doc: ShellDocument) =>
  doc.stage === "In review" ? doc.approvals.find((approval) => approval.state === "waiting") : undefined
const lateBy = (doc: ShellDocument, today: string) =>
  doc.due && !isDone(doc) ? Math.max(0, days(doc.due, today)) : 0
const byDue = (a: ShellDocument, b: ShellDocument) => (a.due ?? "9999").localeCompare(b.due ?? "9999")

function statusLine(doc: ShellDocument, today: string, me: string) {
  const who = (name: string) => (name === me ? "you" : first(name))
  switch (doc.stage) {
    case "Draft":
      return `${doc.owner === me ? "You are" : `${first(doc.owner)} is`} drafting${doc.pages ? ` · ${plural(doc.pages, "page")}` : ""}`
    case "Changes requested": {
      if (doc.note) return doc.note
      const asker = doc.approvals.find((approval) => approval.state === "changes")
      return asker
        ? `${who(asker.name) === "you" ? "You" : first(asker.name)} asked for changes ${when(asker.since ?? today, today)}`
        : "Changes requested"
    }
    case "In review": {
      const waiting = waitingOn(doc)
      return waiting ? `Waiting on ${who(waiting.name)} ${since(waiting.since, today)}` : "With the approvers"
    }
    case "Approved":
      return `All ${doc.approvals.length} approved · ready to send for signature`
    case "Signed":
      return `Signed ${shortDate(doc.updated)}`
  }
}

/** Records a decision and hands the document to the next approver. */
function decide(
  doc: ShellDocument,
  me: string,
  decision: "approve" | "changes",
  today: string,
  note?: string
): ShellDocument {
  if (decision === "changes") {
    return {
      ...doc,
      stage: "Changes requested",
      updated: today,
      note: "You asked for changes today",
      approvals: doc.approvals.map((approval) =>
        approval.name === me ? { ...approval, state: "changes", since: today, note } : approval
      ),
    }
  }
  let handed = false
  const approvals = doc.approvals.map((approval): ShellApproval => {
    if (approval.name === me) return { ...approval, state: "approved", since: today, note }
    if (!handed && approval.state === "queued") {
      handed = true
      return { ...approval, state: "waiting", since: today }
    }
    return approval
  })
  const allDone = approvals.every((approval) => approval.state === "approved")
  return { ...doc, approvals, updated: today, stage: allDone ? "Approved" : doc.stage, note: undefined }
}

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName)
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
            stroke="var(--page)"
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

/** Approvers in order: color once they approved, brighter initials on whoever holds it. */
function Approvals({ approvals, colors }: { approvals: ShellApproval[]; colors: Map<string, AvatarColor> }) {
  const done = approvals.filter((approval) => approval.state === "approved").length
  return (
    <span className="flex items-center gap-2.5">
      {/* Room for three faces, so the count lines up from row to row. */}
      <span aria-hidden="true" className="flex min-w-[82px] items-center gap-[5px]">
        {approvals.map((approval) => (
          <Avatar
            key={approval.name}
            color={approval.state === "approved" ? (colors.get(approval.name) ?? "indigo") : "neutral"}
            size="3"
            className={cn(
              approval.state !== "approved" && "text-[var(--hui-color-foreground-base-secondary)]",
              approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]",
              approval.state === "changes" &&
                "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_1.5px_var(--row,var(--page)),0_0_0_3px_var(--caution)]"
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

function Due({ doc, today }: { doc: ShellDocument; today: string }) {
  if (!doc.due) return <span className="text-[var(--hui-color-foreground-base-secondary)]">–</span>
  const left = days(today, doc.due)
  if (isDone(doc))
    return (
      <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
        {shortDate(doc.due)}
      </span>
    )
  if (left < 0)
    return <span className="font-medium text-[var(--caution)] tabular-nums">{shortDate(doc.due)}</span>
  if (left === 0) return <span className="font-medium">Today</span>
  if (left === 1) return <span className="font-medium">Tomorrow</span>
  return <span className="tabular-nums">{shortDate(doc.due)}</span>
}

/** A tooltip that only speaks while the sidebar is a rail. */
function RailTip({
  label,
  hint,
  show,
  children,
}: {
  label: string
  hint?: string
  show: boolean
  children: React.ReactElement
}) {
  return (
    <Tooltip disabled={!show}>
      <TooltipTrigger render={children} />
      <TooltipPopup
        side="right"
        showArrow={false}
        sideOffset={12}
        className="flex items-center gap-2 text-[13px]"
      >
        {label}
        {hint ? (
          <span className="font-normal text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
            {hint}
          </span>
        ) : null}
      </TooltipPopup>
    </Tooltip>
  )
}

const VIEWS: {
  id: ShellView
  label: string
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>
}[] = [
  { id: "waiting", label: "Waiting on me", icon: InboxIcon },
  { id: "documents", label: "Documents", icon: FileTextIcon },
  { id: "ready", label: "Ready to sign", icon: SignatureIcon },
  { id: "signed", label: "Signed", icon: CircleCheckIcon },
]

interface ShellSidebarProps {
  documents?: ShellDocument[]
  /** People who approve, with the tint of their initials. */
  people?: ShellPerson[]
  /** Workspaces in the switcher. The first is open. */
  workspaces?: ShellWorkspace[]
  /** The signed-in person. Their name decides what is "waiting on me". */
  user?: ShellUser
  /** Document ids pinned under the nav. */
  pinned?: string[]
  /** The date the shell treats as today. */
  today?: string
  /** The page open first: a view, or a document id. */
  defaultPage?: ShellView | (string & {})
  /** Starts folded to the icon rail. */
  defaultFolded?: boolean
  /** Called with a view or document id whenever the page changes. */
  onNavigate?: (page: string) => void
  onWorkspaceChange?: (id: string) => void
  /** Only configured destinations appear in navigation. */
  navigation?: Partial<
    Record<"profile" | "preferences" | "team" | "create" | "signOut" | "board" | "reports" | "inbox", string>
  >
  /** Called after you approve or ask for changes, with the updated document. */
  onDecision?: (document: ShellDocument, decision: "approve" | "changes") => void
  className?: string
}

/* ---------------------------------------------------------------- Block */

export function ShellSidebar({
  documents: initialDocuments = DOCUMENTS,
  people = PEOPLE,
  workspaces = WORKSPACES,
  user = USER,
  pinned: initialPinned = ["msa", "tidewater", "pricing"],
  today = "2026-12-07",
  defaultPage = "waiting",
  defaultFolded = false,
  onNavigate,
  onDecision,
  onWorkspaceChange,
  navigation,
  className,
}: ShellSidebarProps) {
  const titleId = React.useId()
  const sidebarId = React.useId()
  const me = user.name
  const workspaceData = React.useRef(new Map<string, { documents: ShellDocument[]; pinned: string[] }>())
  const [documents, setDocuments] = React.useState(workspaces[0]?.documents ?? initialDocuments)
  const [timeline, setTimeline] = React.useState(true)
  const [shortcuts, setShortcuts] = React.useState(false)
  const [pinned, setPinned] = React.useState(initialPinned)
  const [folded, setFolded] = React.useState(defaultFolded)
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [page, setPage] = React.useState<string>(defaultPage)
  const [from, setFrom] = React.useState<ShellView>("waiting")
  const [workspaceId, setWorkspaceId] = React.useState(workspaces[0]?.id ?? "")
  const [notice, setNotice] = React.useState<{ text: string; previous: ShellDocument[] } | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [highlight, setHighlight] = React.useState<string | null>(null)
  const panel = React.useRef<HTMLElement>(null)

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const workspace = workspaces.find((item) => item.id === workspaceId) ?? workspaces[0]

  const myTurn = React.useMemo(
    () => documents.filter((doc) => waitingOn(doc)?.name === me).sort(byDue),
    [documents, me]
  )
  const comingUp = React.useMemo(
    () =>
      documents
        .filter(
          (doc) =>
            !isDone(doc) &&
            doc.approvals.some((approval) => approval.name === me && approval.state === "queued")
        )
        .sort(byDue),
    [documents, me]
  )
  // What you decided lately, newest first, so a decision has somewhere to land.
  const decided = React.useMemo(
    () =>
      documents
        .filter((doc) =>
          doc.approvals.some(
            (approval) =>
              approval.name === me &&
              approval.state !== "queued" &&
              approval.state !== "waiting" &&
              approval.since &&
              days(approval.since, today) <= 14
          )
        )
        .sort((a, b) => {
          const mine = (doc: ShellDocument) =>
            doc.approvals.find((approval) => approval.name === me)?.since ?? ""
          return mine(b).localeCompare(mine(a))
        })
        .slice(0, 2),
    [documents, me, today]
  )
  const counts: Record<ShellView, number> = {
    waiting: myTurn.length,
    documents: documents.length,
    ready: documents.filter((doc) => doc.stage === "Approved").length,
    signed: documents.filter((doc) => doc.stage === "Signed").length,
  }

  const openDoc = VIEWS.some((view) => view.id === page) ? undefined : documents.find((doc) => doc.id === page)
  const view = (openDoc ? undefined : (page as ShellView)) ?? "waiting"

  function navigate(next: string) {
    if (VIEWS.some((item) => item.id === page)) setFrom(page as ShellView)
    setPage(next)
    setSheetOpen(false)
    onNavigate?.(next)
    panel.current?.scrollTo({ top: 0 })
    const label =
      VIEWS.find((item) => item.id === next)?.label ?? documents.find((doc) => doc.id === next)?.name
    if (label) setAnnouncement(`${label} opened`)
    // Move focus to the new page's title so keyboard and screen reader users land on it.
    requestAnimationFrame(() => document.getElementById(titleId)?.focus({ preventScroll: true }))
  }

  const toggleFold = React.useCallback(() => setFolded((value) => !value), [])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setSearchOpen((open) => !open)
        return
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return
      if (event.key === "?") {
        event.preventDefault()
        setShortcuts(true)
      }
      if (event.key === "[") {
        event.preventDefault()
        toggleFold()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [toggleFold])

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 7000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const makeDecision = (doc: ShellDocument, decision: "approve" | "changes", note?: string) => {
    const next = decide(doc, me, decision, today, note)
    setNotice({
      text: decision === "approve" ? `You approved ${doc.name}` : `You asked for changes on ${doc.name}`,
      previous: documents,
    })
    setDocuments((current) => current.map((item) => (item.id === doc.id ? next : item)))
    onDecision?.(next, decision)
    // Go on to the next thing waiting on you, or back to the list.
    const after = myTurn.find((item) => item.id !== doc.id)
    navigate(after ? after.id : "waiting")
  }

  const togglePin = (id: string) => {
    setPinned((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  const sidebar = (inSheet: boolean) => (
    <SidebarBody
      folded={inSheet ? false : folded}
      inSheet={inSheet}
      counts={counts}
      lateCount={myTurn.filter((doc) => lateBy(doc, today) > 0).length}
      page={openDoc ? openDoc.id : view}
      pinned={pinned
        .map((id) => documents.find((doc) => doc.id === id))
        .filter((doc): doc is ShellDocument => Boolean(doc))}
      workspaces={workspaces}
      workspace={workspace}
      navigation={navigation}
      onShortcuts={() => {
        setSheetOpen(false)
        setShortcuts(true)
      }}
      onWorkspaceChange={(id) => {
        if (workspaceId === id) return
        workspaceData.current.set(workspaceId, { documents, pinned })
        const saved = workspaceData.current.get(id)
        const next = workspaces.find((item) => item.id === id)
        setDocuments(saved?.documents ?? next?.documents ?? (id === workspaces[0]?.id ? initialDocuments : []))
        setPinned(saved?.pinned ?? initialPinned)
        setWorkspaceId(id)
        setNotice(null)
        setHighlight(null)
        navigate("waiting")
        onWorkspaceChange?.(id)
      }}
      user={user}
      colors={colors}
      onSearch={() => {
        setSheetOpen(false)
        setSearchOpen(true)
      }}
      onNavigate={navigate}
      onToggleFold={toggleFold}
      sidebarId={sidebarId}
    />
  )

  return (
    <TooltipProvider delay={250}>
      <div
        className={cn(
          TOKENS,
          "[--soft-blue:#eef4ff] [--ink-blue:#174fc7] dark:[--soft-blue:#1d2a44] dark:[--ink-blue:#98baff]",
          "flex h-svh w-full flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased md:flex-row [--hui-color-background-base-primary:var(--page)]",
          className
        )}
      >
        {/* The sidebar keeps a fixed inner width and the rail clips it, so nothing reflows while it folds. */}
        <div
          id={sidebarId}
          data-folded={folded ? "" : undefined}
          className={cn(
            "relative hidden shrink-0 overflow-clip md:flex",
            "motion-safe:[transition:width_300ms_cubic-bezier(0.22,1,0.36,1)]",
            folded ? "w-[60px]" : "w-[248px]"
          )}
        >
          {sidebar(false)}
        </div>

        {/* Phones: the canvas keeps a slim bar; the sidebar opens as a sheet. */}
        <div className="flex h-14 shrink-0 items-center gap-1 px-2 md:hidden">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <Button
              variant="link"
              size="icon"
              aria-label="Open navigation"
              aria-expanded={sheetOpen}
              onClick={() => setSheetOpen(true)}
              className="text-[var(--hui-color-foreground-base-secondary)]"
            >
              <MenuIcon aria-hidden="true" />
            </Button>
            <SheetPopup
              side="left"
              className={cn(
                TOKENS,
                "[--soft-blue:#eef4ff] [--ink-blue:#174fc7] dark:[--soft-blue:#1d2a44] dark:[--ink-blue:#98baff]",
                "w-[288px] max-w-[85vw] gap-0 bg-[var(--canvas)] p-0 [--hui-color-background-base-primary:var(--page)]"
              )}
            >
              <SheetTitle className="sr-only">{workspace?.name} navigation</SheetTitle>
              {sidebar(true)}
            </SheetPopup>
          </Sheet>
          <RectoMark className="size-5 text-[var(--hui-color-background-accent-emphasis)]" />
          <span className="ms-1.5 min-w-0 flex-1 truncate text-sm leading-5 font-medium tracking-[-0.008em]">
            {workspace?.name}
          </span>
          <Button
            variant="link"
            size="icon"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
            className="text-[var(--hui-color-foreground-base-secondary)]"
          >
            <SearchIcon aria-hidden="true" />
          </Button>
        </div>

        <div className="relative min-h-0 min-w-0 flex-1 px-2 pb-2 md:py-2 md:ps-0">
          <section
            ref={panel}
            aria-labelledby={titleId}
            className="h-full overflow-y-auto overscroll-contain rounded-[18px] bg-[var(--page)] shadow-[var(--card)]"
          >
            <div className="hidden min-h-14 items-center justify-between gap-3 border-b border-[var(--rule)] px-6 py-2 md:flex lg:px-8">
              <div className="flex min-w-0 items-center gap-2 text-[13px]">
                <span className="truncate text-[var(--hui-color-foreground-base-secondary)]">
                  {workspace?.name}
                </span>
                <ChevronRightIcon
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-[var(--hui-color-foreground-base-tertiary)]"
                />
                <span className="truncate font-medium">
                  {openDoc?.name ?? VIEWS.find((item) => item.id === view)?.label}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  aria-label="Keyboard shortcuts"
                  title="Keyboard shortcuts"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setShortcuts(true)}
                >
                  <KeyboardIcon aria-hidden="true" />
                </Button>
                {navigation?.inbox && (
                  <Button
                    aria-label="Notifications"
                    title="Notifications"
                    variant="ghost"
                    size="icon-sm"
                    render={<a href={navigation.inbox} />}
                  >
                    <Bell aria-hidden="true" />
                  </Button>
                )}
              </div>
            </div>
            <div
              className="@container/desk mx-auto w-full max-w-[1100px] px-4 pt-6 pb-8 sm:px-6 lg:px-10 lg:pt-8"
              key={page}
            >
              {openDoc ? (
                <DocumentPage
                  doc={openDoc}
                  me={me}
                  today={today}
                  colors={colors}
                  titleId={titleId}
                  backTo={VIEWS.find((item) => item.id === from) ?? VIEWS[0]}
                  pinned={pinned.includes(openDoc.id)}
                  onBack={() => navigate(from)}
                  onTogglePin={() => togglePin(openDoc.id)}
                  onDecision={(decision, note) => makeDecision(openDoc, decision, note)}
                />
              ) : view === "waiting" ? (
                <ListPage
                  titleId={titleId}
                  title="Waiting on me"
                  subtitle={waitingSummary(myTurn, today)}
                  highlight={highlight}
                  onHighlight={setHighlight}
                  lead={
                    timeline && (
                      <DeskTimeline
                        turn={myTurn}
                        coming={comingUp}
                        me={me}
                        today={today}
                        highlight={highlight}
                        onHighlight={setHighlight}
                        onOpen={navigate}
                      />
                    )
                  }
                  action={
                    myTurn.length > 0 ? (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          className="max-sm:hidden"
                          aria-pressed={timeline}
                          onClick={() => setTimeline(!timeline)}
                        >
                          {timeline ? <Rows3 aria-hidden="true" /> : <CalendarDays aria-hidden="true" />}
                          {timeline ? "List only" : "Show timeline"}
                        </Button>
                        <Button variant="accent" onClick={() => navigate(myTurn[0].id)}>
                          Review next
                          <ChevronRightIcon aria-hidden="true" className="-me-1" />
                        </Button>
                      </div>
                    ) : undefined
                  }
                  groups={[
                    { key: "turn", label: "Your turn", glyph: "In review", rows: myTurn },
                    { key: "next", label: "Coming to you", glyph: "Draft", rows: comingUp },
                    {
                      key: "done",
                      label: "You decided recently",
                      glyph: "Approved",
                      wide: true,
                      rows: decided,
                      status: (doc) => {
                        const mine = doc.approvals.find((approval) => approval.name === me)
                        const verb = mine?.state === "changes" ? "You asked for changes" : "You approved"
                        const now =
                          doc.stage === "Approved"
                            ? "ready to sign"
                            : doc.stage === "Signed"
                              ? `signed ${shortDate(doc.updated)}`
                              : doc.stage === "Changes requested"
                                ? `back with ${doc.owner === me ? "you" : first(doc.owner)}`
                                : statusLine(doc, today, me).replace(/^W/, "w")
                        return `${verb} ${when(mine?.since ?? today, today)} · ${now}`
                      },
                    },
                  ]}
                  empty="Nothing is waiting on you. New requests land here the moment it is your turn."
                  me={me}
                  today={today}
                  colors={colors}
                  onOpen={navigate}
                />
              ) : (
                <ListPage
                  titleId={titleId}
                  title={VIEWS.find((item) => item.id === view)?.label ?? "Documents"}
                  subtitle={
                    view === "documents"
                      ? `Everything moving through ${workspace?.name ?? "the workspace"}, from first draft to signature.`
                      : view === "ready"
                        ? "Every approver has said yes. Send these for signature."
                        : "Signed and filed. Nothing left to do."
                  }
                  groups={STAGES.filter((stage) =>
                    view === "ready" ? stage === "Approved" : view === "signed" ? stage === "Signed" : true
                  ).map((stage) => ({
                    key: stage,
                    label: stage,
                    glyph: stage,
                    rows: documents.filter((doc) => doc.stage === stage).sort(byDue),
                  }))}
                  empty="Nothing here yet."
                  me={me}
                  today={today}
                  colors={colors}
                  onOpen={navigate}
                />
              )}
            </div>
          </section>

          {notice ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center px-4">
              <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200">
                <span className="min-w-0 [overflow-wrap:anywhere] py-1.5 pe-2 text-[13px] leading-5">
                  {notice.text}
                </span>
                <Button
                  variant="link"
                  size="sm"
                  className="text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"
                  onClick={() => {
                    setDocuments(notice.previous)
                    setNotice(null)
                    setAnnouncement("Decision undone")
                  }}
                >
                  <UndoIcon aria-hidden="true" />
                  Undo
                </Button>
                <Button
                  variant="link"
                  size="icon-sm"
                  aria-label="Dismiss"
                  className="text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"
                  onClick={() => setNotice(null)}
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        <Dialog open={shortcuts} onOpenChange={setShortcuts}>
          <DialogPopup className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Keyboard shortcuts</DialogTitle>
              <DialogDescription>Move through your documents from the keyboard.</DialogDescription>
            </DialogHeader>
            <dl className="divide-y divide-[var(--hui-color-border-base-primary)] px-5 py-3 text-sm">
              {[
                ["Search", "⌘ / Ctrl K"],
                ["Toggle sidebar", "["],
                ["Move between rows", "↑ ↓"],
                ["Open document", "Enter"],
                ["First or last row", "Home / End"],
                ["Shortcuts", "?"],
              ].map(([label, command]) => (
                <div key={command} className="flex items-center justify-between gap-3 py-2.5">
                  <dt>{label}</dt>
                  <dd>
                    <kbd className="rounded-md border border-[var(--hui-color-border-base-primary)] px-2 py-1 text-xs">
                      {command}
                    </kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </DialogPopup>
        </Dialog>

        <SearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          documents={documents}
          counts={counts}
          me={me}
          today={today}
          onOpen={navigate}
        />

        <p className="sr-only" aria-live="polite">
          {notice?.text ?? announcement}
        </p>
      </div>
    </TooltipProvider>
  )
}

function waitingSummary(mine: ShellDocument[], today: string) {
  if (mine.length === 0) return "You are all caught up."
  const late = mine.filter((doc) => lateBy(doc, today) > 0)
  const head = `${plural(mine.length, "document")} ${mine.length === 1 ? "needs" : "need"} your decision`
  if (late.length === 0) return `${head}.`
  return `${head}. ${late[0].name} is ${plural(lateBy(late[0], today), "day")} late.`
}

/* ------------------------------------------------------------ Timeline */

const addDays = (iso: string, count: number) =>
  new Date(Date.parse(`${iso}T12:00:00Z`) + count * DAY).toISOString().slice(0, 10)

/**
 * Your desk over three weeks: each document is a line from the day it reached
 * you to the day it is due. Late stretches run in the caution color past the
 * due date, and documents still on their way to you are dashed.
 */
function DeskTimeline({
  turn,
  coming,
  me,
  today,
  highlight,
  onHighlight,
  onOpen,
}: {
  turn: ShellDocument[]
  coming: ShellDocument[]
  me: string
  today: string
  highlight: string | null
  onHighlight: (id: string | null) => void
  onOpen: (id: string) => void
}) {
  const start = addDays(today, -7)
  const span = 21
  const x = (iso: string) => Math.max(0, Math.min(1, days(start, iso) / span))
  const pct = (value: number) => `${(value * 100).toFixed(2)}%`
  const weekends = Array.from({ length: span }, (_, i) => addDays(start, i)).filter((iso) => {
    const day = new Date(`${iso}T12:00:00Z`).getUTCDay()
    return day === 0 || day === 6
  })
  const mondays = Array.from({ length: span + 1 }, (_, i) => addDays(start, i)).filter(
    (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay() === 1
  )
  const rows = [
    ...turn.map((doc) => ({
      doc,
      coming: false,
      from: doc.approvals.find((a) => a.name === me)?.since ?? doc.updated,
    })),
    ...coming.map((doc) => ({ doc, coming: true, from: today })),
  ]
  if (rows.length === 0) return null

  return (
    <figure
      className="m-0 mt-6 rounded-[16px] border border-[var(--rule)] px-5 pt-3 pb-4 max-sm:hidden"
      aria-label="When each document reached you and when it is due"
    >
      <div className="relative" onMouseLeave={() => onHighlight(null)}>
        {/* Weekends as flat washes, today as the one accent line. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {weekends.map((iso) => (
            <span
              key={iso}
              className="absolute inset-y-0 bg-[repeating-linear-gradient(135deg,var(--rule)_0_1px,transparent_1px_5px)] opacity-60"
              style={{ left: pct(x(iso)), width: pct(1 / span) }}
            />
          ))}
          <span
            className="absolute inset-y-0 w-[1.5px] -translate-x-1/2 bg-[var(--hui-color-border-accent-emphasis)]"
            style={{ left: pct(x(today)) }}
          />
        </div>

        <ul className="relative m-0 flex list-none flex-col gap-1 p-0 py-2">
          {rows.map(({ doc, coming: ahead, from }) => {
            const a = x(from)
            const due = doc.due ?? addDays(start, span)
            const late = !ahead && days(due, today) > 0
            const b = late ? x(today) : x(due)
            const dueX = x(due)
            const past = doc.due ? days(start, doc.due) > span : true
            const rightSide = a > 0.55
            const on = highlight === doc.id
            return (
              <li key={doc.id} className="relative h-9">
                <button
                  type="button"
                  onClick={() => onOpen(doc.id)}
                  onMouseEnter={() => onHighlight(doc.id)}
                  onFocus={() => onHighlight(doc.id)}
                  onBlur={() => onHighlight(null)}
                  aria-label={`${doc.name}, ${ahead ? "coming to you" : late ? `${plural(lateBy(doc, today), "day")} late` : doc.due ? `due ${shortDate(due)}` : "no due date"}`}
                  className={cn(
                    "group/bar absolute inset-y-0 flex w-max cursor-pointer items-start rounded-[8px] text-start",
                    rightSide && "justify-end",
                    FOCUS
                  )}
                  style={{
                    ...(rightSide ? { right: pct(1 - b) } : { left: pct(a) }),
                    minWidth: pct(Math.max(b - a, 0)),
                    maxWidth: pct(rightSide ? b : 1 - a),
                  }}
                >
                  <span
                    className={cn(
                      "block truncate rounded-[6px] bg-[var(--page)] px-1 text-[13px] leading-5 motion-safe:transition-colors",
                      rightSide ? "translate-x-1 text-end" : ahead ? "ms-1.5" : "-translate-x-1",
                      on
                        ? "text-[var(--hui-color-foreground-base-primary)]"
                        : ahead
                          ? "text-[var(--hui-color-foreground-base-secondary)]"
                          : "font-medium"
                    )}
                  >
                    {doc.name}
                    <span className="font-normal text-[var(--hui-color-foreground-base-secondary)]">
                      {late ? (
                        <span className="text-[var(--caution)]"> · {shortDate(due)}</span>
                      ) : past ? (
                        ` · ${doc.due ? shortDate(doc.due) : "no date"} →`
                      ) : (
                        ` · ${shortDate(due)}`
                      )}
                    </span>
                  </span>
                </button>
                {/* The line itself: reached you → due, then late in caution. */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-1.5 h-2">
                  <span
                    className={cn(
                      "absolute inset-y-0 rounded-full motion-safe:transition-[background-color,box-shadow] motion-safe:duration-150",
                      ahead
                        ? "border border-dashed border-[var(--hui-color-foreground-base-tertiary)] bg-[var(--wash)]"
                        : on
                          ? "bg-[var(--hui-color-background-accent-emphasis)] ring-4 ring-[var(--soft-blue)]"
                          : late
                            ? "bg-[#e8b892]"
                            : "bg-linear-to-r from-[#9ebeff] to-[#477dff]",
                      ahead && on && "border-[var(--hui-color-border-accent-emphasis)]"
                    )}
                    style={{ left: pct(a), width: pct(Math.max((late ? dueX : b) - a, 0.008)) }}
                  />
                  {late ? (
                    <span
                      className="absolute inset-y-0 rounded-full bg-[#dc8228] bg-[repeating-linear-gradient(135deg,transparent_0_3px,#fff4_3px_5px)]"
                      style={{ left: pct(dueX), width: pct(Math.max(b - dueX, 0.008)) }}
                    />
                  ) : null}
                  {!past ? (
                    <span
                      className={cn(
                        "absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--page)]",
                        late
                          ? "bg-[var(--caution)]"
                          : on
                            ? "bg-[var(--hui-color-border-accent-emphasis)]"
                            : ahead
                              ? "bg-[var(--hui-color-foreground-base-tertiary)]"
                              : "bg-[var(--hui-color-background-accent-emphasis)]"
                      )}
                      style={{ left: pct(dueX) }}
                    />
                  ) : null}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
      <figcaption
        aria-hidden="true"
        className="relative mt-1 h-5 text-[12px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
      >
        {mondays.map((iso) => (
          <span
            key={iso}
            className={cn("absolute whitespace-nowrap", x(iso) >= 1 && "-translate-x-full")}
            style={{ left: pct(x(iso)) }}
          >
            {iso === today ? (
              <span className="font-medium text-[var(--hui-color-foreground-accent-primary,var(--hui-color-background-accent-emphasis))]">
                Today
              </span>
            ) : (
              shortDate(iso)
            )}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

/* ---------------------------------------------------------------- Pages */

interface Group {
  key: string
  label: string
  glyph: Stage
  rows: ShellDocument[]
  /** Left out on phones, where the screen is for what needs doing. */
  wide?: boolean
  /** Replaces each row's status line in this group. */
  status?: (doc: ShellDocument) => string
}

function PageTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      tabIndex={-1}
      data-slot="page-title"
      className="text-[clamp(1.65rem,2.6vw,2.125rem)] leading-[1.15] font-semibold tracking-tight outline-none"
    >
      {children}
    </h2>
  )
}

function ListPage({
  titleId,
  title,
  subtitle,
  action,
  lead,
  groups,
  empty,
  me,
  today,
  colors,
  highlight,
  onHighlight,
  onOpen,
}: {
  titleId: string
  title: string
  subtitle: string
  action?: React.ReactNode
  /** Drawn between the header and the groups. */
  lead?: React.ReactNode
  highlight?: string | null
  onHighlight?: (id: string | null) => void
  groups: Group[]
  empty: string
  me: string
  today: string
  colors: Map<string, AvatarColor>
  onOpen: (id: string) => void
}) {
  const shown = groups.filter((group) => group.rows.length > 0)

  // Up and down walk the rows like a list; Home and End jump to the ends.
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
    const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-row]")].filter(
      (row) => row.offsetParent
    )
    const index = rows.indexOf(document.activeElement as HTMLElement)
    if (index === -1) return
    event.preventDefault()
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? rows.length - 1
          : index + (event.key === "ArrowDown" ? 1 : -1)
    rows[Math.max(0, Math.min(rows.length - 1, next))]?.focus()
  }

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
          <PageTitle id={titleId}>{title}</PageTitle>
          <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">{subtitle}</p>
        </div>
        {action}
      </header>
      {lead}

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-1 py-20 text-center">
          <div aria-hidden="true" className="mb-4 flex items-end -space-x-2">
            <DocMark className="-rotate-6 opacity-60" />
            <DocMark className="z-1" signed />
            <DocMark className="rotate-6 opacity-60" />
          </div>
          <p className="text-sm leading-5 font-medium">Nothing to do</p>
          <p className={cn("max-w-xs", SECONDARY)}>{empty}</p>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-4" onKeyDown={onKeyDown}>
          {shown.map((group) => (
            <section
              key={group.key}
              aria-label={`${group.label}, ${plural(group.rows.length, "document")}`}
              className={cn(
                "overflow-hidden rounded-[15px] border border-[var(--rule)]",
                group.wide && "max-sm:hidden"
              )}
            >
              <h3
                data-slot="group-title"
                className="flex h-10 items-center gap-2 border-b border-[var(--rule)] bg-[var(--wash)] px-4 text-[13px] leading-5 font-medium"
              >
                <StageIcon stage={group.glyph} />
                {group.label}
                <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                  {group.rows.length}
                </span>
              </h3>
              <ul className="flex flex-col divide-y divide-[var(--rule)]">
                {group.rows.map((doc) => (
                  <li key={doc.id}>
                    <DocRow
                      doc={doc}
                      me={me}
                      today={today}
                      colors={colors}
                      status={group.status?.(doc)}
                      highlighted={highlight === doc.id}
                      onHighlight={onHighlight}
                      onOpen={() => onOpen(doc.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className={cn("max-sm:hidden", SECONDARY)}>
            ↑ ↓ to move · Enter to open · [ folds the sidebar · ⌘K to jump anywhere
          </p>
        </div>
      )}
    </>
  )
}

function DocRow({
  doc,
  me,
  today,
  colors,
  status,
  highlighted,
  onHighlight,
  onOpen,
}: {
  doc: ShellDocument
  me: string
  today: string
  colors: Map<string, AvatarColor>
  status?: string
  highlighted?: boolean
  onHighlight?: (id: string | null) => void
  onOpen: () => void
}) {
  const late = status ? 0 : lateBy(doc, today)
  return (
    <button
      type="button"
      data-row=""
      onClick={onOpen}
      onMouseEnter={onHighlight ? () => onHighlight(doc.id) : undefined}
      onMouseLeave={onHighlight ? () => onHighlight(null) : undefined}
      className={cn(
        highlighted && "bg-[var(--hover)]",
        "group/row grid w-full cursor-pointer grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-3 px-3 py-3 text-start motion-safe:transition-colors motion-safe:duration-150 hover:bg-[var(--hover)] hover:[--row:var(--hover)] @min-[36rem]/desk:grid-cols-[28px_minmax(0,1fr)_150px_64px_16px] @min-[36rem]/desk:gap-x-4",
        FOCUS
      )}
    >
      <DocMark kind={doc.kind} signed={doc.stage === "Signed"} />
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm leading-5 font-medium tracking-[-0.006em] [overflow-wrap:anywhere]">
          {doc.name}
        </span>
        <span className={cn("block [overflow-wrap:anywhere] sm:line-clamp-2", SECONDARY)}>
          {late > 0 && <span className="text-[var(--caution)]">{plural(late, "day")} late · </span>}
          {status ?? statusLine(doc, today, me)}
        </span>
      </span>
      <span className="hidden @min-[36rem]/desk:block">
        <Approvals approvals={doc.approvals} colors={colors} />
      </span>
      <span className="text-[13px] leading-5 sm:text-end">
        <span className="sr-only">Due </span>
        <Due doc={doc} today={today} />
      </span>
      <ChevronRightIcon
        aria-hidden="true"
        className="size-4 text-[var(--hui-color-foreground-base-secondary)] opacity-0 group-hover/row:opacity-100 group-focus-visible/row:opacity-100 @max-[36rem]/desk:hidden motion-safe:transition-opacity"
      />
    </button>
  )
}

const STEP_WORDS: Record<ApprovalState, (approval: ShellApproval, today: string, me: string) => string> = {
  approved: (approval, today) => `Approved ${when(approval.since ?? today, today)}`,
  waiting: (approval, today, me) =>
    `Asked ${when(approval.since ?? today, today)} · ${approval.name === me ? "your" : "their"} turn`,
  changes: (approval, today) => `Asked for changes ${when(approval.since ?? today, today)}`,
  queued: () => "Not asked yet",
}

function DocumentPage({
  doc,
  me,
  today,
  colors,
  titleId,
  backTo,
  pinned,
  onBack,
  onTogglePin,
  onDecision,
}: {
  doc: ShellDocument
  me: string
  today: string
  colors: Map<string, AvatarColor>
  titleId: string
  backTo: (typeof VIEWS)[number]
  pinned: boolean
  onBack: () => void
  onTogglePin: () => void
  onDecision: (decision: "approve" | "changes", note?: string) => void
}) {
  const late = lateBy(doc, today)
  const yourTurn = waitingOn(doc)?.name === me
  const [note, setNote] = React.useState("")
  const noteId = React.useId()
  const next = doc.approvals.find((approval) => approval.state === "queued")
  const details: [string, React.ReactNode][] = [
    [
      "Stage",
      <span key="stage" className="inline-flex items-center gap-2">
        <StageIcon stage={doc.stage} />
        {doc.stage}
      </span>,
    ],
    ["Due", <Due key="due" doc={doc} today={today} />],
    ["Owner", doc.owner === me ? `${doc.owner} (you)` : doc.owner],
    ["Pages", doc.pages ?? "–"],
    ["Updated", when(doc.updated, today).replace(/^./, (letter) => letter.toUpperCase())],
  ]

  return (
    <>
      <div className="-ms-2.5 mb-5 flex items-center justify-between gap-2">
        <Button
          variant="link"
          size="sm"
          onClick={onBack}
          className="gap-1.5 px-2.5 text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]"
        >
          <ArrowLeftIcon aria-hidden="true" />
          {backTo.label}
        </Button>
        <Button
          variant="link"
          size="sm"
          aria-pressed={pinned}
          onClick={onTogglePin}
          className="gap-1.5 px-2.5 text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]"
        >
          <PinIcon
            aria-hidden="true"
            className={cn(pinned && "fill-current text-[var(--hui-color-foreground-base-primary)]")}
          />
          {pinned ? "Pinned" : "Pin"}
        </Button>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-5">
        <div className="flex min-w-0 flex-1 basis-72 items-start gap-4">
          <DocMark
            kind={doc.kind}
            signed={doc.stage === "Signed"}
            className="mt-0.5 origin-top-left scale-[1.18] max-sm:hidden"
          />
          <div className="flex min-w-0 flex-col gap-1 sm:ms-1">
            <PageTitle id={titleId}>{doc.name}</PageTitle>
            <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              {late > 0 && <span className="text-[var(--caution)]">{plural(late, "day")} late · </span>}
              {yourTurn ? `Your turn ${since(waitingOn(doc)?.since, today)}` : statusLine(doc, today, me)}
            </p>
          </div>
        </div>
        {yourTurn ? (
          <div className="flex items-center gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
            <Button variant="outline" onClick={() => onDecision("changes", note.trim() || undefined)}>
              <CornerUpLeftIcon aria-hidden="true" />
              Request changes
            </Button>
            <Button variant="accent" onClick={() => onDecision("approve", note.trim() || undefined)}>
              <CheckIcon aria-hidden="true" />
              Approve
            </Button>
          </div>
        ) : null}
      </header>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px] [&>section]:rounded-[16px] [&>section]:border [&>section]:border-[var(--rule)] [&>section]:p-5">
        <section aria-labelledby={`${titleId}-steps`}>
          <h3 id={`${titleId}-steps`} data-slot="section-title" className={SECONDARY}>
            Approvals, in signing order
          </h3>
          <ol className="mt-4 flex flex-col">
            {doc.approvals.map((approval, index) => {
              const last = index === doc.approvals.length - 1
              return (
                <li key={approval.name} className="relative flex gap-3.5 pb-6 last:pb-0">
                  {!last && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute start-[13.5px] top-9 bottom-1.5 w-px",
                        approval.state === "approved"
                          ? "bg-[var(--hui-color-foreground-base-primary)] opacity-30"
                          : "bg-[var(--rule)]"
                      )}
                    />
                  )}
                  <Avatar
                    aria-hidden="true"
                    size="4"
                    color={approval.state === "approved" ? (colors.get(approval.name) ?? "indigo") : "neutral"}
                    className={cn(
                      approval.state !== "approved" && "text-[var(--hui-color-foreground-base-secondary)]",
                      approval.state === "changes" &&
                        "shadow-[0_0_0_2px_var(--page),0_0_0_3.5px_var(--caution)]"
                    )}
                  >
                    <AvatarFallback>{initials(approval.name)}</AvatarFallback>
                    <BlockPortrait name={approval.name} />
                  </Avatar>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm leading-5 font-medium">
                      {approval.name}
                      {approval.name === me && (
                        <span className="font-normal text-[var(--hui-color-foreground-base-secondary)]">
                          {" "}
                          (you)
                        </span>
                      )}
                    </p>
                    <p className={cn(SECONDARY, approval.state === "changes" && "text-[var(--caution)]")}>
                      {STEP_WORDS[approval.state](approval, today, me)}
                    </p>
                    {approval.note && (
                      <p className="mt-2 rounded-[10px] bg-[var(--wash)] px-3 py-2 text-sm whitespace-pre-line [overflow-wrap:anywhere]">
                        {approval.note}
                      </p>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
          {yourTurn && (
            <div className="mt-8">
              <label htmlFor={noteId} className={cn("block", SECONDARY)}>
                Note with your decision (optional)
              </label>
              <Textarea
                id={noteId}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                placeholder={
                  next
                    ? `${first(doc.owner)} and ${first(next.name)} will see this`
                    : `${first(doc.owner)} will see this`
                }
                className="mt-2 resize-none text-sm"
              />
            </div>
          )}
        </section>

        <section aria-labelledby={`${titleId}-details`}>
          <h3 id={`${titleId}-details`} data-slot="section-title" className={SECONDARY}>
            Details
          </h3>
          <dl className="mt-2.5">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 border-b border-[var(--rule)] py-2.5 text-[13px] leading-5 last:border-b-0"
              >
                <dt className="text-[var(--hui-color-foreground-base-secondary)]">{label}</dt>
                <dd className="text-end">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  )
}

/* -------------------------------------------------------------- Sidebar */

function SidebarBody({
  folded,
  inSheet,
  counts,
  lateCount,
  page,
  pinned,
  workspaces,
  workspace,
  onWorkspaceChange,
  navigation,
  onShortcuts,
  user,
  colors,
  onSearch,
  onNavigate,
  onToggleFold,
  sidebarId,
}: {
  folded: boolean
  inSheet: boolean
  counts: Record<ShellView, number>
  lateCount: number
  page: string
  pinned: ShellDocument[]
  workspaces: ShellWorkspace[]
  workspace: ShellWorkspace | undefined
  navigation?: ShellSidebarProps["navigation"]
  onShortcuts: () => void
  onWorkspaceChange: (id: string) => void
  user: ShellUser
  colors: Map<string, AvatarColor>
  onSearch: () => void
  onNavigate: (id: string) => void
  onToggleFold: () => void
  sidebarId: string
}) {
  const fade = cn("motion-safe:transition-opacity motion-safe:duration-150", folded && "opacity-0")
  // On the rail every control shrinks to a square around its icon, so tooltips and the selected card sit right.
  const width = cn(
    "motion-safe:[transition:width_300ms_cubic-bezier(0.22,1,0.36,1),background-color_150ms]",
    folded ? "w-9" : "w-full"
  )
  const item = (active: boolean) =>
    cn(
      width,
      "relative flex h-9 cursor-pointer items-center gap-2.5 rounded-[10px] ps-[10px] pe-2.5 text-sm leading-5 tracking-[-0.006em] whitespace-nowrap",
      active
        ? "bg-[var(--tab)] font-medium text-[var(--ink-blue)] shadow-[var(--card)]"
        : "text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--side-hover)] hover:text-[var(--hui-color-foreground-base-primary)]",
      FOCUS
    )

  return (
    <nav
      aria-label="Workspace"
      className={cn(
        "flex h-full w-[248px] shrink-0 flex-col overflow-y-auto px-3 pt-3 pb-3 [scrollbar-width:none]",
        inSheet && "w-full"
      )}
    >
      <div className={cn("flex items-center gap-1", inSheet && "pe-10")}>
        <Menu>
          <RailTip label={workspace?.name ?? "Workspace"} hint="Switch" show={folded}>
            <MenuTrigger
              aria-label={`${workspace?.name}, switch workspace`}
              className={cn(
                "motion-safe:[transition:width_300ms_cubic-bezier(0.22,1,0.36,1),background-color_150ms]",
                folded ? "w-9" : inSheet ? "w-full" : "w-[calc(100%-36px)]",
                "flex h-10 min-w-0 shrink-0 cursor-pointer items-center gap-2.5 rounded-[10px] ps-1 pe-2 text-start hover:bg-[var(--side-hover)] data-popup-open:bg-[var(--side-hover)]",
                FOCUS
              )}
            >
              <RectoMark className="ms-1 size-5 shrink-0 text-[var(--hui-color-background-accent-emphasis)]" />
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-sm leading-5 font-medium tracking-[-0.008em]",
                  fade
                )}
              >
                {workspace?.name}
              </span>
              <ChevronsUpDownIcon
                aria-hidden="true"
                className={cn("size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)]", fade)}
              />
            </MenuTrigger>
          </RailTip>
          <MenuPopup align="start" className="min-w-60">
            <MenuGroup>
              <MenuGroupLabel className="text-[13px]">Workspaces</MenuGroupLabel>
              <MenuRadioGroup value={workspace?.id} onValueChange={(value) => onWorkspaceChange(String(value))}>
                {workspaces.map((option) => (
                  <MenuRadioItem key={option.id} value={option.id}>
                    <span className="flex flex-col">
                      <span>{option.name}</span>
                      <span className="text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
                        {option.plan}
                      </span>
                    </span>
                  </MenuRadioItem>
                ))}
              </MenuRadioGroup>
            </MenuGroup>
            {(navigation?.team || navigation?.create) && <MenuSeparator />}
            {navigation?.team && (
              <MenuItem render={<a href={navigation.team} />}>
                <SettingsIcon aria-hidden="true" />
                Workspace settings
              </MenuItem>
            )}
            {navigation?.create && (
              <MenuItem render={<a href={navigation.create} />}>
                <PlusIcon aria-hidden="true" />
                New workspace
              </MenuItem>
            )}
          </MenuPopup>
        </Menu>
        {!inSheet && (
          <Button
            variant="link"
            size="icon-sm"
            onClick={onToggleFold}
            aria-expanded={!folded}
            aria-controls={sidebarId}
            aria-keyshortcuts="["
            aria-label="Fold sidebar"
            tabIndex={folded ? -1 : undefined}
            className={cn(
              "text-[var(--hui-color-foreground-base-secondary)]",
              fade,
              folded && "pointer-events-none"
            )}
          >
            <PanelLeftCloseIcon aria-hidden="true" />
          </Button>
        )}
      </div>

      <RailTip label="Search" hint="⌘K" show={folded}>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-keyshortcuts="Meta+K Control+K"
          aria-label="Search"
          onClick={onSearch}
          className={cn(
            width,
            "mt-3 flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-[10px] bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_5%,transparent)] ps-[10px] pe-2.5 text-[13px] text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]",
            FOCUS
          )}
        >
          <SearchIcon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
          <span className={cn("flex-1 text-start", fade)}>Search</span>
          <kbd aria-hidden="true" className={cn("font-sans text-[12px]", fade)}>
            ⌘K
          </kbd>
        </button>
      </RailTip>

      <ul className="mt-5 flex flex-col gap-px">
        {VIEWS.map((view) => {
          const active = page === view.id
          const count = counts[view.id]
          const urgent = view.id === "waiting" && count > 0
          return (
            <li key={view.id}>
              <RailTip label={view.label} hint={count ? String(count) : undefined} show={folded}>
                <button
                  type="button"
                  aria-current={active ? "page" : undefined}
                  aria-label={`${view.label}, ${count}${urgent && lateCount ? `, ${lateCount} late` : ""}`}
                  onClick={() => onNavigate(view.id)}
                  className={item(active)}
                >
                  <view.icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
                  <span className={cn("min-w-0 flex-1 truncate text-start", fade)}>{view.label}</span>
                  {count > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "text-[13px] font-normal tabular-nums motion-safe:transition-opacity",
                        urgent
                          ? "rounded-md bg-[var(--soft-blue)] px-1.5 font-medium text-[var(--ink-blue)]"
                          : "text-[var(--hui-color-foreground-base-secondary)]",
                        folded && "opacity-0"
                      )}
                    >
                      {count}
                    </span>
                  )}
                  {urgent && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute start-[25px] top-[7px] size-[7px] rounded-full bg-[var(--hui-color-background-accent-emphasis)] shadow-[0_0_0_2px_var(--canvas)] motion-safe:transition-opacity",
                        !folded && "opacity-0"
                      )}
                    />
                  )}
                </button>
              </RailTip>
            </li>
          )
        })}
      </ul>

      {pinned.length > 0 && (
        <div className="mt-5 flex shrink-0 flex-col">
          <h3
            data-slot="sidebar-group-label"
            className={cn(
              "flex h-7 items-center px-2.5 text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]",
              fade
            )}
          >
            Pinned
          </h3>
          <ul className="flex flex-col gap-px">
            {pinned.map((doc) => {
              const active = page === doc.id
              return (
                <li key={doc.id}>
                  <RailTip label={doc.name} hint={doc.stage} show={folded}>
                    <button
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => onNavigate(doc.id)}
                      className={item(active)}
                    >
                      <span className="flex w-4 shrink-0 justify-center">
                        <DocMark small />
                      </span>
                      <span className={cn("min-w-0 flex-1 truncate text-start", fade)}>{doc.name}</span>
                      <span className="sr-only">, {doc.stage}</span>
                    </button>
                  </RailTip>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {(navigation?.reports || navigation?.board || navigation?.team) && (
        <div className="my-5 flex shrink-0 flex-col gap-0.5">
          <h3
            data-slot="sidebar-group-label"
            className={cn(
              "flex h-7 items-center px-2.5 text-[13px] text-[var(--hui-color-foreground-base-secondary)]",
              fade
            )}
          >
            Workspace
          </h3>
          {[
            { href: navigation.board, label: "Approval board", icon: Columns3 },
            { href: navigation.reports, label: "Reports", icon: ChartColumn },
            { href: navigation.team, label: "Members", icon: Users },
          ].map(
            ({ href, label, icon: Icon }) =>
              href && (
                <RailTip key={label} label={label} show={folded}>
                  <a className={item(false)} href={href}>
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className={fade}>{label}</span>
                  </a>
                </RailTip>
              )
          )}
        </div>
      )}
      <div className="mt-auto flex shrink-0 flex-col gap-1 border-t border-[var(--rule)] pt-3">
        {folded && !inSheet && (
          <RailTip label="Open sidebar" hint="[" show>
            <button
              type="button"
              onClick={onToggleFold}
              aria-expanded={false}
              aria-controls={sidebarId}
              aria-keyshortcuts="["
              aria-label="Open sidebar"
              className={item(false)}
            >
              <PanelLeftOpenIcon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
            </button>
          </RailTip>
        )}
        <Menu>
          <RailTip label={user.name} hint={user.role} show={folded}>
            <MenuTrigger
              aria-label={`${user.name}, account menu`}
              className={cn(
                width,
                "flex h-11 cursor-pointer items-center gap-2.5 rounded-[10px] ps-1 pe-2 text-start hover:bg-[var(--side-hover)] data-popup-open:bg-[var(--side-hover)]",
                FOCUS
              )}
            >
              <Avatar size="4" color={colors.get(user.name) ?? "neutral"} aria-hidden="true">
                <AvatarFallback>{initials(user.name)}</AvatarFallback>
                <BlockPortrait name={user.name} />
              </Avatar>
              <span className={cn("flex min-w-0 flex-1 flex-col", fade)}>
                <span className="truncate text-[13px] leading-5 font-medium">{user.name}</span>
                <span className="truncate text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                  {user.role}
                </span>
              </span>
              <ChevronsUpDownIcon
                aria-hidden="true"
                className={cn("size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)]", fade)}
              />
            </MenuTrigger>
          </RailTip>
          <MenuPopup align="start" className="min-w-56">
            <MenuGroup>
              <MenuGroupLabel className="text-[13px]">{user.email}</MenuGroupLabel>
              {navigation?.profile && (
                <MenuItem render={<a href={navigation.profile} />}>
                  <CircleUserIcon aria-hidden="true" />
                  Profile
                </MenuItem>
              )}
              {navigation?.preferences && (
                <MenuItem render={<a href={navigation.preferences} />}>
                  <SettingsIcon aria-hidden="true" />
                  Preferences
                </MenuItem>
              )}
              <MenuItem onClick={onShortcuts}>
                <KeyboardIcon aria-hidden="true" />
                Keyboard shortcuts
              </MenuItem>
            </MenuGroup>
            {navigation?.signOut && (
              <>
                <MenuSeparator />
                <MenuItem render={<a href={navigation.signOut} />}>
                  <LogOutIcon aria-hidden="true" />
                  Sign out
                </MenuItem>
              </>
            )}
          </MenuPopup>
        </Menu>
      </div>
    </nav>
  )
}

/* --------------------------------------------------------------- Search */

function SearchDialog({
  open,
  onOpenChange,
  documents,
  counts,
  me,
  today,
  onOpen,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  documents: ShellDocument[]
  counts: Record<ShellView, number>
  me: string
  today: string
  onOpen: (id: string) => void
}) {
  const go = (id: string) => {
    onOpenChange(false)
    onOpen(id)
  }
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandDialogContent
        title="Jump to"
        className={cn(
          TOKENS,
          "max-h-[min(460px,80vh)] w-[560px] rounded-[16px] bg-[var(--page)] shadow-[var(--float)] [--hui-color-background-base-primary:var(--page)]"
        )}
      >
        <Command>
          <CommandInput
            aria-expanded="true"
            aria-label="Jump to a page or document"
            leadingIcon={<SearchIcon />}
            placeholder="Jump to a page or document"
          />
          <CommandContent className="max-h-[360px] pb-2">
            <CommandEmpty>No page or document matches.</CommandEmpty>
            <CommandGroup>
              <CommandLabel className="text-[12px]">Go to</CommandLabel>
              {VIEWS.map((view) => (
                <CommandItem
                  key={view.id}
                  value={view.label}
                  onClick={() => go(view.id)}
                  leadingIcon={<view.icon strokeWidth={1.75} />}
                  trailingIcon={<span className="text-[13px] tabular-nums">{counts[view.id]}</span>}
                  className="rounded-[10px] data-highlighted:bg-[var(--hover)]"
                >
                  {view.label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup>
              <CommandLabel className="text-[12px]">Documents</CommandLabel>
              {documents.map((doc) => (
                <CommandItem
                  key={doc.id}
                  value={`${doc.name} ${doc.kind} ${doc.owner}`}
                  onClick={() => go(doc.id)}
                  leadingIcon={<DocMark small />}
                  trailingIcon={<StageIcon stage={doc.stage} />}
                  className="rounded-[10px] data-highlighted:bg-[var(--hover)]"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="truncate">{doc.name}</span>
                    <span className="truncate text-[13px] text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                      {statusLine(doc, today, me)}
                    </span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandContent>
        </Command>
      </CommandDialogContent>
    </CommandDialog>
  )
}

export type {
  ShellSidebarProps,
  ShellDocument,
  ShellApproval,
  ShellPerson,
  ShellWorkspace,
  ShellUser,
  ShellView,
  Stage,
}
