"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import {
  Archive as ArchiveIcon,
  ArchiveRestore as ArchiveRestoreIcon,
  Bell as BellIcon,
  ChartColumn as ChartIcon,
  Check as CheckIcon,
  CheckCheck as CheckCheckIcon,
  ChevronDown as ChevronDownIcon,
  CircleCheck as CircleCheckIcon,
  Clock as ClockIcon,
  FileText as FileTextIcon,
  Mail as MailIcon,
  MailOpen as MailOpenIcon,
  Plus as PlusIcon,
  SendHorizontal as SendIcon,
  Undo2 as UndoIcon,
  X as XIcon,
} from "honestui/icons"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { RectoMark } from "@/registry/default/blocks/components/recto-mark"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import { Popover, PopoverPopup, PopoverTitle, PopoverTrigger } from "@/registry/default/ui/popover"
import { Tabs, TabsList, TabsTab } from "@/registry/default/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/registry/default/ui/toggle-group"

/* --------------------------------------------------------------- Types */

/**
 * approval: asked you to approve. reminder: nudged you about an approval. mention: named you in a comment.
 * changes: sent a document back. late: a document waiting on you is past due. approved, signed, comment: news.
 */
type InboxKind = "approval" | "reminder" | "mention" | "changes" | "late" | "approved" | "signed" | "comment"

interface InboxItem {
  id: string
  kind: InboxKind
  /** Who did it. Leave empty for notices from Recto itself, such as lateness. */
  who?: string
  /** What happened, written to follow the person's first name. */
  text: string
  document: string
  /** A short type code drawn on the page mark, such as MSA or NDA. */
  docKind: string
  /** A quoted comment or clause. */
  quote?: string
  /** The clause the quote comes from, such as 4.2. */
  clause?: string
  /** ISO date and time. */
  at: string
  /** ISO date the document is due, used for "Before it's due" snoozing. */
  due?: string
  read: boolean
}

interface ItemState extends InboxItem {
  archived: boolean
  /** ISO date and time it comes back. */
  snoozedUntil?: string
  done?: "approved" | "replied"
  reply?: string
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

type Tab = "inbox" | "snoozed" | "archived"

interface NotificationsPanelProps {
  navigation?: Partial<Record<"documents" | "approvals" | "reports" | "newDocument", string>>
  items?: InboxItem[]
  /** People who appear in the inbox, with the tint of their initials. */
  people?: Person[]
  /** The signed-in person. */
  me?: string
  /** The date and time the inbox treats as now. */
  now?: string
  /** Opens with the inbox showing. The bell reopens it. Defaults to true. */
  defaultOpen?: boolean
  /** Called when you approve from the inbox. */
  onApprove?: (item: InboxItem) => void
  /** Called by Review and Open, to go to the document. */
  onOpenDocument?: (item: InboxItem) => void
  /** Called with your reply to a mention. */
  onReply?: (item: InboxItem, text: string) => void
  /** Called after any change to read, snoozed or archived items, with every item. */
  onItemsChange?: (items: ItemState[]) => void
  className?: string
}

/* ---------------------------------------------------------------- Data */

const PEOPLE: Person[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const ITEMS: InboxItem[] = [
  {
    id: "n1",
    kind: "reminder",
    who: "Tomás Aller",
    text: "is waiting on your approval",
    document: "Tidewater renewal 2027",
    docKind: "RNW",
    quote: "Renewal at 2026 rates with a 3% cap. Section 2 is the only change.",
    at: "2026-12-07T09:12",
    due: "2026-12-09",
    read: false,
  },
  {
    id: "n2",
    kind: "mention",
    who: "Lena Fischer",
    text: "mentioned you",
    document: "Harrow MSA v4",
    docKind: "MSA",
    quote: "@Ines can we keep the 45-day notice here? Tidewater asked twice.",
    clause: "4.2",
    at: "2026-12-07T08:40",
    due: "2026-12-11",
    read: false,
  },
  {
    id: "n3",
    kind: "late",
    text: "5 days late, waiting on you",
    document: "Alder & Co lease",
    docKind: "LSE",
    at: "2026-12-07T08:00",
    due: "2026-12-02",
    read: false,
  },
  {
    id: "n4",
    kind: "changes",
    who: "Priya Nair",
    text: "asked for changes",
    document: "Sundial security review",
    docKind: "SEC",
    quote: "Two findings are still open. Breach notice should be 48 hours, as in Kiln.",
    at: "2026-12-05T16:20",
    due: "2026-12-08",
    read: true,
  },
  {
    id: "n5",
    kind: "approved",
    who: "Lena Fischer",
    text: "approved",
    document: "Osprey Rail NDA",
    docKind: "NDA",
    at: "2026-12-04T11:30",
    read: true,
  },
  {
    id: "n6",
    kind: "comment",
    who: "Jonas Weck",
    text: "commented",
    document: "Fathom Lab statement of work",
    docKind: "SOW",
    quote: "Milestones are in schedule B now.",
    at: "2026-12-03T14:05",
    read: true,
  },
  {
    id: "n7",
    kind: "signed",
    who: "Mara Osei",
    text: "signed",
    document: "Nomen brand guidelines",
    docKind: "POL",
    at: "2026-11-27T10:00",
    read: true,
  },
]

/** Rows on the page behind the inbox. */
const PAGE_ROWS = [
  {
    name: "Alder & Co lease",
    kind: "LSE",
    status: "Waiting on you since 30 Nov",
    late: "5 days late",
    due: "2 Dec",
    approvers: ["Tomás Aller", "Ines Duarte"],
    done: 1,
  },
  {
    name: "Tidewater renewal 2027",
    kind: "RNW",
    status: "Waiting on you since Friday",
    due: "9 Dec",
    approvers: ["Tomás Aller", "Ines Duarte"],
    done: 1,
  },
  {
    name: "Harrow MSA v4",
    kind: "MSA",
    status: "Waiting on Tomás since Thursday",
    due: "11 Dec",
    approvers: ["Lena Fischer", "Tomás Aller", "Sam Okafor"],
    done: 1,
  },
  {
    name: "Q4 pricing policy",
    kind: "POL",
    status: "Waiting on you since Wednesday",
    due: "15 Dec",
    approvers: ["Sam Okafor", "Ines Duarte", "Mara Osei"],
    done: 1,
  },
  {
    name: "Kiln order form 2027",
    kind: "ORD",
    status: "Waiting on Tomás since this morning",
    due: "8 Jan",
    approvers: ["Tomás Aller", "Ines Duarte"],
    done: 0,
  },
  {
    name: "Sundial security review",
    kind: "SEC",
    status: "Priya flagged two open findings",
    due: "Tomorrow",
    approvers: ["Lena Fischer", "Priya Nair"],
    done: 1,
  },
  {
    name: "Fathom Lab statement of work",
    kind: "SOW",
    status: "Jonas is drafting · 11 pages",
    due: "18 Dec",
    approvers: ["Tomás Aller", "Ines Duarte"],
    done: 0,
  },
  {
    name: "Bract supplier terms",
    kind: "TRM",
    status: "Priya is drafting · 14 pages",
    due: "21 Dec",
    approvers: ["Jonas Weck", "Lena Fischer"],
    done: 0,
  },
  {
    name: "Osprey Rail NDA",
    kind: "NDA",
    status: "All 2 approved · ready to send for signature",
    due: "14 Dec",
    approvers: ["Lena Fischer", "Sam Okafor"],
    done: 2,
  },
]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. Popups carry them too. */
const TOKENS =
  "[--canvas:#f5f5f6] [--page:#ffffff] [--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--rule:rgb(0_0_0/0.08)] [--wash:#f4f4f5] [--face:#ffffff] [--tab:#ffffff] [--hover:rgb(0_0_0/0.035)] [--nav:rgb(0_0_0/0.05)] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] dark:[--canvas:#0c0c0d] dark:[--page:#151516] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1a1a1c] dark:[--face:#232325] dark:[--tab:#262628] dark:[--hover:rgb(255_255_255/0.05)] dark:[--nav:rgb(255_255_255/0.07)] dark:[--sheet:#262628] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--bar:#2b2b2e]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const BAR_BUTTON =
  "text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] not-disabled:active:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const dateOf = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`)
const days = (from: string, to: string) => Math.round((dateOf(to).getTime() - dateOf(from).getTime()) / DAY)
const addDays = (iso: string, count: number) =>
  new Date(dateOf(iso).getTime() + count * DAY).toISOString().slice(0, 10)
const dayDate = (iso: string) =>
  dateOf(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
const first = (name: string) => name.split(" ")[0]
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)

function when(iso: string, now: string) {
  const ago = days(iso, now)
  if (ago <= 0) return iso.slice(11, 16)
  if (ago === 1) return "Yesterday"
  if (ago < 7) return WEEKDAYS[dateOf(iso).getUTCDay()].slice(0, 3)
  return dateOf(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
}

function until(iso: string, now: string) {
  const ahead = days(now, iso)
  const time = iso.slice(11, 16)
  if (ahead === 0) return `today at ${time}`
  if (ahead === 1) return `tomorrow at ${time}`
  return `${dayDate(iso)} at ${time}`
}

/** What a person can do from the card itself. */
const actionable = (item: ItemState) =>
  item.kind === "approval" || item.kind === "reminder" || item.kind === "late"
    ? "approve"
    : item.kind === "mention"
      ? "reply"
      : item.kind === "changes"
        ? "review"
        : null

/* -------------------------------------------------------------- Pieces */

function StageDot({ kind }: { kind: "review" | "changes" | "approved" | "late" }) {
  if (kind === "approved")
    return (
      <svg aria-hidden="true" className="size-3 shrink-0" fill="none" viewBox="0 0 14 14">
        <circle cx="7" cy="7" r="6.5" fill="var(--hui-color-background-success-emphasis)" />
        <path
          d="m4.4 7.2 1.8 1.8 3.5-3.7"
          stroke="var(--hui-color-foreground-success-emphasis)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </svg>
    )
  if (kind === "changes")
    return (
      <svg aria-hidden="true" className="size-3 shrink-0" fill="none" viewBox="0 0 14 14">
        <circle cx="7" cy="7" r="5.75" stroke="var(--caution)" strokeWidth="1.5" fill="var(--face)" />
        <path d="M7 3.5a3.5 3.5 0 1 1-3.5 3.5H7Z" fill="var(--caution)" />
      </svg>
    )
  if (kind === "late")
    return (
      <svg aria-hidden="true" className="size-3 shrink-0" fill="none" viewBox="0 0 14 14">
        <circle cx="7" cy="7" r="6.5" fill="var(--caution)" />
        <path d="M7 3.8v3.4l2 1.2" stroke="var(--face)" strokeLinecap="round" strokeWidth="1.5" />
      </svg>
    )
  return (
    <svg aria-hidden="true" className="size-3 shrink-0" fill="none" viewBox="0 0 14 14">
      <circle
        cx="7"
        cy="7"
        r="5.75"
        stroke="var(--hui-color-background-accent-emphasis)"
        strokeWidth="1.5"
        fill="var(--face)"
      />
      <path d="M7 3.5a3.5 3.5 0 0 1 0 7Z" fill="var(--hui-color-background-accent-emphasis)" />
    </svg>
  )
}

/** The document, with its state tucked into the corner when that is the news. */
function Mark({ item }: { item: ItemState }) {
  const badge =
    item.kind === "changes" ? "changes" : item.kind === "approved" || item.kind === "signed" ? "approved" : null
  return (
    <span className="relative mt-0.5 h-fit shrink-0">
      {item.who ? (
        <Avatar aria-hidden="true" size="5">
          <AvatarFallback>{initials(item.who)}</AvatarFallback>
          <BlockPortrait name={item.who} />
        </Avatar>
      ) : (
        <DocMark kind={item.docKind} />
      )}
      {badge && (
        <span className="absolute -end-1.5 -top-1 rounded-full bg-[var(--item-bg,var(--face))] p-[1.5px]">
          <StageDot kind={badge} />
        </span>
      )}
    </span>
  )
}

/* Snooze: three quick picks, one tied to the due date, or a day and a time. */

const TIMES = ["09:00", "13:00", "17:00"]

function SnoozePicker({
  item,
  now,
  onSnooze,
}: {
  item: ItemState
  now: string
  onSnooze: (until: string) => void
}) {
  const today = now.slice(0, 10)
  const [open, setOpen] = React.useState(false)
  const [day, setDay] = React.useState(addDays(today, 1))
  const [time, setTime] = React.useState("09:00")
  const dayChoices = Array.from({ length: 7 }, (_, index) => addDays(today, index + 1))
  const hour = Number(now.slice(11, 13))
  const nextMonday = addDays(today, (8 - dateOf(today).getUTCDay()) % 7 || 7)
  const quick = [
    hour < 17 ? { label: "Later today", at: `${today}T17:00` } : null,
    { label: "Tomorrow morning", at: `${addDays(today, 1)}T09:00` },
    item.due && days(today, item.due) >= 2
      ? { label: "The day before it’s due", at: `${addDays(item.due, -1)}T09:00` }
      : null,
    { label: "Next week", at: `${nextMonday}T09:00` },
  ].filter(Boolean) as { label: string; at: string }[]

  const pick = (at: string) => {
    setOpen(false)
    onSnooze(at)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="link"
            size="icon-sm"
            aria-label={`Snooze ${item.document}`}
            className="size-8 text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--nav)] [&_svg]:size-4 [&_svg]:text-current"
          />
        }
      >
        <ClockIcon aria-hidden="true" />
      </PopoverTrigger>
      <PopoverPopup
        side="bottom"
        align="end"
        sideOffset={6}
        aria-label={`Snooze ${item.document}`}
        className={cn(
          TOKENS,
          "w-[288px] max-w-[calc(100vw-16px)] rounded-[14px] border-0 bg-[var(--face)] p-1.5 shadow-[var(--float)]"
        )}
      >
        <PopoverTitle className="px-2.5 pt-1.5 pb-1 text-[13px] leading-5 font-medium">
          Bring it back
        </PopoverTitle>
        <ul className="flex flex-col">
          {quick.map((option) => (
            <li key={option.label}>
              <button
                type="button"
                onClick={() => pick(option.at)}
                className="flex h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-2.5 text-start text-[13px] leading-5 outline-none hover:bg-[var(--hover)] focus-visible:bg-[var(--hover)] focus-visible:[outline:var(--hui-focus-ring)]"
              >
                {option.label}
                <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                  {days(today, option.at) === 0
                    ? option.at.slice(11, 16)
                    : `${dayDate(option.at).slice(0, 3)} ${option.at.slice(11, 16)}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mx-2.5 my-1.5 h-px bg-[var(--rule)]" />
        <div className="px-1 pt-1 pb-1">
          <p className="px-1.5 text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
            Or pick a day and time
          </p>
          <ToggleGroup
            aria-label="Day"
            value={[day]}
            onValueChange={(value) => value[0] && setDay(String(value[0]))}
            className="mt-2 grid w-full grid-cols-7 gap-0.5"
          >
            {dayChoices.map((choice) => (
              <ToggleGroupItem
                key={choice}
                value={choice}
                aria-label={dayDate(choice)}
                className="h-11 min-w-0 rounded-[8px] border-0 bg-transparent px-0 shadow-none data-pressed:bg-[var(--hui-color-foreground-base-primary)] data-pressed:text-[var(--hui-color-background-base-primary)]"
              >
                <span className="flex flex-col items-center leading-4">
                  <span className="text-[13px] opacity-70">
                    {WEEKDAYS[dateOf(choice).getUTCDay()].slice(0, 2)}
                  </span>
                  <span className="text-[13px] font-medium tabular-nums">{dateOf(choice).getUTCDate()}</span>
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ToggleGroup
            aria-label="Time"
            value={[time]}
            onValueChange={(value) => value[0] && setTime(String(value[0]))}
            className="mt-1.5 grid w-full grid-cols-3 gap-1 rounded-[10px] bg-[var(--wash)] p-0.5"
          >
            {TIMES.map((choice) => (
              <ToggleGroupItem
                key={choice}
                value={choice}
                className="h-7 min-w-0 rounded-[8px] border-0 bg-transparent text-[13px] tabular-nums shadow-none data-pressed:bg-[var(--tab)] data-pressed:shadow-[var(--card)]"
              >
                {choice}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div className="mt-2.5 flex items-center justify-between gap-2 ps-1.5">
            <span className={cn(SECONDARY, "tabular-nums")}>
              {dayDate(day)}, {time}
            </span>
            <Button size="sm" variant="secondary" onClick={() => pick(`${day}T${time}`)}>
              Snooze
            </Button>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  )
}

/* ---------------------------------------------------------------- Block */

interface Notice {
  text: string
  previous?: ItemState[]
}

export function NotificationsPanel({
  items: initialItems = ITEMS,
  people = PEOPLE,
  me = "Ines Duarte",
  now = "2026-12-07T09:41",
  defaultOpen = true,
  onApprove,
  onOpenDocument,
  navigation,
  onReply,
  onItemsChange,
  className,
}: NotificationsPanelProps) {
  const titleId = React.useId()
  const [open, setOpen] = React.useState(defaultOpen)
  const [tab, setTab] = React.useState<Tab>("inbox")
  const [items, setItems] = React.useState<ItemState[]>(() =>
    initialItems.map((item) => ({ ...item, archived: false }))
  )
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const [replying, setReplying] = React.useState<string | null>(null)
  const documentsPane = React.useRef<HTMLElement>(null)
  const [review, setReview] = React.useState<InboxItem | null>(null)
  const [replyText, setReplyText] = React.useState("")
  const [showEarlier, setShowEarlier] = React.useState(false)
  const [wide, setWide] = React.useState(true)
  const [filter, setFilter] = React.useState("All")
  const [expanded, setExpanded] = React.useState(true)
  const [active, setActive] = React.useState<string | null>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const list = React.useRef<HTMLUListElement>(null)
  const reduced = useReducedMotion()

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const today = now.slice(0, 10)

  // The panel opens beside the bell on wide screens and under it on phones.
  React.useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)")
    const sync = () => setWide(query.matches)
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 8000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const inbox = items.filter((item) => !item.archived && !item.snoozedUntil)
  const snoozed = items.filter((item) => !item.archived && item.snoozedUntil)
  const archived = items.filter((item) => item.archived)
  const unread = inbox.filter((item) => !item.read).length
  const shown = tab === "inbox" ? inbox : tab === "snoozed" ? snoozed : archived
  const todays = shown.filter((item) => days(item.at, today) === 0)
  const earlier = shown.filter((item) => days(item.at, today) !== 0)
  const visibleEarlier = tab !== "inbox" || showEarlier || todays.length === 0 ? earlier : []
  const order = [...todays, ...visibleEarlier].map((item) => item.id)
  const focusable = active && order.includes(active) ? active : order[0]

  function update(next: ItemState[]) {
    setItems(next)
    onItemsChange?.(next)
  }

  function change(id: string, patch: Partial<ItemState>, text?: string) {
    const next = items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    setNotice(text ? { text, previous: items } : null)
    // Keep keyboard focus in the list when the focused card leaves it.
    if (patch.archived !== undefined || "snoozedUntil" in patch) {
      const index = order.indexOf(id)
      const neighbour = order[index + 1] ?? order[index - 1]
      if (neighbour) setActive(neighbour)
      window.requestAnimationFrame(() =>
        (neighbour
          ? list.current?.querySelector<HTMLElement>(`[data-item="${neighbour}"]`)
          : popup.current
        )?.focus()
      )
    }
    update(next)
  }

  const undo = React.useCallback(() => {
    if (!notice?.previous) return
    setItems(notice.previous)
    onItemsChange?.(notice.previous)
    setNotice({ text: "Undone." })
  }, [notice, onItemsChange])

  React.useEffect(() => {
    if (!notice?.previous || !open) return
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea")) return
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault()
        undo()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [notice, open, undo])

  function markAllRead() {
    if (!unread) return
    setNotice({ text: `Marked ${unread} as read.`, previous: items })
    update(items.map((item) => (!item.archived && !item.snoozedUntil ? { ...item, read: true } : item)))
  }

  function approve(item: ItemState) {
    change(item.id, { done: "approved", read: true })
    setNotice({ text: `Approved ${item.document}.`, previous: items })
    onApprove?.(item)
  }

  function sendReply(item: ItemState) {
    const text = replyText.trim()
    if (!text) return
    change(item.id, { done: "replied", reply: text, read: true })
    setReplying(null)
    setReplyText("")
    onReply?.(item, text)
  }

  function reviewItem(item: InboxItem) {
    if (onOpenDocument) onOpenDocument(item)
    else {
      setReview(item)
      setOpen(false)
      documentsPane.current?.scrollTo({ top: 0 })
    }
  }

  function onItemKeyDown(event: React.KeyboardEvent<HTMLElement>, item: ItemState) {
    if (event.target !== event.currentTarget) return
    const index = order.indexOf(item.id)
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const next = order[index + (event.key === "ArrowDown" ? 1 : -1)]
      if (next) {
        setActive(next)
        list.current?.querySelector<HTMLElement>(`[data-item="${next}"]`)?.focus()
      }
    } else if (event.key === "e" && tab !== "archived") {
      event.preventDefault()
      change(item.id, { archived: true, read: true, snoozedUntil: undefined }, `Archived ${item.document}.`)
    } else if (event.key === "u") {
      event.preventDefault()
      change(item.id, { read: !item.read })
    } else if (event.key === "Enter") {
      event.preventDefault()
      change(item.id, { read: true })
      reviewItem(item)
    }
  }

  function renderItem(item: ItemState) {
    const action = actionable(item)
    const who = item.who ? first(item.who) : null
    const fresh = !item.read
    const isSnoozed = Boolean(item.snoozedUntil)
    return (
      <motion.li
        key={item.id}
        layout={reduced ? false : "position"}
        initial={false}
        exit={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, height: 0, marginTop: 0, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }
        }
        transition={{ layout: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }}
        className="overflow-visible"
      >
        <article
          data-item={item.id}
          tabIndex={item.id === focusable ? 0 : -1}
          aria-label={`${fresh ? "Unread. " : ""}${who ?? item.document} ${who ? `${item.text}, ${item.document}` : item.text}`}
          onFocus={(event) => event.target === event.currentTarget && setActive(item.id)}
          onKeyDown={(event) => onItemKeyDown(event, item)}
          className={cn(
            "group/item relative flex gap-3 rounded-[15px] p-3 sm:p-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[background-color,box-shadow] motion-safe:duration-200",
            fresh
              ? "bg-[var(--face)] shadow-[var(--card)] [--item-bg:var(--face)]"
              : "[--item-bg:var(--wash)] hover:bg-[var(--hover)]"
          )}
        >
          <Mark item={item} />
          <div className="min-w-0 flex-1">
            <div className="flex items-start gap-2">
              <p className="min-w-0 flex-1 text-[13px] leading-5">
                {who ? (
                  <>
                    <span className="font-medium">{who}</span>{" "}
                    <span className="text-[var(--hui-color-foreground-base-secondary)]">{item.text}</span>
                  </>
                ) : (
                  <span className="text-[var(--caution)]">
                    {item.text.charAt(0).toUpperCase() + item.text.slice(1)}
                  </span>
                )}
              </p>
              <span className="flex shrink-0 items-center gap-1.5 pt-px">
                <span className="text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)] tabular-nums pointer-coarse:invisible">
                  {isSnoozed
                    ? `Back ${until(item.snoozedUntil!, now).replace(" at ", " ")}`
                    : when(item.at, now)}
                </span>
                {fresh && (
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-[var(--hui-color-background-accent-emphasis)]"
                  />
                )}
              </span>
            </div>
            <p
              className={cn(
                "mt-0.5 truncate text-[15px] leading-5 tracking-[-0.015em]",
                fresh ? "font-medium" : "text-[var(--hui-color-foreground-base-primary)]"
              )}
            >
              {item.document}
            </p>
            {item.quote && !item.done && (
              <p className="mt-2 line-clamp-2 border-s-2 border-[var(--rule)] ps-2.5 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                {item.clause && (
                  <span className="me-1.5 font-medium text-[var(--hui-color-foreground-base-primary)] tabular-nums">
                    § {item.clause}
                  </span>
                )}
                “{item.quote}”
              </p>
            )}

            {item.done === "approved" && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[13px] leading-5">
                <StageDot kind="approved" />
                You approved it just now
              </p>
            )}
            {item.done === "replied" && (
              <p className="mt-1.5 line-clamp-2 text-[13px] leading-5">
                <span className="text-[var(--hui-color-foreground-base-secondary)]">You replied </span>“
                {item.reply}”
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-1.5 max-[375px]:-ms-10">
              {replying === item.id ? (
                <form
                  className="flex w-full items-center gap-1.5"
                  onSubmit={(event) => {
                    event.preventDefault()
                    sendReply(item)
                  }}
                >
                  <Input
                    autoFocus
                    size="sm"
                    aria-label={`Reply to ${item.who}`}
                    placeholder={`Reply to ${who}`}
                    value={replyText}
                    onChange={(event) => setReplyText(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        event.preventDefault()
                        event.stopPropagation()
                        setReplying(null)
                      }
                    }}
                    className="min-w-0 flex-1"
                  />
                  <Button
                    type="submit"
                    size="icon-sm"
                    variant="secondary"
                    aria-label="Send reply"
                    disabled={!replyText.trim()}
                  >
                    <SendIcon aria-hidden="true" />
                  </Button>
                </form>
              ) : (
                action &&
                !item.done &&
                tab !== "archived" && (
                  <div className="flex flex-wrap items-center gap-1">
                    {action === "approve" && (
                      <Button
                        size="sm"
                        variant="accent"
                        className="h-8 gap-1.5 px-2.5 text-[13px]"
                        onClick={() => approve(item)}
                      >
                        <CheckIcon aria-hidden="true" />
                        Approve
                      </Button>
                    )}
                    {action === "reply" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-3.5 text-[13px]"
                        onClick={() => {
                          setReplying(item.id)
                          setReplyText("")
                        }}
                      >
                        Reply
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 px-2 text-[13px] font-normal first:-ms-2 text-[var(--hui-color-foreground-base-secondary)]"
                      onClick={() => {
                        change(item.id, { read: true })
                        reviewItem(item)
                      }}
                    >
                      Review
                    </Button>
                  </div>
                )
              )}
              {replying !== item.id && (
                <div className="ms-auto flex items-center gap-0.5">
                  {tab === "archived" ? (
                    <Button
                      variant="link"
                      size="icon-sm"
                      aria-label={`Move ${item.document} back to the inbox`}
                      className="size-8 text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--nav)] [&_svg]:size-4 [&_svg]:text-current"
                      onClick={() =>
                        change(item.id, { archived: false }, `Moved ${item.document} back to the inbox.`)
                      }
                    >
                      <ArchiveRestoreIcon aria-hidden="true" />
                    </Button>
                  ) : (
                    <>
                      <Button
                        variant="link"
                        size="icon-sm"
                        aria-label={
                          item.read ? `Mark ${item.document} as unread` : `Mark ${item.document} as read`
                        }
                        className="size-8 text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--nav)] [&_svg]:size-4 [&_svg]:text-current max-sm:hidden"
                        onClick={() => change(item.id, { read: !item.read })}
                      >
                        {item.read ? <MailIcon aria-hidden="true" /> : <MailOpenIcon aria-hidden="true" />}
                      </Button>
                      {isSnoozed ? (
                        <Button
                          variant="link"
                          size="icon-sm"
                          aria-label={`Unsnooze ${item.document}`}
                          className="size-8 text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--nav)] [&_svg]:size-4 [&_svg]:text-current"
                          onClick={() =>
                            change(
                              item.id,
                              { snoozedUntil: undefined },
                              `${item.document} is back in the inbox.`
                            )
                          }
                        >
                          <XIcon aria-hidden="true" />
                        </Button>
                      ) : (
                        <SnoozePicker
                          item={item}
                          now={now}
                          onSnooze={(at) =>
                            change(
                              item.id,
                              { snoozedUntil: at, read: true },
                              `Snoozed until ${until(at, now)}.`
                            )
                          }
                        />
                      )}
                      <Button
                        variant="link"
                        size="icon-sm"
                        aria-label={`Archive ${item.document}`}
                        className="size-8 text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--nav)] [&_svg]:size-4 [&_svg]:text-current"
                        onClick={() =>
                          change(
                            item.id,
                            { archived: true, read: true, snoozedUntil: undefined },
                            `Archived ${item.document}.`
                          )
                        }
                      >
                        <ArchiveIcon aria-hidden="true" />
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </article>
      </motion.li>
    )
  }

  const EMPTY: Record<Tab, { title: string; body: string }> = {
    inbox: { title: "You’re all caught up", body: "Approvals, mentions and late documents land here." },
    snoozed: { title: "Nothing snoozed", body: "Snoozed items wait here and come back on time." },
    archived: { title: "Nothing archived", body: "Archive finished items to keep them here." },
  }

  const documents = PAGE_ROWS.map((row) => {
    if (!items.some((item) => item.document === row.name && item.done === "approved")) return row
    return { ...row, status: "You approved just now", late: undefined, done: row.approvers.length }
  })
  const waiting = documents.filter((row) => row.status.startsWith("Waiting on you"))
  const filters = [
    { label: "All", rows: documents },
    { label: "Waiting on me", rows: waiting },
    { label: "Overdue", rows: documents.filter((row) => row.late) },
  ]
  const rows = filters.find(({ label }) => label === filter)?.rows ?? documents

  const nav = [
    {
      label: "Documents",
      href: navigation?.documents,
      icon: FileTextIcon,
      current: true,
      count: documents.length,
    },
    { label: "Approvals", href: navigation?.approvals, icon: CircleCheckIcon, count: waiting.length },
    { label: "Reports", href: navigation?.reports, icon: ChartIcon },
  ]

  const bell = (
    <PopoverTrigger
      aria-label={unread ? `Inbox, ${unread} unread` : "Inbox"}
      className="relative flex size-8 cursor-pointer items-center justify-center rounded-[10px] text-[var(--hui-color-foreground-base-secondary)] outline-none hover:bg-[var(--nav)] hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] data-popup-open:bg-[var(--nav)] data-popup-open:text-[var(--hui-color-foreground-base-primary)]"
    >
      <BellIcon aria-hidden="true" className="size-4" />
      {unread > 0 && (
        <span
          aria-hidden="true"
          className="absolute end-1 top-1 size-2 rounded-full bg-[var(--hui-color-background-accent-emphasis)] shadow-[0_0_0_2px_var(--canvas)]"
        />
      )}
    </PopoverTrigger>
  )

  return (
    <div
      className={cn(
        TOKENS,
        "flex h-svh w-full overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] max-md:flex-col",
        className
      )}
    >
      <Popover open={open} onOpenChange={setOpen}>
        {/* Sidebar on wide screens, a top bar on phones. */}
        <nav
          aria-label="Workspace"
          className="flex shrink-0 flex-col gap-5 px-3 py-3 md:w-56 max-md:flex-row max-md:items-center max-md:py-2"
        >
          <div className="flex items-center gap-1 max-md:min-w-0 max-md:flex-1 md:ps-1">
            <span className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5 py-1">
              <RectoMark className="size-[22px] shrink-0 text-[var(--hui-color-background-accent-emphasis)]" />
              <span className="min-w-0 truncate text-[13px] leading-5 font-medium">Harrow Legal</span>
            </span>
            <span className="max-md:ms-auto">{bell}</span>
          </div>
          <ul className="flex flex-col gap-0.5 max-md:hidden">
            {nav.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  className={cn(
                    "flex h-8 items-center gap-2.5 rounded-[10px] px-2.5 text-[13px] leading-5 outline-none [&[href]]:hover:bg-[var(--nav)] focus-visible:[outline:var(--hui-focus-ring)]",
                    item.current
                      ? "bg-[var(--nav)] font-medium"
                      : "text-[var(--hui-color-foreground-base-secondary)]"
                  )}
                >
                  <item.icon aria-hidden="true" className="size-4" />
                  {item.label}
                  {item.count && (
                    <span className="ms-auto text-[13px] text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                      {item.count}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1 md:mt-auto md:ps-1">
            <span className="flex items-center gap-2.5 rounded-[10px] px-1.5 py-1">
              <Avatar aria-hidden="true" size="3" color={colors.get(me) ?? "neutral"}>
                <AvatarFallback>{initials(me)}</AvatarFallback>
                <BlockPortrait name={me} />
              </Avatar>
              <span className="text-[13px] leading-5 max-md:sr-only">{me}</span>
            </span>
          </div>
        </nav>

        {/* The page behind: Recto's documents, in the house page panel. */}
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden p-2 md:ps-0 max-md:pt-0">
          <section
            aria-label="Documents"
            ref={documentsPane}
            tabIndex={0}
            className="h-full overflow-y-auto outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:-outline-offset-2 rounded-[18px] bg-[var(--page)] shadow-[var(--card)] [--hui-color-background-base-primary:var(--page)]"
          >
            <div
              className={cn(
                "mx-auto w-full max-w-[64rem] px-4 pt-6 pb-12 sm:px-8 lg:pt-12",
                open && "blur-[1.5px] focus-within:blur-none"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[32px] leading-9 font-semibold tracking-tight">Documents</p>
                  <p className="mt-1 text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                    Everything moving through Harrow Legal, from first draft to signature.
                  </p>
                </div>
                {navigation?.newDocument && (
                  <a
                    href={navigation.newDocument}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] bg-[var(--hui-color-foreground-base-primary)] px-3 text-[13px] font-medium text-[var(--hui-color-background-base-primary)] max-sm:hidden"
                  >
                    <PlusIcon aria-hidden="true" className="size-3.5" />
                    New document
                  </a>
                )}
              </div>
              {review && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-[var(--hui-color-border-base-secondary)] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">{review.document}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setReview(null)
                        setOpen(true)
                      }}
                    >
                      Back to inbox
                    </Button>
                  </div>
                  <p className="mt-2 text-sm">
                    {review.who} {review.text}
                  </p>
                  {review.quote && (
                    <blockquote className="mt-3 border-s-2 ps-3 text-sm text-[var(--hui-color-foreground-base-secondary)]">
                      {review.quote}
                    </blockquote>
                  )}
                </div>
              )}
              <div className="mt-7 flex flex-wrap items-center gap-1.5 text-[13px] leading-5">
                {filters.map(({ label, rows }) => (
                  <button
                    type="button"
                    key={label}
                    aria-pressed={filter === label}
                    onClick={() => {
                      setFilter(label)
                      setExpanded(true)
                    }}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-[10px] px-3 py-2 text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--wash)] focus-visible:[outline:var(--hui-focus-ring)]",
                      filter === label &&
                        "bg-[var(--wash)] font-medium text-[var(--hui-color-foreground-base-primary)]"
                    )}
                  >
                    {label}
                    <span className="text-xs tabular-nums">{rows.length}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
                className="mt-4 flex w-full cursor-pointer items-center gap-2 border-y border-[var(--rule)] px-3 py-3 text-[13px] leading-5 font-medium focus-visible:[outline:var(--hui-focus-ring)]"
              >
                <FileTextIcon aria-hidden="true" className="size-4" />
                Documents
                <span className="font-normal text-[var(--hui-color-foreground-base-secondary)]">
                  {rows.length}
                </span>
                <ChevronDownIcon
                  aria-hidden="true"
                  className={cn("ms-auto size-4", !expanded && "-rotate-90")}
                />
              </button>
              {expanded && !rows.length && <p className={cn("px-3 py-10", SECONDARY)}>Nothing in this view.</p>}
              <ul hidden={!expanded} className="mt-1 divide-y divide-[var(--rule)]">
                {rows.map((row) => (
                  <li key={row.name} className="flex items-center gap-3 px-3 py-2.5">
                    <DocMark kind={row.kind} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">{row.name}</p>
                      <p className={cn(SECONDARY, "truncate")}>
                        {row.late && <span className="text-[var(--caution)]">{row.late} · </span>}
                        {row.status}
                      </p>
                    </div>
                    <span className="flex items-center gap-[5px] max-lg:hidden" aria-hidden="true">
                      {row.approvers.map((name, index) => (
                        <Avatar
                          key={name}
                          size="3"
                          color={index < row.done ? (colors.get(name) ?? "neutral") : "neutral"}
                          className={cn(
                            index >= row.done && "text-[var(--hui-color-foreground-base-secondary)]"
                          )}
                        >
                          <AvatarFallback>{initials(name)}</AvatarFallback>
                          <BlockPortrait name={name} />
                        </Avatar>
                      ))}
                    </span>
                    <span
                      className={cn(
                        "w-16 shrink-0 text-end text-[13px] leading-5 tabular-nums max-sm:hidden",
                        row.late && "font-medium text-[var(--caution)]"
                      )}
                    >
                      {row.due}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        <PopoverPopup
          ref={popup}
          side={wide ? "right" : "bottom"}
          align={wide ? "start" : "end"}
          sideOffset={wide ? 12 : 8}
          // Opening from the keyboard focuses the first control; otherwise the panel itself takes focus.
          initialFocus={(openType) => (openType === "keyboard" ? true : popup.current)}
          aria-labelledby={titleId}
          className={cn(
            TOKENS,
            "flex w-[448px] max-w-[calc(100vw-16px)] flex-col overflow-hidden rounded-[22px] border-0 bg-[var(--wash)] p-0 shadow-[var(--float)]"
          )}
        >
          <div className="flex items-center justify-between gap-1 ps-4 pe-3 pt-4 sm:ps-5">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <PopoverTitle id={titleId} className="text-[20px] leading-6 font-semibold tracking-tight">
                Inbox
              </PopoverTitle>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[12px] leading-4 font-medium",
                  unread > 0 && "bg-[#e1ebff] text-[#1749c6] dark:bg-[#233458] dark:text-[#b1caff]"
                )}
              >
                {unread ? `${unread} unread` : "All read"}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllRead}
              disabled={unread === 0}
              className="h-8 gap-1.5 px-1.5 text-[13px] font-medium no-underline text-[var(--hui-color-foreground-base-secondary)] [&_svg]:size-3.5"
            >
              <CheckCheckIcon aria-hidden="true" />
              Mark all read
            </Button>
          </div>
          <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)} className="px-2.5 pt-3">
            <TabsList
              aria-label="Inbox views"
              className="w-full gap-0.5 rounded-xl bg-[var(--nav)] p-1 shadow-none"
              indicatorClassName="rounded-[10px] bg-[var(--tab)] shadow-[var(--card)]"
            >
              {(
                [
                  ["inbox", "All", inbox.length],
                  ["snoozed", "Snoozed", snoozed.length],
                  ["archived", "Archived", archived.length],
                ] as const
              ).map(([value, label, count]) => (
                <TabsTab
                  key={value}
                  value={value}
                  className="h-8 min-w-0 flex-1 gap-1.5 rounded-[10px] px-1 text-[13px] leading-5"
                >
                  {label}
                  {count > 0 && (
                    <span className="font-normal text-[var(--hui-color-foreground-base-secondary)] tabular-nums max-[360px]:hidden">
                      {count}
                    </span>
                  )}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-2.5 pt-3 pb-2 [scrollbar-width:thin]">
            {shown.length === 0 ? (
              <div className="flex flex-col items-center gap-1 px-6 py-14 text-center">
                <span aria-hidden="true" className="mb-3 flex items-end -space-x-2">
                  <DocMark kind="" className="-rotate-6 opacity-60" />
                  <DocMark kind="" className="z-1" />
                  <DocMark kind="" className="rotate-6 opacity-60" />
                </span>
                <p className="text-sm leading-5 font-medium">{EMPTY[tab].title}</p>
                <p className={SECONDARY}>{EMPTY[tab].body}</p>
              </div>
            ) : (
              <ul
                ref={list}
                aria-label={tab === "inbox" ? "Inbox" : tab === "snoozed" ? "Snoozed" : "Archived"}
                className="flex flex-col gap-2"
              >
                {todays.length > 0 && tab === "inbox" && (
                  <li
                    aria-hidden="true"
                    className="px-2 pb-0.5 text-[13px] leading-4 font-medium text-[var(--hui-color-foreground-base-secondary)]"
                  >
                    Today
                  </li>
                )}
                <AnimatePresence initial={false}>{todays.map(renderItem)}</AnimatePresence>
                {tab === "inbox" && earlier.length > 0 && todays.length > 0 && (
                  <li className="px-2 pt-1.5">
                    <button
                      type="button"
                      aria-expanded={showEarlier}
                      onClick={() => setShowEarlier((value) => !value)}
                      className="-mx-1 flex h-7 cursor-pointer items-center gap-1.5 rounded-[8px] px-1 text-[13px] leading-4 font-medium text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
                    >
                      Earlier
                      <span className="font-normal tabular-nums">{earlier.length}</span>
                      <ChevronDownIcon
                        aria-hidden="true"
                        className={cn(
                          "size-3.5 motion-safe:transition-transform",
                          !showEarlier && "-rotate-90"
                        )}
                      />
                    </button>
                  </li>
                )}
                <AnimatePresence initial={false}>{visibleEarlier.map(renderItem)}</AnimatePresence>
              </ul>
            )}
          </div>

          <p aria-live="polite" className="sr-only">
            {notice?.text}
          </p>
          <div className="px-2 pb-2">
            {notice ? (
              <div className="flex items-center gap-1 rounded-[12px] bg-[var(--bar)] p-1 ps-3.5 text-[var(--bar-ink)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-1">
                <span className="min-w-0 flex-1 truncate py-1 text-[13px] leading-5">{notice.text}</span>
                {notice.previous && (
                  <Button variant="link" size="sm" className={cn(BAR_BUTTON, "h-7")} onClick={undo}>
                    <UndoIcon aria-hidden="true" />
                    Undo
                  </Button>
                )}
                <Button
                  variant="link"
                  size="icon-sm"
                  aria-label="Dismiss"
                  className={cn(BAR_BUTTON, "size-7")}
                  onClick={() => setNotice(null)}
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </div>
            ) : (
              <p className="px-2 py-1 text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                ↑ ↓ Move · E Archive · U Toggle read · ↵ Open
              </p>
            )}
          </div>
        </PopoverPopup>
      </Popover>
    </div>
  )
}

export type { NotificationsPanelProps, InboxItem, InboxKind, ItemState, Person }
