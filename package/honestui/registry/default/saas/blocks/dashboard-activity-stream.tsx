"use client"

import * as React from "react"
import {
  ArrowUp as ArrowUpIcon,
  ChevronDown as ChevronDownIcon,
  CircleCheck,
  FileUp,
  GitBranch,
  ListFilter,
  MessageSquare,
  Search,
  Upload as UploadIcon,
  X as XIcon,
} from "honestui/icons"
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/default/ui/input-group"

/* ---------------------------------------------------------------- Types */

type Stage = "Draft" | "In review" | "Changes requested" | "Approved" | "Signed"

type ActivityKind = "approval" | "comment" | "stage" | "upload"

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

interface ActivityPerson {
  name: string
  color: AvatarColor
}

interface ActivityDocument {
  name: string
  /** A short type code drawn on the page mark, such as MSA or NDA. */
  kind: string
}

interface ActivityEvent {
  id: string
  /** Local time, ISO: "2026-12-07T09:41". */
  at: string
  /** Full name of who did it, matched against `people`. */
  person: string
  /** The document it happened to, matched against `documents`. */
  document: string
  kind: ActivityKind
  /** Approvals: approved, or sent back with changes. */
  decision?: "approved" | "changes"
  /** Stage changes: where it came from and went. */
  from?: Stage
  to?: Stage
  /** Comments: the words. */
  text?: string
  /** Uploads: the version number and page count. */
  version?: number
  pages?: number
}

interface DashboardActivityStreamProps {
  events?: ActivityEvent[]
  /** Events that arrive after the page opens, with the delay before each. They wait behind "N new" until revealed. */
  incoming?: { delay: number; event: ActivityEvent }[]
  people?: ActivityPerson[]
  documents?: ActivityDocument[]
  /** The signed-in person, shown as "You". */
  me?: string
  /** ISO date of today. The strip shows the 14 days ending here. */
  today?: string
  /** The workspace name used in the copy. */
  workspace?: string
  /** Called when someone opens a document from the stream. */
  onOpenDocument?: (document: string) => void
  navigation?: PageNavigation
  className?: string
}

/* ----------------------------------------------------------------- Data */

const PEOPLE: ActivityPerson[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const DOCUMENTS: ActivityDocument[] = [
  { name: "Harrow MSA v4", kind: "MSA" },
  { name: "Kiln data processing addendum", kind: "DPA" },
  { name: "Kiln order form 2027", kind: "ORD" },
  { name: "Tidewater renewal 2027", kind: "RNW" },
  { name: "Osprey Rail NDA", kind: "NDA" },
  { name: "Fathom Lab statement of work", kind: "SOW" },
  { name: "Nomen brand guidelines", kind: "POL" },
  { name: "Alder & Co lease", kind: "LSE" },
  { name: "Q4 pricing policy", kind: "POL" },
  { name: "Bract supplier terms", kind: "TRM" },
  { name: "Sundial security review", kind: "SEC" },
]

const MSA = "Harrow MSA v4"
const DPA = "Kiln data processing addendum"
const ORD = "Kiln order form 2027"
const RNW = "Tidewater renewal 2027"
const NDA = "Osprey Rail NDA"
const SOW = "Fathom Lab statement of work"
const BRAND = "Nomen brand guidelines"
const LEASE = "Alder & Co lease"
const PRICING = "Q4 pricing policy"
const BRACT = "Bract supplier terms"
const SUNDIAL = "Sundial security review"

let seq = 0
const up = (at: string, person: string, document: string, version: number, pages: number): ActivityEvent => ({
  id: `a${++seq}`,
  at,
  person,
  document,
  kind: "upload",
  version,
  pages,
})
const move = (at: string, person: string, document: string, from: Stage, to: Stage): ActivityEvent => ({
  id: `a${++seq}`,
  at,
  person,
  document,
  kind: "stage",
  from,
  to,
})
const ok = (at: string, person: string, document: string, moved?: [Stage, Stage]): ActivityEvent => ({
  id: `a${++seq}`,
  at,
  person,
  document,
  kind: "approval",
  decision: "approved",
  from: moved?.[0],
  to: moved?.[1],
})
const back = (at: string, person: string, document: string): ActivityEvent => ({
  id: `a${++seq}`,
  at,
  person,
  document,
  kind: "approval",
  decision: "changes",
  from: "In review",
  to: "Changes requested",
})
const say = (at: string, person: string, document: string, text: string): ActivityEvent => ({
  id: `a${++seq}`,
  at,
  person,
  document,
  kind: "comment",
  text,
})

const EVENTS: ActivityEvent[] = [
  // Tuesday 24 November
  up("2026-11-24T09:20", "Mara Osei", BRAND, 3, 24),
  move("2026-11-24T09:31", "Mara Osei", BRAND, "Draft", "In review"),
  up("2026-11-24T11:02", "Jonas Weck", LEASE, 1, 32),
  ok("2026-11-24T15:10", "Mara Osei", BRAND),
  say(
    "2026-11-24T16:40",
    "Ines Duarte",
    LEASE,
    "The break clause in 14.2 needs a notice period. Jonas, can you ask their agent?"
  ),
  // Wednesday 25 November
  up("2026-11-25T10:05", "Jonas Weck", LEASE, 2, 32),
  move("2026-11-25T10:12", "Jonas Weck", LEASE, "Draft", "In review"),
  up("2026-11-25T11:45", "Lena Fischer", MSA, 4, 18),
  say(
    "2026-11-25T14:30",
    "Tomás Aller",
    LEASE,
    "Rent review is fine. The service charge cap is what I care about, and it is there."
  ),
  // Thursday 26 November
  say(
    "2026-11-26T09:15",
    "Ines Duarte",
    BRAND,
    "Logo spacing on page 4 is off by a few points. Fine to fix after signing."
  ),
  up("2026-11-26T13:20", "Priya Nair", DPA, 1, 6),
  move("2026-11-26T13:26", "Priya Nair", DPA, "Draft", "In review"),
  up("2026-11-26T16:05", "Sam Okafor", NDA, 1, 3),
  // Friday 27 November
  ok("2026-11-27T10:40", "Tomás Aller", LEASE),
  ok("2026-11-27T11:58", "Ines Duarte", BRAND, ["In review", "Approved"]),
  move("2026-11-27T15:30", "Sam Okafor", NDA, "Draft", "In review"),
  move("2026-11-27T16:20", "Ines Duarte", BRAND, "Approved", "Signed"),
  // Monday 30 November
  ok("2026-11-30T09:10", "Priya Nair", DPA),
  say(
    "2026-11-30T09:35",
    "Ines Duarte",
    LEASE,
    "I will take this one this week. Still waiting on the agent for the break clause."
  ),
  up("2026-11-30T14:05", "Tomás Aller", PRICING, 2, 5),
  move("2026-11-30T14:12", "Tomás Aller", PRICING, "Draft", "In review"),
  say("2026-11-30T16:44", "Mara Osei", PRICING, "Do we need Brand to approve this, or only Finance and Sales?"),
  // Tuesday 1 December
  ok("2026-12-01T09:05", "Lena Fischer", MSA),
  ok("2026-12-01T10:30", "Lena Fischer", NDA),
  ok("2026-12-01T11:15", "Sam Okafor", PRICING),
  up("2026-12-01T13:00", "Priya Nair", BRACT, 1, 14),
  say("2026-12-01T15:40", "Tomás Aller", MSA, "A liability cap at 12 months of fees works for Finance."),
  up("2026-12-01T17:10", "Jonas Weck", SUNDIAL, 1, 8),
  move("2026-12-01T17:14", "Jonas Weck", SUNDIAL, "Draft", "In review"),
  // Wednesday 2 December
  ok("2026-12-02T09:30", "Sam Okafor", NDA, ["In review", "Approved"]),
  ok("2026-12-02T10:50", "Lena Fischer", SUNDIAL),
  say(
    "2026-12-02T14:20",
    "Ines Duarte",
    PRICING,
    "Brand does not need to sign. Mara, I will keep you on as a viewer."
  ),
  say("2026-12-02T16:00", "Mara Osei", PRICING, "Works for me."),
  // Thursday 3 December
  up("2026-12-03T09:12", "Tomás Aller", RNW, 2, 9),
  move("2026-12-03T09:15", "Tomás Aller", RNW, "Draft", "In review"),
  ok("2026-12-03T09:40", "Tomás Aller", RNW),
  say(
    "2026-12-03T11:30",
    "Lena Fischer",
    MSA,
    "My part is approved. Tomás, it is with you for the pricing schedule."
  ),
  say("2026-12-03T12:10", "Jonas Weck", SUNDIAL, "The pen-test report is attached as appendix B."),
  say("2026-12-03T14:45", "Sam Okafor", RNW, "The pricing table matches what they agreed on the call."),
  say(
    "2026-12-03T15:20",
    "Priya Nair",
    DPA,
    "Annex 2 lists sub-processors from 2025. Kiln sent the new list, so I swapped it in."
  ),
  up("2026-12-03T16:05", "Priya Nair", DPA, 2, 6),
  say("2026-12-03T17:35", "Mara Osei", BRAND, "Spacing is fixed in the annex to the signed copy."),
  // Friday 4 December
  back("2026-12-04T10:02", "Lena Fischer", DPA),
  say(
    "2026-12-04T10:03",
    "Lena Fischer",
    DPA,
    "Clause 7.2 still says 30 days for breach notice. Kiln agreed to 72 hours on the call."
  ),
  say("2026-12-04T13:30", "Ines Duarte", RNW, "Reading it over the weekend."),
  say("2026-12-04T15:10", "Sam Okafor", NDA, "Sending it for signature on Monday."),
  // Saturday 5 December
  back("2026-12-05T11:20", "Priya Nair", SUNDIAL),
  say(
    "2026-12-05T11:22",
    "Priya Nair",
    SUNDIAL,
    "Two findings are still open: SSO enforcement and log retention."
  ),
  // Sunday 6 December
  up("2026-12-06T18:05", "Jonas Weck", SOW, 1, 11),
  // Monday 7 December
  say("2026-12-07T08:50", "Jonas Weck", SOW, "Milestone 3 still has no acceptance date. Asking Fathom today."),
  up("2026-12-07T09:05", "Ines Duarte", MSA, 5, 18),
  say(
    "2026-12-07T09:12",
    "Ines Duarte",
    MSA,
    "The pricing schedule now has the volume tiers. Tomás, over to you."
  ),
  say("2026-12-07T09:40", "Tomás Aller", MSA, "Looking at it after the 10:00."),
  say("2026-12-07T09:58", "Lena Fischer", DPA, "Can we fix 7.2 before it goes back to Priya?"),
  up("2026-12-07T10:12", "Sam Okafor", ORD, 1, 2),
  move("2026-12-07T10:15", "Sam Okafor", ORD, "Draft", "In review"),
]

const INCOMING: { delay: number; event: ActivityEvent }[] = [
  { delay: 2500, event: ok("2026-12-07T10:31", "Tomás Aller", MSA) },
  { delay: 7000, event: say("2026-12-07T10:33", "Priya Nair", DPA, "On it. A new draft by lunch.") },
]

const KIND_ICONS = { approval: CircleCheck, stage: GitBranch, comment: MessageSquare, upload: FileUp }
const KINDS: { value: ActivityKind; label: string; short?: string }[] = [
  { value: "approval", label: "Approvals" },
  { value: "stage", label: "Stage changes", short: "Stages" },
  { value: "comment", label: "Comments" },
  { value: "upload", label: "Uploads" },
]

/* -------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the documents table uses. */
const TOKENS =
  "[--caution:#a85400] [--rule:rgb(0_0_0/0.08)] [--thread:rgb(0_0_0/0.1)] [--wash:#f5f5f6] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--col:rgb(0_0_0/0.16)] [--col-off:rgb(0_0_0/0.06)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--hui-color-background-base-primary))] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--hui-color-background-base-primary))] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--bar:#1b1b1d] [--bar-ink:#ffffff] dark:[--caution:#ffb454] dark:[--rule:rgb(255_255_255/0.09)] dark:[--thread:rgb(255_255_255/0.12)] dark:[--wash:#1e1e20] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--col:rgb(255_255_255/0.28)] dark:[--col-off:rgb(255_255_255/0.07)] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--hui-color-background-base-primary))] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_16%,var(--hui-color-background-base-primary))] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--bar:#2b2b2e]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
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

const toDate = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`)
const addDays = (iso: string, count: number) =>
  new Date(toDate(iso).getTime() + count * DAY).toISOString().slice(0, 10)

function dayTitle(iso: string, today: string) {
  const date = toDate(iso)
  const ago = Math.round((toDate(today).getTime() - date.getTime()) / DAY)
  const long = `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
  if (ago === 0) return { lead: "Today", rest: long }
  if (ago === 1) return { lead: "Yesterday", rest: long }
  return { lead: long, rest: "" }
}

function shortDay(iso: string) {
  const date = toDate(iso)
  return `${WEEKDAYS[date.getUTCDay()].slice(0, 3)} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()].slice(0, 3)}`
}

const first = (name: string) => name.split(" ")[0]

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

/** Events newest first, in runs per document within each day. */
function toDays(events: ActivityEvent[]) {
  const sorted = [...events].sort((a, b) =>
    a.at === b.at ? b.id.localeCompare(a.id) : b.at.localeCompare(a.at)
  )
  const days: { day: string; runs: { document: string; events: ActivityEvent[] }[]; count: number }[] = []
  for (const event of sorted) {
    const day = event.at.slice(0, 10)
    let bucket = days[days.length - 1]
    if (!bucket || bucket.day !== day) {
      bucket = { day, runs: [], count: 0 }
      days.push(bucket)
    }
    bucket.count += 1
    const run = bucket.runs.find((item) => item.document === event.document)
    if (run) run.events.push(event)
    else bucket.runs.push({ document: event.document, events: [event] })
  }
  return days
}

/* --------------------------------------------------------------- Pieces */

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

/** The mark on the thread for one event. */
function EventNode({ event, color }: { event: ActivityEvent; color: AvatarColor }) {
  if (event.kind === "stage" && event.to) return <StageIcon stage={event.to} className="size-4" />
  if (event.kind === "approval")
    return (
      <StageIcon stage={event.decision === "changes" ? "Changes requested" : "Approved"} className="size-4" />
    )
  if (event.kind === "upload") {
    return (
      <span className="flex size-4 items-center justify-center rounded-full bg-[var(--wash)] shadow-[inset_0_0_0_1px_var(--sheet-edge)]">
        <UploadIcon aria-hidden="true" className="size-2.5 text-[var(--hui-color-foreground-base-secondary)]" />
      </span>
    )
  }
  return (
    <Avatar aria-hidden="true" color={color} size="3" className="ring-2 ring-[var(--surface)]">
      <AvatarFallback>{initials(event.person)}</AvatarFallback>
      <BlockPortrait name={event.person} />
    </Avatar>
  )
}

function StageName({ stage }: { stage: Stage }) {
  return (
    <span className="inline-flex items-baseline gap-1 whitespace-nowrap text-[var(--hui-color-foreground-base-primary)]">
      <StageIcon stage={stage} className="relative top-[2px]" />
      {stage}
    </span>
  )
}

function time(at: string) {
  return at.slice(11, 16)
}

/* ---------------------------------------------------------------- Block */

export function DashboardActivityStream({
  events: initialEvents = EVENTS,
  incoming = INCOMING,
  people = PEOPLE,
  documents = DOCUMENTS,
  me = "Ines Duarte",
  today = "2026-12-07",
  workspace = "Harrow Legal",
  onOpenDocument,
  navigation,
  className,
}: DashboardActivityStreamProps) {
  const titleId = React.useId()
  const stripId = React.useId()
  const filterId = React.useId()
  const [showFilters, setShowFilters] = React.useState(false)
  const reduce = useReducedMotion()

  const [events, setEvents] = React.useState(initialEvents)
  const [pending, setPending] = React.useState<ActivityEvent[]>([])
  const [fresh, setFresh] = React.useState<Set<string>>(() => new Set())
  const [query, setQuery] = React.useState("")
  const [personFilter, setPersonFilter] = React.useState<string[]>([])
  const [kindFilter, setKindFilter] = React.useState<string[]>([])
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set())
  const [activeDay, setActiveDay] = React.useState(today)
  const [hoverDay, setHoverDay] = React.useState<string | null>(null)
  const [focusDay, setFocusDay] = React.useState(today)
  const [announcement, setAnnouncement] = React.useState("")
  const dayRefs = React.useRef(new Map<string, HTMLElement>())
  const barRefs = React.useRef(new Map<string, HTMLButtonElement>())

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const kindsByDoc = React.useMemo(() => new Map(documents.map((doc) => [doc.name, doc.kind])), [documents])
  const who = (name: string) => (name === me ? "You" : first(name))

  // New events wait behind the pill, so the page never jumps while someone reads.
  React.useEffect(() => {
    const timers = incoming.map(({ delay, event }) =>
      window.setTimeout(
        () =>
          setPending((current) =>
            current.some((item) => item.id === event.id) ? current : [event, ...current]
          ),
        delay
      )
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [incoming])

  React.useEffect(() => {
    if (fresh.size === 0) return
    const timer = window.setTimeout(() => setFresh(new Set()), 2400)
    return () => window.clearTimeout(timer)
  }, [fresh])

  const search = query.trim().toLowerCase()
  const containsText = React.useCallback(
    (event: ActivityEvent) =>
      !search ||
      [event.document, event.person, event.text, event.to, event.from, event.kind].some((field) =>
        field?.toLowerCase().includes(search)
      ),
    [search]
  )
  const matches = React.useCallback(
    (event: ActivityEvent) =>
      containsText(event) &&
      (personFilter.length === 0 || personFilter.includes(event.person)) &&
      (kindFilter.length === 0 || kindFilter.includes(event.kind)),
    [personFilter, kindFilter, containsText]
  )

  const filtered = React.useMemo(() => events.filter(matches), [events, matches])
  const allDays = React.useMemo(() => toDays(filtered), [filtered])
  // The stream opens on the most recent days; older ones load as the strip or the button asks.
  const [earliest, setEarliest] = React.useState<string | null>(null)
  const [jumpTarget, setJumpTarget] = React.useState<string | null>(null)
  const recent = allDays[Math.min(allDays.length, 4) - 1]?.day ?? today
  const floor = earliest && earliest < recent ? earliest : recent
  const days = React.useMemo(() => allDays.filter((bucket) => bucket.day >= floor), [allDays, floor])
  const olderDays = allDays.length - days.length
  const filtering = personFilter.length > 0 || kindFilter.length > 0 || Boolean(search)

  // The fourteen days on the strip, oldest first.
  const strip = React.useMemo(() => {
    const span = Array.from({ length: 14 }, (_, index) => addDays(today, index - 13))
    return span.map((day) => {
      const all = events.filter((event) => event.at.startsWith(day))
      return { day, total: all.length, shown: all.filter(matches).length }
    })
  }, [events, matches, today])
  const peak = Math.max(4, ...strip.map((item) => item.total + (item.day === today ? pending.length : 0)))
  const busiest = strip.reduce((best, item) => (item.shown > best.shown ? item : best), strip[0])
  const shownTotal = strip.reduce((sum, item) => sum + item.shown, 0)

  const personCounts = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const event of events) {
      if (containsText(event) && (kindFilter.length === 0 || kindFilter.includes(event.kind)))
        counts.set(event.person, (counts.get(event.person) ?? 0) + 1)
    }
    return counts
  }, [events, kindFilter, containsText])

  const kindCounts = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const event of events) {
      if (containsText(event) && (personFilter.length === 0 || personFilter.includes(event.person)))
        counts.set(event.kind, (counts.get(event.kind) ?? 0) + 1)
    }
    return counts
  }, [events, personFilter, containsText])

  // The strip follows the day at the top of the reading area.
  React.useEffect(() => {
    const nodes = [...dayRefs.current.values()]
    if (nodes.length === 0 || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        const day = visible[0]?.target.getAttribute("data-day")
        if (day) setActiveDay(day)
      },
      { rootMargin: "-15% 0px -70% 0px" }
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [days])

  // A day that had to be loaded first is jumped to once it is drawn.
  React.useEffect(() => {
    if (!jumpTarget || !dayRefs.current.has(jumpTarget)) return
    setJumpTarget(null)
    jumpTo(jumpTarget)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpTarget, days])

  function jumpTo(day: string) {
    if (day < floor) {
      setEarliest(day)
      setJumpTarget(day)
      return
    }
    const node = dayRefs.current.get(day)
    if (!node) return
    setActiveDay(day)
    node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
    node.querySelector<HTMLElement>("[data-day-title]")?.focus({ preventScroll: true })
  }

  const available = strip.filter((item) => item.shown > 0)
  const tabDay = available.some((item) => item.day === focusDay) ? focusDay : available.at(-1)?.day

  function onStripKey(event: React.KeyboardEvent, index: number) {
    const current = available.findIndex((item) => item.day === strip[index].day)
    const target = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: available.length - 1 }
    if (!Object.hasOwn(target, event.key)) return
    event.preventDefault()
    const next = available[target[event.key as keyof typeof target]]
    if (next) barRefs.current.get(next.day)?.focus()
  }

  function reveal() {
    if (pending.length === 0) return
    setEvents((current) => [...pending, ...current])
    setFresh(new Set(pending.map((event) => event.id)))
    // Whoever is filtered out of view still arrives, just not on screen.
    const hidden = pending.filter((event) => !matches(event)).length
    setAnnouncement(
      `${plural(pending.length, "new event")} added to today.${hidden ? ` ${hidden} hidden by your filters.` : ""}`
    )
    setPending([])
    requestAnimationFrame(() => jumpTo(today))
  }

  function clearFilters() {
    setPersonFilter([])
    setKindFilter([])
    setQuery("")
  }

  function renderEvent(event: ActivityEvent, last: boolean) {
    const actor = who(event.person)
    return (
      <motion.li
        key={event.id}
        layout={reduce ? false : "position"}
        initial={fresh.has(event.id) ? { opacity: 0, y: -10 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        className="relative grid grid-cols-[1.5rem_minmax(0,1fr)_auto] gap-x-2 pb-5 last:pb-0 sm:gap-x-3"
      >
        {/* The thread between events of one document. */}
        {!last && (
          <span
            aria-hidden="true"
            className="absolute top-5 bottom-[-2px] left-[11.5px] w-px bg-[var(--thread)]"
          />
        )}
        <span className="relative flex h-5 items-center justify-center">
          <EventNode event={event} color={colors.get(event.person) ?? "neutral"} />
        </span>
        <div
          className={cn(
            "min-w-0 max-w-full justify-self-start rounded-[8px] text-[14px] leading-5 motion-safe:transition-colors motion-safe:duration-500",
            fresh.has(event.id) && "-mx-1.5 bg-[var(--picked)] px-1.5"
          )}
        >
          <p className="text-[var(--hui-color-foreground-base-secondary)]">
            <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">{actor}</span>{" "}
            {event.kind === "approval" &&
              (event.decision === "changes" ? (
                <span className="text-[var(--caution)]">asked for changes</span>
              ) : (
                "approved"
              ))}
            {event.kind === "comment" && "commented"}
            {event.kind === "upload" && (
              <>
                uploaded version {event.version}
                {event.pages ? <span> · {event.pages} pages</span> : null}
              </>
            )}
            {event.kind !== "comment" && event.kind !== "upload" && event.from && event.to && (
              <>
                {event.kind === "stage" &&
                  (event.to === "Signed"
                    ? "signed it"
                    : event.from === "Draft"
                      ? "sent it for review"
                      : "moved it")}
                <span className="ms-2 inline-flex flex-wrap items-baseline gap-x-1.5">
                  <span className="whitespace-nowrap">
                    <StageName stage={event.from} />
                  </span>
                  <span className="inline-flex items-baseline gap-x-1.5 whitespace-nowrap">
                    <span aria-hidden="true">→</span>
                    <span className="sr-only">to</span>
                    <StageName stage={event.to} />
                  </span>
                </span>
              </>
            )}
          </p>
          {event.kind === "comment" && event.text && (
            <blockquote className="mt-2 max-w-[36rem] rounded-[12px] rounded-tl-sm bg-[var(--neutral)] px-3.5 py-2.5 text-[14px] leading-[21px] text-[var(--hui-color-foreground-base-primary)]">
              {event.text}
            </blockquote>
          )}
        </div>
        <time
          dateTime={event.at}
          className="text-[13px] leading-5 tabular-nums text-[var(--hui-color-foreground-base-secondary)]"
        >
          {time(event.at)}
        </time>
      </motion.li>
    )
  }

  function renderRun(day: string, run: { document: string; events: ActivityEvent[] }) {
    const key = `${day}:${run.document}`
    const open = expanded.has(key)
    const limit = 4
    const shown = open || run.events.length <= limit ? run.events : run.events.slice(0, limit - 1)
    const more = run.events.length - shown.length
    const lastStage = run.events.find((event) => event.to)?.to
    const signed = run.events.some((event) => event.to === "Signed")
    const people = [...new Set(run.events.map((event) => event.person))]
    return (
      <li key={key} className="min-w-0">
        <div className="min-w-0">
          <div className="mb-5 flex items-center gap-3">
            <DocMark kind={kindsByDoc.get(run.document) ?? "DOC"} signed={signed} />
            <div className="min-w-0 flex-1">
              <h4 data-slot="run-title" className="text-[16px] leading-[22px] font-semibold tracking-[-0.02em]">
                {onOpenDocument ? (
                  <button
                    type="button"
                    onClick={() => onOpenDocument(run.document)}
                    className="cursor-pointer rounded-[6px] text-start outline-none hover:underline hover:underline-offset-2 focus-visible:[outline:var(--hui-focus-ring)]"
                  >
                    {run.document}
                  </button>
                ) : (
                  run.document
                )}
              </h4>
              <p className={cn(SECONDARY, "mt-0.5")}>
                {plural(run.events.length, "event")} · {list(people.map(who))}
              </p>
            </div>
            {lastStage && (
              <span className="rounded-[8px] border border-[var(--line)] px-2 py-1 text-[12px] max-sm:hidden">
                <StageName stage={lastStage} />
              </span>
            )}
          </div>
          <ul className="flex flex-col sm:ms-[42px]">
            {shown.map((event, index) => renderEvent(event, index === shown.length - 1 && more === 0))}
          </ul>
          {run.events.length > limit && (
            <button
              type="button"
              aria-expanded={open}
              onClick={() =>
                setExpanded((current) => {
                  const next = new Set(current)
                  if (next.has(key)) next.delete(key)
                  else next.add(key)
                  return next
                })
              }
              className="relative mt-1 ms-8 inline-flex sm:ms-[78px] cursor-pointer items-center gap-1 rounded-[6px] text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
            >
              {open ? "Show less" : plural(more, "earlier event")}
              <ChevronDownIcon aria-hidden="true" className={cn("size-3.5", open && "rotate-180")} />
            </button>
          )}
        </div>
      </li>
    )
  }

  const hovered = strip.find((item) => item.day === (hoverDay ?? ""))

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
        <WorkspaceBar navigation={navigation} />
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
            <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
              Activity
            </h2>
            <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              Document updates and conversations in {workspace}.
            </p>
          </div>
          <InputGroup className="w-full sm:w-[18rem]">
            <InputGroupAddon>
              <Search aria-hidden="true" className="size-4" />
            </InputGroupAddon>
            <InputGroupInput
              aria-label="Search activity"
              placeholder="Search activity"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-label="Clear search" onClick={() => setQuery("")}>
                  <XIcon aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
        </header>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-7">
          <aside
            aria-label="Filter activity"
            className={cn(PANEL, "p-4 sm:p-5 lg:[@media(min-height:690px)]:sticky lg:top-5")}
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <p id={stripId} className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
                    Last 14 days
                  </p>
                  <p className={cn(SECONDARY, "tabular-nums max-sm:text-[12px]")} aria-live="polite">
                    {hovered ? (
                      <>
                        <span className="text-[var(--hui-color-foreground-base-primary)]">
                          {shortDay(hovered.day)}
                        </span>{" "}
                        ·{" "}
                        {filtering
                          ? `${hovered.shown} of ${plural(hovered.total, "event")}`
                          : plural(hovered.total, "event")}
                      </>
                    ) : (
                      <>
                        {plural(shownTotal, "event")}
                        {busiest.shown > 0 && (
                          <>
                            {" "}
                            <span className="max-sm:hidden">
                              · busiest{" "}
                              <span className="text-[var(--hui-color-foreground-base-primary)]">
                                {shortDay(busiest.day)}
                              </span>
                            </span>
                          </>
                        )}
                      </>
                    )}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  aria-controls={filterId}
                  aria-expanded={showFilters}
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  <ListFilter aria-hidden="true" />
                  Filters
                  {kindFilter.length + personFilter.length
                    ? ` (${kindFilter.length + personFilter.length})`
                    : ""}
                </Button>
              </div>
              <div
                role="group"
                aria-labelledby={stripId}
                className="mt-3 flex gap-0"
                onMouseLeave={() => setHoverDay(null)}
              >
                {strip.map((item, index) => {
                  const date = toDate(item.day)
                  const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6
                  const isToday = item.day === today
                  const active = item.day === activeDay
                  const waiting = isToday ? pending.length : 0
                  // Heights are shares of the plot, so the plot can grow with the screen.
                  const share = (count: number) => (count / peak) * 100
                  const height = (count: number) => (count === 0 ? "0px" : `max(4px, ${share(count)}%)`)
                  const label = `${shortDay(item.day)}, ${filtering ? `${item.shown} of ${item.total}` : item.total} ${item.total === 1 ? "event" : "events"}`
                  return (
                    <button
                      key={item.day}
                      ref={(node) => {
                        if (node) barRefs.current.set(item.day, node)
                        else barRefs.current.delete(item.day)
                      }}
                      type="button"
                      tabIndex={item.day === tabDay ? 0 : -1}
                      aria-label={label}
                      aria-current={active ? "date" : undefined}
                      disabled={item.shown === 0}
                      onClick={() => jumpTo(item.day)}
                      onFocus={() => {
                        setFocusDay(item.day)
                        setHoverDay(item.day)
                      }}
                      onBlur={() => setHoverDay(null)}
                      onMouseEnter={() => setHoverDay(item.day)}
                      onKeyDown={(event) => onStripKey(event, index)}
                      className="group/day flex min-w-0 flex-1 cursor-pointer flex-col items-stretch gap-2 rounded-[8px] px-[3px] pt-1 sm:px-0.5 pb-0.5 outline-none hover:bg-[var(--hover)] focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-default disabled:hover:bg-transparent"
                    >
                      <span className="relative mx-auto flex h-[58px] w-full flex-col justify-end lg:h-[90px]">
                        {waiting > 0 && (
                          <motion.span
                            initial={{ opacity: 0, height: 0 }}
                            animate={{
                              opacity: 1,
                              height: `${share(item.total + waiting) - share(item.total)}%`,
                            }}
                            className="w-full rounded-t-[4px] outline-1 -outline-offset-1 outline-[var(--hui-color-background-accent-emphasis)] outline-dashed"
                          />
                        )}
                        <span
                          className="relative w-full overflow-hidden rounded-[4px] bg-[var(--col-off)] motion-safe:transition-[height] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                          style={{ height: height(item.total) }}
                        >
                          <span
                            className={cn(
                              "absolute inset-x-0 bottom-0 rounded-[4px] motion-safe:transition-[height,background-color] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
                              active
                                ? "bg-[var(--hui-color-background-accent-emphasis)]"
                                : "bg-[#a4c0fc] group-hover/day:bg-blue-500 dark:bg-[#405f9d] dark:group-hover/day:bg-blue-300"
                            )}
                            style={{ height: item.total ? `${(item.shown / item.total) * 100}%` : 0 }}
                          />
                        </span>
                        {item.total === 0 && <span className="h-px w-full bg-[var(--rule)]" />}
                      </span>
                      <span
                        className={cn(
                          "-mx-[3px] h-4 text-center text-[12px] leading-4 tabular-nums",
                          active || isToday
                            ? "text-[var(--hui-color-foreground-base-primary)]"
                            : "text-[var(--hui-color-foreground-base-secondary)]",
                          weekend && !active && "opacity-70",
                          active && "font-medium"
                        )}
                      >
                        {index % 2 === 0 && !isToday ? (
                          <span className="sr-only">{date.getUTCDate()}</span>
                        ) : (
                          date.getUTCDate()
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div id={filterId} className={showFilters ? "" : "max-lg:hidden"}>
              <div className="mt-4 border-t border-[var(--line)] pt-4">
                <div className="flex min-h-8 items-center justify-between">
                  <p className="text-[14px] font-semibold">Event type</p>
                  {filtering && (
                    <Button
                      variant="link"
                      size="sm"
                      className="px-0 text-[var(--ink-blue)]"
                      onClick={clearFilters}
                    >
                      Clear all
                    </Button>
                  )}
                </div>
                <div
                  role="group"
                  aria-label="Kinds"
                  className="-mx-1 mt-1 grid grid-cols-2 gap-1 lg:grid-cols-1"
                >
                  {KINDS.map((kind) => {
                    const Icon = KIND_ICONS[kind.value]
                    const selected = kindFilter.includes(kind.value)
                    return (
                      <button
                        type="button"
                        key={kind.value}
                        aria-pressed={selected}
                        onClick={() =>
                          setKindFilter((items) =>
                            selected ? items.filter((value) => value !== kind.value) : [...items, kind.value]
                          )
                        }
                        className={cn(
                          "flex min-h-9 cursor-pointer items-center gap-2 rounded-[9px] px-2 text-start text-[13px] font-medium outline-none transition-colors focus-visible:[outline:var(--hui-focus-ring)]",
                          selected
                            ? "bg-[var(--soft-blue)] text-[var(--ink-blue)]"
                            : "hover:bg-[var(--neutral)]"
                        )}
                      >
                        <Icon aria-hidden="true" className="size-4 shrink-0 max-[400px]:hidden" />
                        <span className="max-sm:hidden">{kind.label}</span>
                        <span className="sm:hidden">{kind.short ?? kind.label}</span>
                        <span className={cn(SECONDARY, "ms-auto tabular-nums")}>
                          {kindCounts.get(kind.value) ?? 0}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="mt-4 border-t border-[var(--line)] pt-4">
                <p className="text-[14px] font-semibold">People</p>
                <div role="group" aria-label="People" className="mt-2.5 flex flex-wrap gap-1.5">
                  {people.map((person) => {
                    const on = personFilter.includes(person.name)
                    const label = `${person.name === me ? "You" : person.name}, ${personCounts.get(person.name) ?? 0} events`
                    return (
                      <button
                        type="button"
                        key={person.name}
                        aria-pressed={on}
                        aria-label={label}
                        title={label}
                        onClick={() =>
                          setPersonFilter((items) =>
                            on ? items.filter((name) => name !== person.name) : [...items, person.name]
                          )
                        }
                        className={cn(
                          "flex size-8 cursor-pointer items-center justify-center rounded-full outline-none transition-opacity focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2",
                          on && "ring-2 ring-[var(--ink-blue)]",
                          !on &&
                            personFilter.length > 0 &&
                            "opacity-50 grayscale hover:opacity-100 hover:grayscale-0"
                        )}
                      >
                        <Avatar aria-hidden="true" color={person.color} size="4">
                          <AvatarFallback>{initials(person.name)}</AvatarFallback>
                          <BlockPortrait name={person.name} />
                        </Avatar>
                      </button>
                    )
                  })}
                </div>
                {personFilter.length > 0 && (
                  <p className={cn(SECONDARY, "mt-2")}>{list(personFilter.map(who))}</p>
                )}
              </div>
            </div>
          </aside>
          <div className="min-w-0">
            {/* New events wait here until asked for. */}
            <div className="pointer-events-none sticky top-4 z-20 flex h-0 justify-center">
              <AnimatePresence>
                {pending.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 6 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-auto"
                  >
                    <Button
                      onClick={reveal}
                      size="sm"
                      className="rounded-full bg-[var(--bar)] px-3.5 text-[var(--bar-ink)] shadow-[var(--float)] hover:bg-[var(--bar)]"
                    >
                      <ArrowUpIcon aria-hidden="true" />
                      {pending.length} new
                      <span className="sr-only"> {pending.length === 1 ? "event" : "events"}, show them</span>
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <p aria-live="polite" className="sr-only">
              {pending.length > 0 ? `${plural(pending.length, "new event")} waiting.` : ""} {announcement}
            </p>

            <div>
              {days.length === 0 ? (
                <div className="flex flex-col items-center gap-1 py-16 text-center">
                  <p className="text-sm leading-5 font-medium">Nothing matches in the last 14 days</p>
                  <p className={SECONDARY}>Try a different search or clear your filters.</p>
                  <Button variant="link" size="sm" className="mt-2" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </div>
              ) : (
                <ol className="flex flex-col gap-8">
                  {days.map((bucket) => {
                    const title = dayTitle(bucket.day, today)
                    return (
                      <li
                        key={bucket.day}
                        data-day={bucket.day}
                        ref={(node) => {
                          if (node) dayRefs.current.set(bucket.day, node)
                          else dayRefs.current.delete(bucket.day)
                        }}
                        className="scroll-mt-6"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-3">
                          <h3
                            data-day-title=""
                            data-slot="day-title"
                            tabIndex={-1}
                            className="rounded-[6px] text-[18px] leading-6 font-semibold tracking-[-0.025em] outline-none focus-visible:[outline:var(--hui-focus-ring)]"
                          >
                            {title.lead}
                            {title.rest && (
                              <span className="ms-2 text-[14px] font-normal tracking-normal text-[var(--hui-color-foreground-base-secondary)]">
                                {title.rest}
                              </span>
                            )}
                          </h3>
                          <span className={cn(SECONDARY, "tabular-nums")}>
                            {plural(bucket.count, "event")}
                            <span className="max-sm:hidden"> on {plural(bucket.runs.length, "document")}</span>
                          </span>
                        </div>
                        <ul className={cn(PANEL, "divide-y divide-[var(--line)] px-4 sm:px-6 [&>li]:py-5")}>
                          {bucket.runs.map((run) => renderRun(bucket.day, run))}
                        </ul>
                      </li>
                    )
                  })}
                </ol>
              )}
              {olderDays > 0 && (
                <div className="mt-10 flex items-center gap-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const next = allDays[allDays.length - 1]?.day
                      if (next) setEarliest(next)
                    }}
                  >
                    Show {plural(olderDays, "earlier day")}
                  </Button>
                  <span className={SECONDARY}>
                    Back to {shortDay(allDays[allDays.length - 1].day)}, or pick a day on the strip.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}

export type {
  ActivityDocument,
  ActivityEvent,
  ActivityKind,
  ActivityPerson,
  DashboardActivityStreamProps,
  Stage,
}
