"use client"

import * as React from "react"
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  Bell as BellIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon,
  BookOpen,
  History,
  Send,
  CornerUpLeft as CornerUpLeftIcon,
  FileText as FileTextIcon,
  Inbox as InboxIcon,
  MessageSquare as MessageSquareIcon,
  PanelRightClose as PanelRightCloseIcon,
  PanelRightOpen as PanelRightOpenIcon,
  Search as SearchIcon,
  Signature as SignatureIcon,
  Undo2 as UndoIcon,
} from "honestui/icons"

import { RectoMark } from "@/registry/default/blocks/components/recto-mark"
import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizablePanelHandle,
} from "@/registry/default/ui/resizable"
import { Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger } from "@/registry/default/ui/tooltip"

/* --------------------------------------------------------------- Types */

type Stage = "Draft" | "In review" | "Changes requested" | "Approved" | "Signed"

type ApprovalState = "approved" | "waiting" | "changes" | "queued"

interface PaneApproval {
  name: string
  /** approved, waiting (their turn), changes (they sent it back), queued (not their turn yet). */
  state: ApprovalState
  /** ISO date they were asked or answered. */
  since?: string
}

/** Clause text: plain runs, plus words struck out or added in this version. */
type Run = string | { del: string } | { ins: string }

interface PaneComment {
  author: string
  /** A short time, such as "Friday" or "9:41". */
  at: string
  body: string
}

interface PaneClause {
  number: string
  title: string
  text: Run[]
  /** The review thread pinned to this clause. */
  thread?: PaneComment[]
  resolved?: boolean
}

interface PaneDocument {
  id: string
  name: string
  /** A short type code drawn on the page mark, such as MSA, NDA or SOW. */
  kind: string
  /** What sort of document it is, shown above the title on the page. */
  type: string
  /** The parties, shown under the title on the page. */
  parties: string
  stage: Stage
  owner: string
  approvals: PaneApproval[]
  due?: string
  version: number
  pages: number
  /** The page the clauses come from. */
  page: number
  /** The section heading the clauses sit under. */
  section: string
  clauses: PaneClause[]
  /** Replaces the generated status line. */
  note?: string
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

interface PanePerson {
  name: string
  color: AvatarColor
}

/* ---------------------------------------------------------------- Data */

const PEOPLE: PanePerson[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const DOCUMENTS: PaneDocument[] = [
  {
    id: "tidewater",
    name: "Tidewater renewal 2027",
    kind: "RNW",
    type: "Renewal order form",
    parties: "Harrow Ltd and Tidewater Freight Ltd",
    stage: "In review",
    owner: "Tomás Aller",
    approvals: [
      { name: "Tomás Aller", state: "approved", since: "2026-12-03" },
      { name: "Ines Duarte", state: "waiting", since: "2026-12-04" },
    ],
    due: "2026-12-09",
    version: 3,
    pages: 9,
    page: 4,
    section: "4. Fees and term",
    clauses: [
      {
        number: "4.1",
        title: "Renewal term",
        text: [
          "The renewal term runs for twelve months from 1 January 2027 and renews for further twelve-month terms unless either party gives sixty days' written notice.",
        ],
      },
      {
        number: "4.2",
        title: "Price adjustment",
        text: [
          "Fees for the renewal term increase by ",
          { del: "8%" },
          { ins: "6%" },
          " over the 2026 fees, applied to the seat count on 1 January 2027. ",
          { ins: "No further increase applies during the renewal term." },
        ],
        thread: [
          {
            author: "Sam Okafor",
            at: "Friday",
            body: "Their counsel accepts 6% if we hold the price through 2027, so I added the last sentence.",
          },
          {
            author: "Tomás Aller",
            at: "Friday",
            body: "Fine by Finance. The margin still clears the Team plan floor.",
          },
        ],
      },
      {
        number: "4.3",
        title: "Payment",
        text: [
          "Invoices are issued annually in advance and are payable within thirty days of the invoice date.",
        ],
      },
      {
        number: "4.4",
        title: "Additional seats",
        text: [
          "Tidewater may add seats at any time at the renewal price, prorated to the end of the renewal term.",
        ],
      },
    ],
  },
  {
    id: "alder",
    name: "Alder & Co lease",
    kind: "LSE",
    type: "Office lease",
    parties: "Alder & Co Properties and Harrow Ltd",
    stage: "In review",
    owner: "Jonas Weck",
    approvals: [
      { name: "Tomás Aller", state: "approved", since: "2026-11-27" },
      { name: "Ines Duarte", state: "waiting", since: "2026-11-30" },
    ],
    due: "2026-12-02",
    version: 2,
    pages: 32,
    page: 11,
    section: "7. Rent and review",
    clauses: [
      {
        number: "7.1",
        title: "Rent",
        text: [
          "The tenant pays the annual rent of £184,000 by equal quarterly payments in advance on the usual quarter days.",
        ],
      },
      {
        number: "7.2",
        title: "Rent review",
        text: [
          "The rent is reviewed on the third anniversary of the term start date ",
          { del: "on an upward-only basis " },
          "to the open market rent at that date.",
        ],
        thread: [
          {
            author: "Jonas Weck",
            at: "30 Nov",
            body: "Alder agreed to drop upward-only. This is the change that needs your eye before we sign.",
          },
        ],
      },
      {
        number: "7.3",
        title: "Service charge",
        text: [
          "The tenant pays a fair proportion of the cost of services to the building, capped at £22,000 a year for the first three years.",
        ],
      },
    ],
  },
  {
    id: "pricing",
    name: "Q4 pricing policy",
    kind: "POL",
    type: "Internal policy",
    parties: "Harrow Ltd · Finance and Sales",
    stage: "In review",
    owner: "Tomás Aller",
    approvals: [
      { name: "Sam Okafor", state: "approved", since: "2026-12-01" },
      { name: "Ines Duarte", state: "waiting", since: "2026-12-02" },
      { name: "Mara Osei", state: "queued" },
    ],
    due: "2026-12-15",
    version: 5,
    pages: 5,
    page: 2,
    section: "3. Discounts",
    clauses: [
      {
        number: "3.1",
        title: "Standard discount",
        text: ["Sales may offer up to 10% off list price on annual plans without further approval."],
      },
      {
        number: "3.2",
        title: "Approval thresholds",
        text: [
          "Discounts above ",
          { del: "15%" },
          { ins: "20%" },
          " need written approval from Finance and Legal before the order form is sent.",
        ],
        thread: [
          {
            author: "Tomás Aller",
            at: "Wednesday",
            body: "Margins on the Team plan moved after the seat change. This is the one to read.",
          },
        ],
      },
      {
        number: "3.3",
        title: "Multi-year terms",
        text: ["A further 5% applies to prepaid two-year terms. It does not stack with partner discounts."],
      },
    ],
  },
  {
    id: "msa",
    name: "Harrow MSA v4",
    kind: "MSA",
    type: "Master services agreement",
    parties: "Harrow Ltd and its customers",
    stage: "In review",
    owner: "Ines Duarte",
    approvals: [
      { name: "Lena Fischer", state: "approved", since: "2026-12-01" },
      { name: "Tomás Aller", state: "waiting", since: "2026-12-03" },
      { name: "Sam Okafor", state: "queued" },
    ],
    due: "2026-12-11",
    version: 4,
    pages: 18,
    page: 6,
    section: "4. Payment and liability",
    clauses: [
      {
        number: "4.2",
        title: "Payment terms",
        text: ["Invoices are due within ", { del: "30" }, { ins: "45" }, " days of the invoice date."],
        thread: [
          {
            author: "Lena Fischer",
            at: "Tuesday",
            body: "Tidewater's counsel asked for 45 days. I'd like us to keep it for everyone.",
          },
        ],
      },
      {
        number: "4.6",
        title: "Liability cap",
        text: [
          "Each party's total liability is capped at ",
          { del: "twice " },
          "the fees paid in the prior twelve months.",
        ],
      },
    ],
  },
  {
    id: "kiln",
    name: "Kiln data processing addendum",
    kind: "DPA",
    type: "Data processing addendum",
    parties: "Harrow Ltd and Kiln Studio GmbH",
    stage: "Changes requested",
    owner: "Lena Fischer",
    approvals: [
      { name: "Priya Nair", state: "approved", since: "2026-11-30" },
      { name: "Lena Fischer", state: "changes", since: "2026-12-04" },
    ],
    due: "2026-12-04",
    version: 2,
    pages: 6,
    page: 3,
    section: "7. Sub-processors",
    note: "Lena asked for changes to clause 7",
    clauses: [
      {
        number: "7.1",
        title: "Notice of new sub-processors",
        text: [
          "Kiln gives Harrow ",
          { del: "ten" },
          { ins: "thirty" },
          " days' notice before adding a sub-processor.",
        ],
        thread: [
          {
            author: "Lena Fischer",
            at: "Friday",
            body: "Thirty days is our standard. Ten won't survive a customer audit.",
          },
        ],
      },
      {
        number: "7.2",
        title: "Objections",
        text: ["Harrow may object on reasonable data protection grounds within the notice period."],
      },
    ],
  },
  {
    id: "sundial",
    name: "Sundial security review",
    kind: "SEC",
    type: "Vendor security review",
    parties: "Harrow Ltd · Sundial Analytics",
    stage: "Changes requested",
    owner: "Jonas Weck",
    approvals: [
      { name: "Lena Fischer", state: "approved", since: "2026-12-02" },
      { name: "Priya Nair", state: "changes", since: "2026-12-05" },
    ],
    due: "2026-12-08",
    version: 1,
    pages: 8,
    page: 5,
    section: "2. Findings",
    note: "Priya flagged two open findings",
    clauses: [
      {
        number: "2.1",
        title: "Single sign-on",
        text: [
          "Sundial supports SAML single sign-on on its Business plan. Enforcement for all users is not yet available.",
        ],
        thread: [
          {
            author: "Priya Nair",
            at: "Saturday",
            body: "We need enforced SSO before support staff get access. Open finding.",
          },
        ],
      },
      {
        number: "2.2",
        title: "Data residency",
        text: ["Customer data is stored in the EU. Backups are replicated to a second EU region."],
      },
    ],
  },
  {
    id: "nomen",
    name: "Nomen brand guidelines",
    kind: "PDF",
    type: "Brand guidelines",
    parties: "Harrow Ltd and Nomen",
    owner: "Mara Osei",
    stage: "Signed",
    approvals: [
      { name: "Mara Osei", state: "approved", since: "2026-11-26" },
      { name: "Ines Duarte", state: "approved", since: "2026-11-27" },
    ],
    version: 2,
    pages: 19,
    page: 3,
    section: "2. Identity",
    clauses: [
      {
        number: "2.1",
        title: "Wordmark",
        text: ["Keep a clear space equal to the height of the capital N on every side."],
      },
      {
        number: "2.2",
        title: "Color",
        text: ["Use the single-color lockup for small formats and printed material."],
      },
    ],
  },
]

/* ------------------------------------------------------------- Helpers */

const TOKENS =
  "[--canvas:#f5f5f6] [--page:#ffffff] [--desk:#f4f4f5] [--paper:#ffffff] [--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--paper-edge:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--page))] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--page))] [--mark:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_9%,var(--paper))] [--ins:var(--hui-color-foreground-accent-primary)] dark:[--canvas:#0c0c0d] dark:[--page:#151516] dark:[--desk:#101011] dark:[--paper:#1c1c1e] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--paper-edge:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#232325] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--bar:#2b2b2e] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--page))] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_16%,var(--page))] dark:[--mark:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_20%,var(--paper))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[-2px]"
// Let the pane surfaces meet directly. The handle keeps its wider hit target
// and only draws a resize indicator during interaction.
const PANE_DIVIDER =
  "w-0 bg-transparent not-data-disabled:hover:bg-transparent data-dragging:bg-transparent forced-colors:bg-transparent focus-visible:[outline:none] before:pointer-events-none before:absolute before:inset-y-4 before:-start-px before:w-0.5 before:rounded-full hover:before:bg-[var(--hui-color-foreground-base-tertiary)] data-dragging:before:bg-[var(--hui-color-foreground-base-tertiary)] focus-visible:before:[outline:var(--hui-focus-ring)]"
const BAR_BUTTON =
  "text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] not-disabled:active:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"

/* The one light button on the dark bar. */
const LIGHT_BUTTON =
  "text-[var(--bar)] [--button-fill:var(--bar-ink)] [--button-hover:color-mix(in_oklch,var(--bar-ink)_86%,var(--bar))]"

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

function when(iso: string, today: string) {
  const ago = days(iso, today)
  if (ago <= 0) return "today"
  if (ago === 1) return "yesterday"
  if (ago < 7) return WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]
  return shortDate(iso)
}

const since = (iso: string | undefined, today: string) => {
  if (!iso) return ""
  const word = when(iso, today)
  return word === "today" ? "since this morning" : `since ${word}`
}

const first = (name: string) => name.split(" ")[0]
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

const isDone = (doc: PaneDocument) => doc.stage === "Approved" || doc.stage === "Signed"
const waitingOn = (doc: PaneDocument) =>
  doc.stage === "In review" ? doc.approvals.find((approval) => approval.state === "waiting") : undefined
const lateBy = (doc: PaneDocument, today: string) =>
  doc.due && !isDone(doc) ? Math.max(0, days(doc.due, today)) : 0

function statusLine(doc: PaneDocument, today: string, me: string) {
  const who = (name: string) => (name === me ? "you" : first(name))
  switch (doc.stage) {
    case "Draft":
      return `${first(doc.owner)} is drafting`
    case "Changes requested":
      return doc.note ?? "Changes requested"
    case "In review": {
      const waiting = waitingOn(doc)
      return waiting ? `Waiting on ${who(waiting.name)} ${since(waiting.since, today)}` : "With the approvers"
    }
    case "Approved":
      return `All ${doc.approvals.length} approved · ready to sign`
    case "Signed":
      return "Signed"
  }
}

function decide(doc: PaneDocument, me: string, decision: "approve" | "changes", today: string): PaneDocument {
  if (decision === "changes") {
    return {
      ...doc,
      stage: "Changes requested",
      note: "You asked for changes today",
      approvals: doc.approvals.map((approval) =>
        approval.name === me ? { ...approval, state: "changes", since: today } : approval
      ),
    }
  }
  let handed = false
  const approvals = doc.approvals.map((approval): PaneApproval => {
    if (approval.name === me) return { ...approval, state: "approved", since: today }
    if (!handed && approval.state === "queued") {
      handed = true
      return { ...approval, state: "waiting", since: today }
    }
    return approval
  })
  return {
    ...doc,
    approvals,
    stage: approvals.every((approval) => approval.state === "approved") ? "Approved" : doc.stage,
    note: undefined,
  }
}

const DESKTOP_QUERY = "(min-width: 1024px)"
function subscribe(callback: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY)
  media.addEventListener("change", callback)
  return () => media.removeEventListener("change", callback)
}
function useIsDesktop() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => true
  )
}

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName)
}

/* -------------------------------------------------------------- Pieces */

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

function Person({
  name,
  colors,
  size = "2",
  muted,
  className,
}: {
  name: string
  colors: Map<string, AvatarColor>
  size?: "2" | "3" | "4"
  muted?: boolean
  className?: string
}) {
  return (
    <Avatar
      aria-hidden="true"
      size={size}
      color={muted ? "neutral" : (colors.get(name) ?? "indigo")}
      className={cn(muted && "text-[var(--hui-color-foreground-base-secondary)]", className)}
    >
      <AvatarFallback>{initials(name)}</AvatarFallback>
      <BlockPortrait name={name} />
    </Avatar>
  )
}

function Due({ doc, today }: { doc: PaneDocument; today: string }) {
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

function ClauseText({ runs, clean }: { runs: Run[]; clean: boolean }) {
  if (clean)
    return <>{runs.map((run) => (typeof run === "string" ? run : "ins" in run ? run.ins : "")).join("")}</>
  return (
    <>
      {runs.map((run, index) =>
        typeof run === "string" ? (
          <React.Fragment key={index}>{run}</React.Fragment>
        ) : "del" in run ? (
          <del key={index} className="text-[var(--caution)] decoration-[var(--caution)] decoration-1">
            <span className="sr-only">removed: </span>
            {run.del}
          </del>
        ) : (
          <ins
            key={index}
            className="text-[var(--ins)] [del+&]:ms-[0.3em] no-underline decoration-[var(--ins)] decoration-1 underline-offset-[3px] [text-decoration-line:underline]"
          >
            <span className="sr-only">added: </span>
            {run.ins}
          </ins>
        )
      )}
    </>
  )
}

const RAIL = [
  { label: "Approvals", icon: InboxIcon },
  { label: "Waiting on me", icon: SignatureIcon },
  { label: "Discussions", icon: MessageSquareIcon },
  { label: "All documents", icon: FileTextIcon },
] as const

type Queue = (typeof RAIL)[number]["label"]

interface ShellThreePaneProps {
  documents?: PaneDocument[]
  /** People who approve, with the tint of their initials. */
  people?: PanePerson[]
  /** The signed-in person. */
  me?: string
  /** The date the shell treats as today. */
  today?: string
  /** The document open first. */
  defaultSelectedId?: string
  /** Called after you approve or ask for changes, with the updated document. */
  onDecision?: (document: PaneDocument, decision: "approve" | "changes") => void
  /** Called when you reply on a clause. */
  onComment?: (documentId: string, clause: string, body: string) => void
  onRemind?: (documentId: string, recipient: string) => void
  onResolve?: (documentId: string, clause: string, resolved: boolean) => void
  className?: string
}

/* ---------------------------------------------------------------- Block */

export function ShellThreePane({
  documents: initialDocuments = DOCUMENTS,
  people = PEOPLE,
  me = "Ines Duarte",
  today = "2026-12-07",
  defaultSelectedId = "tidewater",
  onDecision,
  onComment,
  onRemind,
  onResolve,
  className,
}: ShellThreePaneProps) {
  const titleId = React.useId()
  const detailsId = React.useId()
  const isDesktop = useIsDesktop()
  const [documents, setDocuments] = React.useState(initialDocuments)
  const [selectedId, setSelectedId] = React.useState(defaultSelectedId)
  const [phoneView, setPhoneView] = React.useState<"list" | "document">("list")
  const [detailsOpen, setDetailsOpen] = React.useState(true)
  const [notice, setNotice] = React.useState<{ id: string; text: string; previous: PaneDocument } | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const detailsPanel = React.useRef<ResizablePanelHandle>(null)
  const listRef = React.useRef<HTMLDivElement>(null)

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const mine = (doc: PaneDocument) => waitingOn(doc)?.name === me
  const [queue, setQueue] = React.useState<Queue>("Approvals")
  const [query, setQuery] = React.useState("")
  const search = React.useRef<HTMLInputElement>(null)
  const byDue = (a: PaneDocument, b: PaneDocument) => (a.due ?? "9999").localeCompare(b.due ?? "9999")
  const allGroups: { label: string; glyph: Stage; rows: PaneDocument[] }[] = [
    { label: "Your turn", glyph: "In review", rows: documents.filter(mine).sort(byDue) },
    {
      label: "With others",
      glyph: "Draft",
      rows: documents.filter((doc) => !mine(doc) && !isDone(doc)).sort(byDue),
    },
    {
      label: "Ready to sign",
      glyph: "Approved",
      rows: documents.filter((doc) => doc.stage === "Approved").sort(byDue),
    },
    { label: "Signed", glyph: "Signed", rows: documents.filter((doc) => doc.stage === "Signed").sort(byDue) },
  ]
  const terms = query.trim().toLowerCase().split(/\s+/)
  const groups = allGroups
    .map((group) => ({
      ...group,
      rows: group.rows.filter((doc) => {
        if (queue === "Approvals" && doc.stage === "Signed") return false
        if (queue === "Waiting on me" && !mine(doc) && notice?.id !== doc.id) return false
        if (queue === "Discussions" && !doc.clauses.some((item) => item.thread?.length)) return false
        const content = [
          doc.name,
          doc.parties,
          doc.owner,
          doc.kind,
          doc.section,
          ...doc.clauses.map((item) => item.title),
          ...doc.approvals.map((person) => person.name),
        ]
          .join(" ")
          .toLowerCase()
        return terms.every((term) => content.includes(term))
      }),
    }))
    .filter((group) => group.rows.length > 0)
  const visible = groups.flatMap((group) => group.rows)
  const selected = visible.find((doc) => doc.id === selectedId) ?? visible[0]
  const nextUp = visible.find((doc) => mine(doc) && doc.id !== selected?.id)

  const changeQueue = (next: Queue) => {
    setQueue(next)
    setQuery("")
    setPhoneView("list")
  }

  const select = (id: string, focusRow = false) => {
    setSelectedId(id)
    if (!isDesktop) setPhoneView("document")
    if (focusRow)
      requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus())
  }

  const decideOn = React.useCallback(
    (doc: PaneDocument, decision: "approve" | "changes") => {
      const next = decide(doc, me, decision, today)
      setNotice({
        id: doc.id,
        text: decision === "approve" ? "You approved this" : "You asked for changes",
        previous: doc,
      })
      setDocuments((current) => current.map((item) => (item.id === doc.id ? next : item)))
      setAnnouncement(`${decision === "approve" ? "Approved" : "Asked for changes on"} ${doc.name}`)
      onDecision?.(next, decision)
    },
    [me, onDecision, today]
  )

  const reply = (doc: PaneDocument, clause: string, body: string) => {
    setDocuments((current) =>
      current.map((item) =>
        item.id === doc.id
          ? {
              ...item,
              clauses: item.clauses.map((entry) =>
                entry.number === clause
                  ? { ...entry, thread: [...(entry.thread ?? []), { author: me, at: "Just now", body }] }
                  : entry
              ),
            }
          : item
      )
    )
    setAnnouncement(`Reply added to clause ${clause}`)
    onComment?.(doc.id, clause, body)
  }

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 8000)
    return () => window.clearTimeout(timer)
  }, [notice])

  // A and R decide on the open document when it is your turn, anywhere outside a text field.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (!isDesktop && phoneView === "list") ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTyping(event.target) ||
        !selected ||
        !mine(selected)
      )
        return
      if (event.key === "a" || event.key === "A") decideOn(selected, "approve")
      else if (event.key === "r" || event.key === "R") decideOn(selected, "changes")
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  })

  const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const index = visible.findIndex((doc) => doc.id === selected?.id)
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const next =
        visible[Math.max(0, Math.min(visible.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)))]
      if (next) {
        setSelectedId(next.id)
        listRef.current?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus()
      }
    }
  }

  const toggleDetails = () => {
    const panel = detailsPanel.current
    if (!panel) return
    if (panel.isCollapsed()) panel.expand()
    else panel.collapse()
  }

  const list = (
    <div className="@container/queue flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id={titleId}
            data-slot="page-title"
            className="text-xl leading-7 font-semibold tracking-[-0.028em]"
          >
            {queue}
          </h2>
          <span className={cn(SECONDARY, "rounded-md bg-[var(--wash)] px-2 tabular-nums")}>
            {visible.length}
          </span>
        </div>
        <label className="relative flex items-center">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute start-3 z-10 size-4 text-[var(--hui-color-foreground-base-secondary)]"
          />
          <Input
            ref={search}
            type="search"
            aria-label="Find documents"
            placeholder="Find documents"
            className="ps-9"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && selected) select(selected.id, true)
            }}
          />
        </label>
        <div
          className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--wash)] p-1 lg:hidden"
          role="group"
          aria-label="Document queues"
        >
          {RAIL.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              aria-pressed={queue === label}
              onClick={() => changeQueue(label)}
              className={cn(
                "flex h-9 items-center justify-center rounded-[9px]",
                queue === label &&
                  "bg-[var(--page)] text-[var(--hui-color-foreground-accent-primary)] shadow-[var(--card)]",
                FOCUS
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div
        ref={listRef}
        onKeyDown={onListKeyDown}
        className="flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-2.5 pb-3"
      >
        {!visible.length && (
          <div className="grid justify-items-center gap-3 p-4 text-center">
            <p className={SECONDARY}>{query ? "No documents match your search." : "This queue is empty."}</p>
            <Button size="sm" variant="outline" onClick={() => changeQueue("All documents")}>
              All documents
            </Button>
          </div>
        )}
        {groups.map((group) => (
          <section key={group.label} aria-label={`${group.label}, ${group.rows.length}`}>
            <h3
              data-slot="group-title"
              className="flex h-8 items-center gap-2 rounded-[10px] bg-[var(--wash)] px-2.5 text-[13px] leading-5 font-medium"
            >
              <StageIcon stage={group.glyph} />
              {group.label}
              <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                {group.rows.length}
              </span>
            </h3>
            {group.rows.length === 0 ? (
              <p className={cn("px-2.5 py-3", SECONDARY)}>Nothing waiting on you. New requests land here.</p>
            ) : (
              <ul className="mt-1 flex flex-col gap-px">
                {group.rows.map((doc) => {
                  const active = doc.id === selected?.id && (isDesktop || phoneView === "document")
                  const late = lateBy(doc, today)
                  return (
                    <li key={doc.id}>
                      <button
                        type="button"
                        data-id={doc.id}
                        aria-current={active ? "true" : undefined}
                        tabIndex={doc.id === selected?.id ? 0 : -1}
                        onClick={() => select(doc.id)}
                        className={cn(
                          "grid w-full cursor-pointer grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-[10px] @max-[19rem]/queue:grid-cols-[28px_minmax(0,1fr)] @max-[19rem]/queue:gap-x-2 px-2.5 py-2 text-start motion-safe:transition-colors motion-safe:duration-150",
                          active
                            ? "bg-[var(--picked)] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--ins)_22%,transparent)]"
                            : "hover:bg-[var(--hover)]",
                          FOCUS
                        )}
                      >
                        <DocMark kind={doc.kind} signed={doc.stage === "Signed"} />
                        <span className="min-w-0">
                          <span className="line-clamp-2 text-sm leading-5 font-medium tracking-[-0.006em] [overflow-wrap:anywhere]">
                            {doc.name}
                          </span>
                          <span className={cn("block [overflow-wrap:anywhere] sm:line-clamp-3", SECONDARY)}>
                            <span className="@min-[19rem]/queue:hidden">
                              <span className="sr-only">Due </span>
                              <Due doc={doc} today={today} /> ·{" "}
                            </span>
                            {late > 0 && (
                              <span className="text-[var(--caution)]">{plural(late, "day")} late · </span>
                            )}
                            {statusLine(doc, today, me)}
                          </span>
                        </span>
                        <span className="self-start pt-px text-[13px] leading-5 @max-[19rem]/queue:hidden">
                          <span className="sr-only">Due </span>
                          <Due doc={doc} today={today} />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        ))}
      </div>
      <p className={cn("mt-auto px-5 pt-3 pb-4 text-pretty max-lg:hidden", SECONDARY)}>
        ↑ ↓ to move · A approve · R request changes
      </p>
    </div>
  )

  const docPane = selected ? (
    <DocumentPane
      key={selected.id}
      doc={selected}
      me={me}
      today={today}
      colors={colors}
      isDesktop={isDesktop}
      detailsOpen={detailsOpen}
      detailsId={detailsId}
      onToggleDetails={toggleDetails}
      onBack={() => {
        setPhoneView("list")
        requestAnimationFrame(() =>
          listRef.current?.querySelector<HTMLElement>(`[data-id="${selected.id}"]`)?.focus()
        )
      }}
      details={isDesktop ? undefined : <Details doc={selected} me={me} today={today} colors={colors} />}
      onDecide={(decision) => decideOn(selected, decision)}
      onReply={(clause, body) => reply(selected, clause, body)}
      onResolve={(number, resolved) => {
        setDocuments((current) =>
          current.map((item) =>
            item.id === selected.id
              ? {
                  ...item,
                  clauses: item.clauses.map((clause) =>
                    clause.number === number ? { ...clause, resolved } : clause
                  ),
                }
              : item
          )
        )
        setAnnouncement(`Thread ${number} ${resolved ? "resolved" : "reopened"}`)
        onResolve?.(selected.id, number, resolved)
      }}
      onRemind={(name) => {
        setDocuments((current) =>
          current.map((item) => (item.id === selected.id ? { ...item, reminded: true } : item))
        )
        setAnnouncement(`Reminded ${name}`)
        onRemind?.(selected.id, name)
      }}
      notice={notice?.id === selected.id ? notice : null}
      nextUp={nextUp}
      onNext={() => nextUp && select(nextUp.id, true)}
      onUndo={() => {
        if (!notice) return
        const { approvals, stage, note } = notice.previous
        setDocuments((current) =>
          current.map((item) => (item.id === notice.id ? { ...item, approvals, stage, note } : item))
        )
        setNotice(null)
        setAnnouncement("Decision undone")
      }}
    />
  ) : (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
      <DocMark kind="" />
      <p className="text-base font-medium">{query ? "No matching documents" : "You’re all caught up"}</p>
      <Button size="sm" variant="outline" onClick={() => changeQueue("All documents")}>
        Show all documents
      </Button>
    </div>
  )

  return (
    <TooltipProvider delay={250}>
      <div
        className={cn(
          TOKENS,
          "flex h-svh w-full flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased lg:flex-row [--hui-color-background-base-primary:var(--page)]",
          className
        )}
      >
        {/* The app's folded rail, as the sidebar shell leaves it. */}
        <nav
          aria-label="Workspace"
          className="hidden w-[60px] shrink-0 flex-col items-center gap-1 py-3 lg:flex"
        >
          <RectoMark className="mt-1 mb-4 size-5 text-[var(--hui-color-background-accent-emphasis)]" />
          <button
            type="button"
            aria-label="Search documents"
            title="Search documents"
            className={cn(
              "mb-2 flex size-9 cursor-pointer items-center justify-center rounded-[10px] hover:bg-[var(--hover)]",
              FOCUS
            )}
            onClick={() => search.current?.focus()}
          >
            <SearchIcon className="size-4" aria-hidden="true" />
          </button>
          {RAIL.map((item) => (
            <Tooltip key={item.label}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label={item.label}
                    onClick={() => changeQueue(item.label)}
                    aria-current={queue === item.label ? "page" : undefined}
                    className={cn(
                      "relative flex size-9 cursor-pointer items-center justify-center rounded-[10px]",
                      queue === item.label
                        ? "bg-[var(--page)] text-[var(--hui-color-foreground-accent-primary)] shadow-[var(--card)]"
                        : "text-[var(--hui-color-foreground-base-secondary)] hover:bg-[rgb(0_0_0/0.045)] hover:text-[var(--hui-color-foreground-base-primary)] dark:hover:bg-[rgb(255_255_255/0.05)]",
                      FOCUS
                    )}
                  />
                }
              >
                <item.icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
              </TooltipTrigger>
              <TooltipPopup side="right" showArrow={false} sideOffset={10} className="text-[13px]">
                {item.label}
              </TooltipPopup>
            </Tooltip>
          ))}
          <Avatar
            aria-label={`${me}, signed in`}
            role="img"
            size="4"
            color={colors.get(me) ?? "neutral"}
            className="mt-auto"
          >
            <AvatarFallback>{initials(me)}</AvatarFallback>
            <BlockPortrait name={me} />
          </Avatar>
        </nav>

        {/* Phones and tablets: a slim bar on the canvas instead of the rail. */}
        <div className="flex h-12 shrink-0 items-center gap-2.5 px-4 lg:hidden">
          <RectoMark className="size-5 text-[var(--hui-color-background-accent-emphasis)]" />
          <span className="min-w-0 flex-1 truncate text-sm leading-5 font-medium">Harrow Legal</span>
          <Avatar aria-label={`${me}, signed in`} role="img" size="3" color={colors.get(me) ?? "neutral"}>
            <AvatarFallback>{initials(me)}</AvatarFallback>
            <BlockPortrait name={me} />
          </Avatar>
        </div>
        <section aria-labelledby={titleId} className="min-h-0 min-w-0 flex-1 px-2 pb-2 lg:py-2 lg:ps-0">
          <div className="h-full overflow-hidden rounded-[18px] bg-[var(--page)] shadow-[var(--card)]">
            {isDesktop ? (
              <ResizablePanelGroup className="h-full" autoSaveId={undefined}>
                <ResizablePanel defaultSize={25} minSize={19} maxSize={34}>
                  {list}
                </ResizablePanel>
                <ResizableHandle aria-label="Resize the document list" className={PANE_DIVIDER} />
                <ResizablePanel defaultSize={51} minSize={38}>
                  {docPane}
                </ResizablePanel>
                <ResizableHandle
                  aria-label="Resize the details"
                  className={cn(PANE_DIVIDER, !detailsOpen && "before:-start-1")}
                />
                <ResizablePanel
                  id={detailsId}
                  panelRef={detailsPanel}
                  defaultSize={24}
                  minSize={19}
                  maxSize={32}
                  collapsible
                  collapsedSize={0}
                  className="data-collapsed:invisible"
                  onCollapse={() => setDetailsOpen(false)}
                  onExpand={() => setDetailsOpen(true)}
                >
                  {selected ? <Details doc={selected} me={me} today={today} colors={colors} /> : null}
                </ResizablePanel>
              </ResizablePanelGroup>
            ) : phoneView === "list" ? (
              list
            ) : (
              docPane
            )}
          </div>
        </section>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </TooltipProvider>
  )
}

/* -------------------------------------------------------- Document pane */

function DocumentPane({
  doc,
  me,
  today,
  colors,
  isDesktop,
  detailsOpen,
  detailsId,
  onToggleDetails,
  onBack,
  onDecide,
  onRemind,
  onResolve,
  onReply,
  notice,
  nextUp,
  onNext,
  onUndo,
  details,
}: {
  details?: React.ReactNode
  doc: PaneDocument
  me: string
  today: string
  colors: Map<string, AvatarColor>
  isDesktop: boolean
  detailsOpen: boolean
  detailsId: string
  onToggleDetails: () => void
  onBack: () => void
  onDecide: (decision: "approve" | "changes") => void
  onRemind: (name: string) => void
  onResolve: (number: string, resolved: boolean) => void
  onReply: (clause: string, body: string) => void
  notice: { text: string } | null
  nextUp?: PaneDocument
  onNext: () => void
  onUndo: () => void
}) {
  const headingId = React.useId()
  const [clean, setClean] = React.useState(false)
  const hasEdits = doc.clauses.some((clause) => clause.text.some((run) => typeof run !== "string"))
  const threaded = doc.clauses.find((clause) => clause.thread?.length && !clause.resolved)
  const [openThread, setOpenThread] = React.useState<string | null>(threaded?.number ?? null)
  const yourTurn = waitingOn(doc)?.name === me
  const waiting = waitingOn(doc)
  const done = doc.approvals.filter((approval) => approval.state === "approved").length

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-[var(--desk)]">
      <div className="flex h-14 shrink-0 items-center gap-2 px-3 sm:px-4">
        {!isDesktop && (
          <Button
            variant="link"
            size="icon-sm"
            aria-label="Back to approvals"
            onClick={onBack}
            className="text-[var(--hui-color-foreground-base-secondary)]"
          >
            <ArrowLeftIcon aria-hidden="true" />
          </Button>
        )}
        <p className="flex min-w-0 flex-1 items-center gap-2 text-[13px] leading-5">
          <StageIcon stage={doc.stage} />
          <span className="truncate font-medium">{doc.name}</span>
          <span className="shrink-0 text-[var(--hui-color-foreground-base-secondary)] tabular-nums max-sm:hidden">
            v{doc.version}
          </span>
        </p>
        {hasEdits && (
          <Button
            variant={clean ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={clean}
            aria-label="Clean copy"
            title="Clean copy"
            onClick={() => setClean(!clean)}
          >
            <BookOpen aria-hidden="true" />
            <span className="max-xl:hidden">Clean copy</span>
          </Button>
        )}
        {isDesktop && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleDetails}
            aria-expanded={detailsOpen}
            aria-controls={detailsId}
            aria-label={detailsOpen ? "Hide details" : "Show details"}
            className="text-[var(--hui-color-foreground-base-secondary)]"
          >
            {detailsOpen ? (
              <PanelRightCloseIcon aria-hidden="true" />
            ) : (
              <PanelRightOpenIcon aria-hidden="true" />
            )}
          </Button>
        )}
      </div>

      {/* Without the details below it, the page runs on under the decision bar instead of stopping short. */}
      <div className={cn("min-h-0 flex-1 overflow-y-auto px-3 sm:px-6", details ? "pb-20" : "flex flex-col")}>
        <article
          aria-labelledby={headingId}
          className={cn(
            "mx-auto max-w-[600px] rounded-[9px] bg-[var(--paper)] px-4 pt-5 pb-6 shadow-[var(--paper-edge)] [overflow-wrap:anywhere] sm:px-8 sm:pt-7 xl:px-10",
            !details && "w-full flex-1 rounded-b-none pb-28"
          )}
        >
          <div
            className={cn(
              SECONDARY,
              "mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-3"
            )}
          >
            <span className="inline-flex items-center gap-2">
              <DocMark small signed={doc.stage === "Signed"} />
              {doc.type}
            </span>
            <span className="tabular-nums">
              {doc.page} / {doc.pages}
            </span>
          </div>
          <h3
            id={headingId}
            data-slot="document-title"
            className="text-[clamp(1.5rem,2.2vw,2rem)] leading-[1.15] font-medium tracking-tight"
          >
            {doc.name}
          </h3>
          <p className={cn("mt-0.5", SECONDARY)}>{doc.parties}</p>

          <h4 data-slot="document-section" className="mt-6 text-[15px] leading-6 font-medium">
            {doc.section}
          </h4>
          <ol className="mt-2 flex flex-col gap-3">
            {doc.clauses.map((clause) => {
              const hasThread = Boolean(clause.thread?.length) && !clause.resolved
              const open = hasThread && openThread === clause.number
              return (
                <li
                  key={clause.number}
                  className="grid grid-cols-[29px_minmax(0,1fr)] text-sm leading-[23px] sm:grid-cols-[36px_minmax(0,1fr)] sm:text-[15px] sm:leading-6"
                >
                  <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                    {clause.number}
                  </span>
                  <div className="min-w-0">
                    {hasThread ? (
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenThread(open ? null : clause.number)}
                        className={cn(
                          "-mx-2 block w-[calc(100%+1rem)] cursor-pointer rounded-[8px] px-2 py-2 text-start motion-safe:transition-colors",
                          open
                            ? "bg-[var(--mark)] shadow-[inset_2px_0_0_var(--ins)]"
                            : "hover:bg-[var(--mark)]",
                          FOCUS
                        )}
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-medium">{clause.title}</span>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-[var(--hui-color-foreground-accent-primary)] tabular-nums">
                            <MessageSquareIcon aria-hidden="true" className="size-3.5 translate-y-[2px]" />
                            {clause.thread!.length}
                            <span className="sr-only">
                              {clause.thread!.length === 1 ? " comment" : " comments"}
                            </span>
                          </span>
                        </span>
                        <span className="block">
                          <ClauseText runs={clause.text} clean={clean} />
                        </span>
                      </button>
                    ) : (
                      <p>
                        <span className="font-medium">{clause.title}. </span>
                        <ClauseText runs={clause.text} clean={clean} />
                        {clause.resolved && (
                          <span className="ms-2 inline-flex items-center gap-1 text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
                            <CheckIcon aria-hidden="true" className="size-3.5" />
                            Thread resolved
                            <button
                              type="button"
                              className={cn("cursor-pointer rounded-md underline underline-offset-2", FOCUS)}
                              onClick={() => {
                                onResolve(clause.number, false)
                                setOpenThread(clause.number)
                              }}
                            >
                              Reopen
                            </button>
                          </span>
                        )}
                      </p>
                    )}
                    {open && (
                      <Thread
                        comments={clause.thread!}
                        me={me}
                        colors={colors}
                        onReply={(body) => onReply(clause.number, body)}
                        onResolve={() => {
                          onResolve(clause.number, true)
                          setOpenThread(null)
                        }}
                      />
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </article>
        {details && (
          <div className="mx-auto mt-4 max-w-[600px] rounded-[12px] bg-[var(--page)] shadow-[var(--card)]">
            {details}
          </div>
        )}
      </div>

      {/* The decision bar floats over the foot of the page. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-3">
        <div
          role="group"
          aria-label="Decision"
          className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-[14px] bg-[var(--bar)] p-1.5 sm:ps-3 text-[var(--bar-ink)] shadow-[var(--float)]"
        >
          {notice ? (
            <>
              <CheckIcon aria-hidden="true" className="size-4 shrink-0 text-[var(--bar-dim)]" />
              <span className="min-w-0 truncate ps-1 pe-2 text-[13px] leading-5">{notice.text}</span>
              <Button variant="ghost" size="sm" className={BAR_BUTTON} onClick={onUndo}>
                <UndoIcon aria-hidden="true" />
                Undo
              </Button>
              {nextUp && (
                <Button size="sm" onClick={onNext} className={LIGHT_BUTTON}>
                  <span className="max-sm:hidden">Next: </span>
                  <span className="max-w-40 truncate">{nextUp.name}</span>
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
              )}
            </>
          ) : yourTurn ? (
            <>
              <span className="flex items-center gap-[3px] pe-1 max-sm:hidden" aria-hidden="true">
                {doc.approvals.map((approval) => (
                  <span
                    key={approval.name}
                    className={cn(
                      "h-3 w-[3px] rounded-full",
                      approval.state === "approved"
                        ? "bg-[var(--bar-ink)]"
                        : approval.state === "waiting"
                          ? "bg-[var(--hui-color-background-accent-emphasis)]"
                          : "bg-[var(--bar-hover)]"
                    )}
                  />
                ))}
              </span>
              <span className="truncate pe-2 text-[13px] leading-5 max-xl:hidden">
                Your turn · {done} of {doc.approvals.length} approved
              </span>
              <Button
                variant="ghost"
                size="sm"
                className={BAR_BUTTON}
                onClick={() => onDecide("changes")}
                aria-keyshortcuts="R"
              >
                <CornerUpLeftIcon aria-hidden="true" />
                Request changes
              </Button>
              <Button
                size="sm"
                onClick={() => onDecide("approve")}
                aria-keyshortcuts="A"
                className={LIGHT_BUTTON}
              >
                <CheckIcon aria-hidden="true" />
                Approve
                <kbd aria-hidden="true" className="ms-0.5 font-sans text-[12px] opacity-60 max-sm:hidden">
                  A
                </kbd>
              </Button>
            </>
          ) : (
            <>
              <span className="truncate pe-2 text-[13px] leading-5">
                {waiting
                  ? `Waiting on ${first(waiting.name)} ${since(waiting.since, today)}`
                  : statusLine(doc, today, me)}
              </span>
              {waiting && (
                <Button
                  variant="ghost"
                  size="sm"
                  className={BAR_BUTTON}
                  disabled={doc.reminded}
                  onClick={() => onRemind(waiting.name)}
                >
                  {doc.reminded ? <CheckIcon aria-hidden="true" /> : <BellIcon aria-hidden="true" />}
                  {doc.reminded ? "Reminded" : "Nudge"} {first(waiting.name)}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function Thread({
  comments,
  me,
  colors,
  onReply,
  onResolve,
}: {
  comments: PaneComment[]
  me: string
  colors: Map<string, AvatarColor>
  onReply: (body: string) => void
  onResolve: () => void
}) {
  const [draft, setDraft] = React.useState("")
  const inputId = React.useId()
  const last = comments[comments.length - 1]
  return (
    <div className="mt-3 mb-1 rounded-[12px] border border-[var(--rule)] bg-[var(--paper)] p-3 font-normal shadow-xs sm:p-4">
      <ul className="flex flex-col gap-3">
        {comments.map((comment, index) => (
          <li key={index} className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-2.5">
            <Person name={comment.author} colors={colors} size="3" className="-mt-0.5" />
            <div className="min-w-0">
              <p className="flex items-baseline gap-2 text-[13px] leading-5">
                <span className="font-medium">{comment.author === me ? "You" : comment.author}</span>
                <span className="text-[var(--hui-color-foreground-base-secondary)]">{comment.at}</span>
              </p>
              <p className="text-sm leading-[21px]">{comment.body}</p>
            </div>
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex flex-wrap items-center gap-1.5"
        onSubmit={(event) => {
          event.preventDefault()
          if (!draft.trim()) return
          onReply(draft.trim())
          setDraft("")
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Reply to {first(last.author)}
        </label>
        <Input
          id={inputId}
          size="sm"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={`Reply to ${last.author === me ? "the thread" : first(last.author)}`}
          className="min-w-0 flex-1 basis-28 text-[13px]"
        />
        {draft.trim() ? (
          <Button type="submit" variant="accent" size="icon-sm" aria-label="Send reply">
            <Send aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResolve}
            className="text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]"
          >
            Resolve
          </Button>
        )}
      </form>
    </div>
  )
}

/* -------------------------------------------------------------- Details */

const STEP_WORDS: Record<ApprovalState, (approval: PaneApproval, today: string, me: string) => string> = {
  approved: (approval, today) => `Approved ${when(approval.since ?? today, today)}`,
  waiting: (approval, today, me) =>
    `${approval.name === me ? "Your" : "Their"} turn ${since(approval.since, today)}`,
  changes: (approval, today) => `Asked for changes ${when(approval.since ?? today, today)}`,
  queued: () => "Not asked yet",
}

function Details({
  doc,
  me,
  today,
  colors,
}: {
  doc: PaneDocument
  me: string
  today: string
  colors: Map<string, AvatarColor>
}) {
  const [showAll, setShowAll] = React.useState(false)
  const rows: [string, React.ReactNode][] = [
    [
      "Stage",
      <span key="stage" className="inline-flex items-center gap-2">
        <StageIcon stage={doc.stage} />
        {doc.stage}
      </span>,
    ],
    ["Due", <Due key="due" doc={doc} today={today} />],
    ["Owner", doc.owner === me ? "You" : doc.owner],
  ]
  const firstAsked = doc.approvals
    .map((approval) => approval.since)
    .filter(Boolean)
    .sort()[0]
  const activity = [
    ...doc.approvals
      .filter((approval) => approval.state === "approved" || approval.state === "changes")
      .map((approval) => ({
        who: approval.name,
        what: approval.state === "approved" ? "approved" : "asked for changes",
        at: approval.since ?? today,
      })),
    ...(firstAsked
      ? [{ who: doc.owner, what: `sent version ${doc.version} for approval`, at: firstAsked }]
      : []),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .map((entry) => ({ ...entry, at: when(entry.at, today) }))
  // Comments read newest first, above the decisions they led to.
  const commented = doc.clauses.flatMap((clause) =>
    (clause.thread ?? []).map((comment) => ({
      who: comment.author,
      what: `commented on ${clause.number}`,
      at: comment.at.toLowerCase() === "just now" ? "just now" : comment.at,
    }))
  )
  const entries = [...commented.reverse(), ...activity]

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto overscroll-contain px-4 pt-5 pb-4 xl:px-5">
      <h3
        data-slot="section-title"
        className="flex flex-wrap items-center justify-between gap-1 text-[15px] leading-5 font-medium"
      >
        Approvers
        <span className={cn(SECONDARY, "tabular-nums")}>
          {doc.approvals.filter((person) => person.state === "approved").length} of {doc.approvals.length}
        </span>
      </h3>
      <div className="mt-3 mb-2 flex gap-1.5" aria-hidden="true">
        {doc.approvals.map(({ name, state }) => (
          <span
            key={name}
            className={cn(
              "h-1 flex-1 rounded-full",
              state === "approved"
                ? "bg-emerald-500"
                : state === "waiting"
                  ? "bg-[var(--hui-color-background-accent-emphasis)]"
                  : state === "changes"
                    ? "bg-amber-500"
                    : "bg-[var(--rule)]"
            )}
          />
        ))}
      </div>
      <ol className="mt-3 flex flex-col">
        {doc.approvals.map((approval, index) => (
          <li key={approval.name} className="relative flex gap-3 pb-4 last:pb-0">
            {index < doc.approvals.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute start-[11.5px] top-8 bottom-1 w-px",
                  approval.state === "approved"
                    ? "bg-[var(--hui-color-foreground-base-primary)] opacity-25"
                    : "bg-[var(--rule)]"
                )}
              />
            )}
            <Person
              name={approval.name}
              colors={colors}
              size="3"
              muted={approval.state !== "approved"}
              className={cn(
                approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]",
                approval.state === "changes" &&
                  "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_2px_var(--page),0_0_0_3.5px_var(--caution)]"
              )}
            />
            <div className="min-w-0">
              <p className="truncate text-[13px] leading-5 font-medium">
                {approval.name}
                {approval.name === me && (
                  <span className="font-normal text-[var(--hui-color-foreground-base-secondary)]"> (you)</span>
                )}
              </p>
              <p className={cn(SECONDARY, approval.state === "changes" && "text-[var(--caution)]")}>
                {STEP_WORDS[approval.state](approval, today, me)}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <h3
        data-slot="section-title"
        className="mt-6 flex items-center gap-2 border-t border-[var(--rule)] pt-5 text-[15px] leading-5 font-medium"
      >
        Details
      </h3>
      <dl className="mt-1">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between gap-3 border-b border-[var(--rule)] py-2 text-[13px] leading-5 last:border-b-0"
          >
            <dt className="text-[var(--hui-color-foreground-base-secondary)]">{label}</dt>
            <dd className="truncate text-end">{value}</dd>
          </div>
        ))}
      </dl>

      <h3
        data-slot="section-title"
        className="mt-6 flex items-center gap-2 border-t border-[var(--rule)] pt-5 text-[15px] leading-5 font-medium"
      >
        <History aria-hidden="true" className="size-4" />
        Activity
      </h3>
      <ul className="mt-2 flex flex-col gap-2.5">
        {(showAll ? entries : entries.slice(0, 4)).map((entry, index) => (
          <li key={index} className="border-s border-[var(--rule)] ps-3 text-[13px] leading-5">
            <span className="font-medium">{entry.who === me ? "You" : first(entry.who)}</span>{" "}
            <span className="text-[var(--hui-color-foreground-base-secondary)]">
              {entry.what} · {entry.at}
            </span>
          </li>
        ))}
      </ul>
      {entries.length > 4 && (
        <Button
          variant="link"
          size="sm"
          onClick={() => setShowAll((value) => !value)}
          className="-ms-2.5 mt-1 w-fit gap-1 px-2.5 text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]"
        >
          {showAll ? "Show less" : `Show all ${entries.length}`}
          {showAll ? <ChevronUpIcon aria-hidden="true" /> : <ChevronDownIcon aria-hidden="true" />}
        </Button>
      )}
    </div>
  )
}

export type { ShellThreePaneProps, PaneDocument, PaneApproval, PaneClause, PaneComment, PanePerson, Run, Stage }
