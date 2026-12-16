"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"
import {
  ArrowRight,
  Bell as BellIcon,
  Calendar,
  LayoutGrid,
  Rows3,
  Search,
  Ellipsis as EllipsisIcon,
  Lock as LockIcon,
  Plus as PlusIcon,
  Undo2 as UndoIcon,
  X as XIcon,
} from "honestui/icons"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import {
  PAGE,
  PAGE_TITLE,
  WorkspaceBar,
  type PageNavigation,
} from "@/registry/default/blocks/components/saas-page"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Input } from "@/registry/default/ui/input"
import { Button } from "@/registry/default/ui/button"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/registry/default/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/default/ui/dropdown-menu"
import { Tabs, TabsList, TabsTab } from "@/registry/default/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/registry/default/ui/toggle-group"

/* --------------------------------------------------------------- Types */

type BoardStage = "Draft" | "In review" | "Changes requested" | "Approved"

type ApprovalState = "approved" | "waiting" | "changes" | "queued"

interface Approval {
  /** Full name, matched against `people` for the avatar color. */
  name: string
  /** approved, waiting (it is their turn), changes (they sent it back), queued (not their turn yet). */
  state: ApprovalState
  /** ISO date they were asked or answered. */
  since?: string
}

interface BoardCard {
  id: string
  name: string
  /** A short type code drawn on the page mark, such as MSA, NDA or SOW. */
  kind: string
  stage: BoardStage
  owner: string
  /** Approvers in signing order. A card reaches Approved only when all of them have approved. */
  approvals: Approval[]
  /** ISO date the document is due. */
  due?: string
  pages?: number
  /** Optional client or project artwork. Compact mode hides it. */
  cover?: string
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

type View = "all" | "mine" | "late"

interface DataApprovalBoardProps {
  cards?: BoardCard[]
  /** People who can approve, with the tint of their initials. */
  people?: Person[]
  /** The signed-in person, for "Waiting on me". */
  me?: string
  /** Most cards In review should hold at once. The column shows its room and warns past it. */
  reviewLimit?: number
  /** The date the board treats as today, for lateness. */
  today?: string
  /** Called after a card moves (or a move is undone), with every card in its new place. */
  onCardsChange?: (cards: BoardCard[]) => void | Promise<void>
  /** Called when a reminder is sent from a card that cannot be approved yet. */
  onRemind?: (card: BoardCard, person: string) => void | Promise<void>
  onNewDocument?: () => void
  navigation?: PageNavigation
  className?: string
}

/* ---------------------------------------------------------------- Data */

const STAGES: BoardStage[] = ["Draft", "In review", "Changes requested", "Approved"]

const PEOPLE: Person[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const CARDS: BoardCard[] = [
  {
    id: "fathom",
    cover: "/marketing/glass.webp",
    name: "Fathom Lab statement of work",
    kind: "SOW",
    stage: "Draft",
    owner: "Jonas Weck",
    approvals: [
      { name: "Tomás Aller", state: "queued" },
      { name: "Ines Duarte", state: "queued" },
    ],
    due: "2026-12-18",
    pages: 11,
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
    due: "2026-12-21",
    pages: 14,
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
    due: "2026-12-02",
    pages: 32,
  },
  {
    id: "tidewater",
    cover: "/marketing/tidewater.webp",
    name: "Tidewater renewal 2027",
    kind: "RNW",
    stage: "In review",
    owner: "Tomás Aller",
    approvals: [
      { name: "Tomás Aller", state: "approved", since: "2026-12-03" },
      { name: "Ines Duarte", state: "waiting", since: "2026-12-04" },
    ],
    due: "2026-12-09",
    pages: 9,
  },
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
    due: "2026-12-11",
    pages: 18,
  },
  {
    id: "pricing",
    name: "Q4 pricing policy",
    kind: "POL",
    stage: "In review",
    owner: "Tomás Aller",
    approvals: [
      { name: "Sam Okafor", state: "approved", since: "2026-12-01" },
      { name: "Ines Duarte", state: "approved", since: "2026-12-04" },
      { name: "Mara Osei", state: "approved", since: "2026-12-07" },
    ],
    due: "2026-12-15",
    pages: 5,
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
    due: "2027-01-08",
    pages: 2,
  },
  {
    id: "kiln",
    cover: "/marketing/vessels.webp",
    name: "Kiln data processing addendum",
    kind: "DPA",
    stage: "Changes requested",
    owner: "Lena Fischer",
    approvals: [
      { name: "Priya Nair", state: "approved", since: "2026-11-30" },
      { name: "Lena Fischer", state: "changes", since: "2026-12-04" },
    ],
    due: "2026-12-04",
    pages: 6,
    note: "Lena asked for changes to clause 7",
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
    due: "2026-12-08",
    pages: 8,
    note: "Priya flagged two open findings",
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
    due: "2026-12-14",
    pages: 3,
  },
  {
    id: "osprey-sow",
    cover: "/marketing/osprey.webp",
    name: "Osprey Rail statement of work",
    kind: "SOW",
    stage: "Approved",
    owner: "Sam Okafor",
    approvals: [
      { name: "Tomás Aller", state: "approved", since: "2026-11-30" },
      { name: "Lena Fischer", state: "approved", since: "2026-12-02" },
      { name: "Ines Duarte", state: "approved", since: "2026-12-03" },
    ],
    due: "2026-12-10",
    pages: 12,
  },
]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the house examples use. */
const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--card-hover:0_0_0_0.5px_rgb(0_0_0/0.1),0_2px_6px_rgb(0_0_0/0.05),0_16px_32px_-20px_rgb(0_0_0/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--lift:0_0_0_0.5px_rgb(0_0_0/0.08),0_4px_10px_rgb(0_0_0/0.06),0_28px_56px_-16px_rgb(0_0_0/0.28)] [--face:#ffffff] [--gap:rgb(0_0_0/0.045)] [--lane:#f7f7f8] [--wash:#f5f5f6] [--tab:#ffffff] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--slot:rgb(0_0_0/0.1)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--card-hover:inset_0_0_0_0.5px_rgb(255_255_255/0.16)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--lift:inset_0_0_0_0.5px_rgb(255_255_255/0.16),0_28px_56px_-12px_rgb(0_0_0/0.85)] dark:[--face:#1d1d1f] dark:[--gap:rgb(255_255_255/0.05)] dark:[--lane:#19191a] dark:[--wash:#1e1e20] dark:[--tab:#1e1e20] dark:[--sheet:#262628] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--slot:rgb(255_255_255/0.12)] dark:[--bar:#2b2b2e]"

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

const first = (name: string) => name.split(" ")[0]
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`
function list(words: string[]) {
  if (words.length <= 1) return words.join("")
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
}

const allApproved = (card: BoardCard) => card.approvals.every((approval) => approval.state === "approved")
const missing = (card: BoardCard) => card.approvals.filter((approval) => approval.state !== "approved")
const waitingOn = (card: BoardCard) =>
  card.stage === "In review" ? card.approvals.find((approval) => approval.state === "waiting") : undefined
const lateBy = (card: BoardCard, today: string) =>
  card.due && card.stage !== "Approved" ? Math.max(0, days(card.due, today)) : 0

/** Keeps the approvers in step with a stage a card was moved to by hand. */
function restage(card: BoardCard, stage: BoardStage, today: string): BoardCard {
  if (stage === card.stage) return card
  let approvals = card.approvals
  if (stage === "Draft") {
    approvals = approvals.map((approval) => ({ name: approval.name, state: "queued" }))
  } else if (stage !== "Approved") {
    // The first person yet to approve holds it.
    let held = false
    approvals = approvals.map((approval) => {
      if (approval.state === "approved") return approval
      if (held) return { ...approval, state: "queued" }
      held = true
      return {
        ...approval,
        state: stage === "In review" ? "waiting" : "changes",
        since: approval.state === "queued" || approval.state === "changes" ? today : approval.since,
      }
    })
  }
  return { ...card, stage, approvals, reminded: false, note: undefined }
}

/** Moves a card in front of another card (or to the end of the stage). */
function place(cards: BoardCard[], id: string, stage: BoardStage, before: string | null, today: string) {
  const card = cards.find((item) => item.id === id)
  if (!card) return cards
  const rest = cards.filter((item) => item.id !== id)
  const moved = restage(card, stage, today)
  const at = before ? rest.findIndex((item) => item.id === before) : -1
  if (at !== -1) {
    rest.splice(at, 0, moved)
    return rest
  }
  const last = rest.map((item) => item.stage).lastIndexOf(stage)
  if (last === -1) {
    // An empty stage: keep stage order in the flat list.
    const after = STAGES.indexOf(stage)
    const next = rest.findIndex((item) => STAGES.indexOf(item.stage) > after)
    rest.splice(next === -1 ? rest.length : next, 0, moved)
  } else rest.splice(last + 1, 0, moved)
  return rest
}

/** The one line under a title that says what the document is waiting for. */
function statusLine(card: BoardCard, today: string, me: string) {
  const who = (name: string) => (name === me ? "you" : first(name))
  switch (card.stage) {
    case "Draft":
      return `${card.owner === me ? "You are" : `${first(card.owner)} is`} drafting`
    case "Changes requested": {
      if (card.note) return card.note
      const asker = card.approvals.find((approval) => approval.state === "changes")
      return asker ? `${who(asker.name).replace(/^you$/, "You")} asked for changes` : "Changes requested"
    }
    case "In review": {
      if (allApproved(card)) return "All approved"
      const waiting = waitingOn(card)
      if (!waiting) return "With the approvers"
      if (card.reminded) return `Reminded ${who(waiting.name)} just now`
      return `Waiting on ${who(waiting.name)} ${since(waiting.since, today)}`
    }
    case "Approved":
      return "Ready to sign"
  }
}

/* -------------------------------------------------------------- Pieces */

/** The stage as a small status glyph, filled further along the pipeline. */
function StageIcon({ stage, className }: { stage: BoardStage; className?: string }) {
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
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className="flex items-center -space-x-1.5 [&>*]:ring-2 [&>*]:ring-[var(--face)]">
        {approvals.map((approval) => (
          <Avatar
            key={approval.name}
            color={approval.state === "approved" ? (colors.get(approval.name) ?? "neutral") : "neutral"}
            size="3"
            className={cn(
              "[--fallback-font-size:10px] motion-safe:transition-[box-shadow,background-color] motion-safe:duration-200",
              approval.state !== "approved" && "text-[var(--hui-color-foreground-base-secondary)]",
              approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]",
              approval.state === "changes" &&
                "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_1.5px_var(--face),0_0_0_3px_var(--caution)]"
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

function Due({ card, today }: { card: BoardCard; today: string }) {
  if (!card.due) return null
  const left = days(today, card.due)
  const done = card.stage === "Approved"
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 text-[12px] leading-5 tabular-nums",
        done || left > 1
          ? "text-[var(--hui-color-foreground-base-secondary)]"
          : left < 0
            ? "font-medium text-[var(--caution)]"
            : "font-medium text-[var(--hui-color-foreground-base-primary)]"
      )}
    >
      <Calendar aria-hidden="true" className="size-3.5" />
      <span className="sr-only">Due </span>
      {!done && left === 0 ? "Today" : !done && left === 1 ? "Tomorrow" : shortDate(card.due)}
    </span>
  )
}

/** What a card shows, on the board and while it is carried. */
function CardFace({
  card,
  colors,
  today,
  me,
  blocked,
  compact,
}: {
  card: BoardCard
  colors: Map<string, AvatarColor>
  today: string
  me: string
  /** Set when a move to Approved was refused; says who is missing. */
  blocked?: string
  compact: boolean
}) {
  const late = lateBy(card, today)
  const ready = card.stage === "In review" && allApproved(card)
  return (
    <div className={cn("flex flex-col gap-3 p-3.5", compact && "gap-2 p-3")}>
      {card.cover && !compact && (
        <div
          aria-hidden="true"
          className="-mx-2 -mt-2 aspect-[2.7] max-h-36 rounded-[10px] bg-[var(--wash)] bg-cover bg-center"
          style={{ backgroundImage: `url(${JSON.stringify(card.cover)})` }}
        />
      )}
      <div className="min-w-0">
        <div className="mb-2 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 pe-5 text-[12px] leading-4">
          <span className="rounded-[5px] bg-[var(--neutral)] px-1.5 py-0.5 font-mono font-medium tracking-wide text-[var(--hui-color-foreground-base-secondary)]">
            {card.kind}
          </span>
          {late > 0 ? (
            <span className="font-medium text-[var(--caution)]">{plural(late, "day")} late</span>
          ) : ready ? (
            <span className="font-medium text-emerald-700 dark:text-emerald-300">All approved</span>
          ) : card.pages ? (
            <span className="text-[var(--hui-color-foreground-base-secondary)]">
              {plural(card.pages, "page")}
            </span>
          ) : null}
        </div>
        <p className="text-[15px] leading-[21px] font-semibold tracking-[-0.016em] text-pretty">{card.name}</p>
        {!ready && (
          <p className={cn(SECONDARY, "mt-1 text-pretty", compact && "sr-only")}>
            {statusLine(card, today, me)}
          </p>
        )}
      </div>
      {blocked && (
        <p className="flex gap-2 rounded-[8px] bg-[var(--wash)] px-2.5 py-2 text-[13px] leading-5 text-[var(--hui-color-foreground-base-primary)]">
          <LockIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[var(--caution)]" />
          <span>{blocked}</span>
        </p>
      )}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2",
          !compact && "mt-0.5 border-t border-[var(--line)] pt-3"
        )}
      >
        <Approvals approvals={card.approvals} colors={colors} />
        <Due card={card} today={today} />
      </div>
    </div>
  )
}

/** In review's room: one slot per card it should hold, filled as cards arrive. */
function Capacity({ count, limit }: { count: number; limit: number }) {
  const slots = Math.max(count, limit)
  return (
    <span aria-hidden="true" className="flex h-2 w-[5rem] shrink-0 gap-1">
      {Array.from({ length: slots }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-full flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-300",
            index >= limit
              ? "bg-[var(--caution)]"
              : index < count
                ? "bg-[var(--hui-color-background-accent-emphasis)]"
                : "bg-[var(--slot)]"
          )}
        />
      ))}
    </span>
  )
}

/* Buttons on the dark notice bar. */
const BAR_BUTTON =
  "text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] not-disabled:active:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"

const VIEWS: { id: View; label: string; short: string }[] = [
  { id: "all", label: "All", short: "All" },
  { id: "mine", label: "Waiting on me", short: "Mine" },
  { id: "late", label: "Late", short: "Late" },
]

const SHORT: Record<BoardStage, string> = {
  Draft: "Draft",
  "In review": "Review",
  "Changes requested": "Changes",
  Approved: "Approved",
}

interface Notice {
  text: string
  /** The cards before the change, when it can be undone. */
  previous?: BoardCard[]
  movedId?: string
  /** Someone to remind from the notice, when a move was refused. */
  remind?: { card: BoardCard; person: string }
}

interface Drag {
  id: string
  width: number
  height: number
  stage: BoardStage
  /** The card it would land in front of. Null is the end of the column. */
  before: string | null
  /** Over Approved without every approval. */
  blocked: boolean
  landing: boolean
}

interface Pick {
  id: string
  /** Where the card was, so Escape can put it back. */
  cards: BoardCard[]
}

const START = 5
const LAND = { duration: 0.24, ease: [0.25, 0.7, 0.2, 1] } as const
const SLIDE = { layout: { duration: 0.22, ease: [0.25, 0.7, 0.2, 1] } } as const

/* ---------------------------------------------------------------- Block */

export function DataApprovalBoard({
  cards: initialCards = CARDS,
  people = PEOPLE,
  me = "Ines Duarte",
  reviewLimit = 4,
  today = "2026-12-07",
  onCardsChange,
  onRemind,
  onNewDocument,
  navigation,
  className,
}: DataApprovalBoardProps) {
  const titleId = React.useId()
  const helpId = React.useId()
  const [cards, setCards] = React.useState(initialCards)
  const [saving, setSaving] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [creating, setCreating] = React.useState(false)
  const [draftName, setDraftName] = React.useState("")
  const [approver, setApprover] = React.useState(people[0]?.name ?? "")
  const search = React.useRef<HTMLInputElement>(null)
  const createButton = React.useRef<HTMLButtonElement>(null)
  const [compact, setCompact] = React.useState(false)
  const [view, setView] = React.useState<View>("all")
  const [phoneStage, setPhoneStage] = React.useState<BoardStage>("In review")
  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [pick, setPick] = React.useState<Pick | null>(null)
  const [blocked, setBlocked] = React.useState<{ id: string; text: string } | null>(null)
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const [said, setSaid] = React.useState("")
  const [active, setActive] = React.useState<string | null>(null)
  const board = React.useRef<HTMLDivElement>(null)
  const focusNext = React.useRef<string | null>(null)
  const stop = React.useRef<(() => void) | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const tilt = useMotionValue(0)
  const reduced = useReducedMotion() ?? false

  const approverItems = React.useMemo(
    () => people.map((person) => ({ label: person.name, value: person.name })),
    [people]
  )
  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])

  const matches = (card: BoardCard, value: string) => {
    const text = [card.name, card.kind, card.owner, ...card.approvals.map((item) => item.name)]
      .join(" ")
      .toLowerCase()
    return value
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((part) => text.includes(part))
  }

  const inView = React.useCallback(
    (card: BoardCard, which: View, value = query) => {
      if (value && !matches(card, value)) return false
      if (which === "mine") return waitingOn(card)?.name === me
      if (which === "late") return lateBy(card, today) > 0
      return true
    },
    [me, today, query]
  )

  const counts = React.useMemo(() => {
    const result = {} as Record<View, number>
    for (const item of VIEWS) result[item.id] = cards.filter((card) => inView(card, item.id)).length
    return result
  }, [cards, inView])

  const visible = React.useCallback(
    (stage: BoardStage) => cards.filter((card) => card.stage === stage && inView(card, view)),
    [cards, inView, view]
  )

  function filter(value: string, nextView: View) {
    setQuery(value)
    setView(nextView)
    const results = cards.filter((card) => inView(card, nextView, value))
    setActive(null)
    if (results.length && !results.some((item) => item.stage === phoneStage)) setPhoneStage(results[0].stage)
  }

  const reviewCount = cards.filter((card) => card.stage === "In review").length
  const over = reviewCount - reviewLimit
  const readyCard = cards.find((card) => card.stage === "In review" && allApproved(card))
  const overAdvice =
    over > 0
      ? `${reviewCount} in review · ${over} over the limit`
      : `${reviewCount} of ${reviewLimit} review slots filled.`
  const order = STAGES.flatMap((stage) => visible(stage).map((card) => card.id))
  const current = visible(phoneStage)
  const focusable = active && order.includes(active) ? active : (current[0]?.id ?? order[0])

  // A card moved from the keyboard lands in a new list; focus follows it.
  React.useEffect(() => {
    if (!focusNext.current) return
    const id = focusNext.current
    focusNext.current = null
    board.current
      ?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`)
      ?.focus({ preventScroll: false })
  }, [cards, phoneStage])

  React.useEffect(() => () => stop.current?.(), [])

  // Notices clear themselves; the undo stays a keypress away until then.
  React.useEffect(() => {
    if (!notice || saving) return
    const timer = window.setTimeout(() => setNotice(null), 8000)
    return () => window.clearTimeout(timer)
  }, [notice, saving])

  // Arrow keys preview a move. Only a drop or a one-step action writes it.
  const persist = React.useCallback(
    async (next: BoardCard[], previous: BoardCard[], id?: string) => {
      if (!onCardsChange) return true
      setSaving(true)
      try {
        await onCardsChange(next)
        return true
      } catch {
        setCards(previous)
        const original = previous.find((card) => card.id === id)
        if (original) {
          setPhoneStage(original.stage)
          focusNext.current = original.id
        }
        const text =
          next === previous
            ? "Reminder sent, but the board couldn’t be saved."
            : "Couldn’t save the board. Restored the previous cards."
        setNotice({ text })
        setSaid(text)
        return false
      } finally {
        setSaving(false)
      }
    },
    [onCardsChange]
  )

  const undo = React.useCallback(async () => {
    if (!notice?.previous || saving || pick || drag) return
    if (!(await persist(notice.previous, cards))) return
    const original = notice.previous.find((card) => card.id === notice.movedId)
    if (original) {
      setPhoneStage(original.stage)
      focusNext.current = original.id
    }
    setCards(notice.previous)
    setNotice({ text: "Move undone." })
    setSaid("Move undone.")
  }, [notice, saving, pick, drag, persist, cards])

  React.useEffect(() => {
    if (!notice?.previous || pick || drag || saving) return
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
  }, [notice, undo, pick, drag, saving])

  /** Why a card cannot go to Approved yet, in a sentence. */
  function refusal(card: BoardCard) {
    const names = missing(card).map((approval) => (approval.name === me ? "you" : first(approval.name)))
    return `Needs ${list(names)} to approve first.`
  }

  function overText(stage: BoardStage, next: BoardCard[]) {
    if (stage !== "In review") return ""
    const count = next.filter((card) => card.stage === "In review").length
    return count > reviewLimit ? ` In review is over its limit of ${reviewLimit}.` : ""
  }

  /** Commits a move made by drag, menu or keyboard. Returns false when the gate refuses it. */
  function move(id: string, stage: BoardStage, before: string | null, how: "drag" | "menu" | "key") {
    const card = cards.find((item) => item.id === id)
    if (!card || saving) return false
    if (stage === "Approved" && card.stage !== "Approved" && !allApproved(card)) {
      const text = refusal(card)
      setBlocked({ id, text })
      const waiting = missing(card).find((approval) => approval.name !== me)
      setNotice({
        text: `${card.name} stays in ${card.stage}. ${text}`,
        remind: waiting && !card.reminded ? { card, person: waiting.name } : undefined,
      })
      setSaid(`${card.name} cannot move to Approved. ${text}`)
      return false
    }
    const next = place(cards, id, stage, before, today)
    const same = next.every((item, index) => item.id === cards[index]?.id && item.stage === cards[index]?.stage)
    if (same) return true
    setBlocked(null)
    setCards(next)
    const column = next.filter((item) => item.stage === stage)
    const at = column.findIndex((item) => item.id === id) + 1
    const where = stage === card.stage ? `${stage}, ${at} of ${column.length}` : `${stage}`
    if (how !== "key") setNotice({ text: `${card.name} moved to ${where}.`, previous: cards, movedId: id })
    setSaid(`${card.name} moved to ${where}.${overText(stage, next)}`)
    if (how !== "key") void persist(next, cards, id)
    return true
  }

  async function remind(card: BoardCard, person: string) {
    if (saving || card.reminded) return
    setSaving(true)
    try {
      await onRemind?.(card, person)
    } catch {
      const text = "Couldn’t send the reminder. Try again."
      setNotice({ text })
      setSaid(text)
      return
    } finally {
      setSaving(false)
    }
    const next = cards.map((item) => (item.id === card.id ? { ...item, reminded: true } : item))
    setCards(next)
    if (!(await persist(next, next))) return
    setNotice({ text: `Reminded ${first(person)} about ${card.name}.` })
    setSaid(`Reminded ${first(person)}.`)
  }

  /* Pointer drag: the card follows the pointer, a gap opens where it would land. */

  function onPointerDown(event: React.PointerEvent<HTMLElement>, card: BoardCard) {
    if (
      pick ||
      saving ||
      event.button !== 0 ||
      !event.isPrimary ||
      event.pointerType === "touch" ||
      stop.current
    )
      return
    if ((event.target as HTMLElement).closest("[data-menu]")) return
    const element = event.currentTarget
    const rect = element.getBoundingClientRect()
    const grab = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    const origin = { x: event.clientX, y: event.clientY }
    const point = { ...origin }
    const startPlace: { stage: BoardStage; before: string | null } = {
      stage: card.stage,
      before: (() => {
        const items = visible(card.stage)
        return items[items.findIndex((item) => item.id === card.id) + 1]?.id ?? null
      })(),
    }
    let target = startPlace
    let lifted = false
    let frame = 0
    let lean = 0
    let lastX = origin.x

    const aim = () => {
      const columns = [...(board.current?.querySelectorAll<HTMLElement>("[data-column]") ?? [])].filter(
        (column) => column.offsetWidth > 0
      )
      const column = columns.find((place) => {
        const box = place.getBoundingClientRect()
        return point.x >= box.left - 8 && point.x <= box.right + 8
      })
      if (!column) return target
      const top = point.y - grab.y
      const gap = column.querySelector<HTMLElement>("[data-gap]")
      const items = [...column.querySelectorAll<HTMLElement>("[data-item]")]
      const gapBox = gap?.getBoundingClientRect()
      const beforeItem = items.find((item) => {
        const box = item.getBoundingClientRect()
        const shift = gapBox && gapBox.top < box.top ? gapBox.height + 8 : 0
        return top < box.top - shift + box.height / 2
      })
      return { stage: column.dataset.column as BoardStage, before: beforeItem?.dataset.item ?? null }
    }

    const tick = () => {
      if (point.y > window.innerHeight - 56) window.scrollBy(0, 12)
      else if (point.y < 56) window.scrollBy(0, -12)
      lean = lean * 0.86 + (point.x - lastX) * 0.14
      lastX = point.x
      tilt.set(reduced ? 0 : Math.max(-4, Math.min(4, lean * 0.9)))
      const next = aim()
      if (next.stage !== target.stage || next.before !== target.before) {
        target = next
        const isBlocked = next.stage === "Approved" && card.stage !== "Approved" && !allApproved(card)
        setDrag((current) => current && { ...current, ...next, blocked: isBlocked })
      }
      frame = requestAnimationFrame(tick)
    }

    const lift = () => {
      lifted = true
      element.setPointerCapture?.(event.pointerId)
      window.getSelection()?.removeAllRanges()
      x.set(point.x - grab.x)
      y.set(point.y - grab.y)
      tilt.set(0)
      setPick(null)
      setBlocked(null)
      setDrag({
        id: card.id,
        width: rect.width,
        height: rect.height,
        ...startPlace,
        blocked: false,
        landing: false,
      })
      document.documentElement.style.cursor = "grabbing"
      frame = requestAnimationFrame(tick)
    }

    const onMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== event.pointerId) return
      point.x = moveEvent.clientX
      point.y = moveEvent.clientY
      if (!lifted) {
        if (Math.hypot(point.x - origin.x, point.y - origin.y) <= START) return
        lift()
      }
      x.set(point.x - grab.x)
      y.set(point.y - grab.y)
    }

    const finish = () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onCancel)
      window.removeEventListener("keydown", onKey, true)
      document.documentElement.style.cursor = ""
      stop.current = null
    }

    const land = (to: { stage: BoardStage; before: string | null }, commit: boolean, refused: boolean) => {
      finish()
      if (!lifted) return
      // The click that ends a drag must not do anything else.
      const swallow = (click: MouseEvent) => {
        click.preventDefault()
        click.stopPropagation()
      }
      window.addEventListener("click", swallow, { capture: true, once: true })
      window.setTimeout(() => window.removeEventListener("click", swallow, true), 0)
      setDrag((current) => current && { ...current, ...to, blocked: false, landing: true })
      requestAnimationFrame(() => {
        const gap = board.current?.querySelector<HTMLElement>("[data-gap]")?.getBoundingClientRect()
        const end = () => {
          setDrag(null)
          if (commit) move(card.id, to.stage, to.before, "drag")
          if (refused) move(card.id, "Approved", null, "drag")
        }
        if (reduced || !gap) return end()
        animate(tilt, 0, LAND)
        animate(x, gap.left, LAND)
        animate(y, gap.top, { ...LAND, onComplete: end })
      })
    }

    const onUp = (up: PointerEvent) => {
      if (up.pointerId !== event.pointerId) return
      const refused = target.stage === "Approved" && card.stage !== "Approved" && !allApproved(card)
      if (refused) return land(startPlace, false, true)
      const moved = target.stage !== startPlace.stage || target.before !== startPlace.before
      land(target, moved, false)
    }
    const onCancel = () => land(startPlace, false, false)
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !lifted) return
      key.preventDefault()
      key.stopPropagation()
      land(startPlace, false, false)
    }

    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onCancel)
    window.addEventListener("keydown", onKey, true)
    stop.current = finish
  }

  /* Keyboard: arrows walk the cards; Space picks one up, arrows carry it, Space drops, Escape puts it back. */

  function focusCard(id: string | undefined) {
    if (!id) return
    setActive(id)
    board.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`)?.focus()
  }

  function onCardKeyDown(event: React.KeyboardEvent, card: BoardCard) {
    if (saving || event.metaKey || event.ctrlKey || event.altKey) return
    const column = STAGES.indexOf(card.stage)
    const cardsHere = visible(card.stage)
    const index = cardsHere.findIndex((item) => item.id === card.id)
    const carrying = pick?.id === card.id

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      if (carrying) {
        setPick(null)
        const column = cards.filter((item) => item.stage === card.stage)
        if (pick.cards !== cards) {
          setNotice({ text: `${card.name} moved to ${card.stage}.`, previous: pick.cards, movedId: card.id })
          void persist(cards, pick.cards, card.id)
        }
        setSaid(
          `${card.name} dropped in ${card.stage}, ${column.findIndex((item) => item.id === card.id) + 1} of ${column.length}.`
        )
      } else {
        setPick({ id: card.id, cards })
        setBlocked(null)
        setSaid(
          `${card.name} picked up in ${card.stage}. Arrow keys move it, Space drops it, Escape puts it back.`
        )
      }
      return
    }

    if (event.key === "Escape" && carrying) {
      event.preventDefault()
      setPick(null)
      setBlocked(null)
      focusNext.current = card.id
      setCards(pick.cards)
      setPhoneStage(pick.cards.find((item) => item.id === card.id)?.stage ?? card.stage)
      setSaid(`Move cancelled. ${card.name} is back where it was.`)
      return
    }

    const step = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const)[
      event.key as "ArrowLeft"
    ]
    if (!step) return
    event.preventDefault()
    const [horizontal, down] = step
    const across = getComputedStyle(event.currentTarget).direction === "rtl" ? -horizontal : horizontal

    if (!carrying && !event.shiftKey) {
      if (across) {
        for (let c = column + across; c >= 0 && c < STAGES.length; c += across) {
          const next = visible(STAGES[c])
          if (next.length) {
            setPhoneStage(STAGES[c])
            focusNext.current = next[Math.min(index, next.length - 1)].id
            setActive(focusNext.current)
            if (window.matchMedia("(min-width: 1024px)").matches) focusCard(focusNext.current)
            return
          }
        }
        return
      }
      focusCard(cardsHere[index + down]?.id)
      return
    }

    // Carrying (or Shift with an arrow): move the card.
    if (across) {
      const stage = STAGES[column + across]
      if (!stage) return
      const others = visible(stage)
      const before = others[Math.min(index, others.length)]?.id ?? null
      focusNext.current = card.id
      if (move(card.id, stage, before, carrying ? "key" : "menu")) setPhoneStage(stage)
      else focusNext.current = null
      return
    }
    const target = index + down
    if (target < 0 || target >= cardsHere.length) return
    const others = cardsHere.filter((item) => item.id !== card.id)
    focusNext.current = card.id
    move(card.id, card.stage, others[target]?.id ?? null, carrying ? "key" : "menu")
  }

  function menuMove(card: BoardCard, stage: BoardStage) {
    focusNext.current = card.id
    if (move(card.id, stage, null, "menu")) setPhoneStage(stage)
    else focusNext.current = null
  }

  async function create(event: React.FormEvent) {
    event.preventDefault()
    const name = draftName.trim()
    if (!name || !approver || saving) return
    const card: BoardCard = {
      id: crypto.randomUUID(),
      name,
      kind: "DOC",
      stage: "Draft",
      owner: me,
      approvals: [{ name: approver, state: "queued" }],
    }
    const next = [card, ...cards]
    if (!(await persist(next, cards))) return
    setCards(next)
    setCreating(false)
    setDraftName("")
    setQuery("")
    setView("all")
    setPhoneStage("Draft")
    focusNext.current = card.id
    const text = `Created ${name} in Draft.`
    setNotice({ text })
    setSaid(text)
  }

  function cancelCreate() {
    setCreating(false)
    setDraftName("")
    createButton.current?.focus()
  }

  /* Rendering */

  const dragged = drag ? cards.find((card) => card.id === drag.id) : undefined

  function renderGap(height: number, refusedCard?: BoardCard) {
    if (refusedCard) {
      return (
        <li
          aria-hidden="true"
          data-gap=""
          style={{ height }}
          className="flex items-center justify-center rounded-[14px] border border-dashed border-[var(--caution)]"
        >
          <LockIcon className="size-4 text-[var(--caution)]" />
        </li>
      )
    }
    return (
      <li
        aria-hidden="true"
        data-gap=""
        className="shrink-0 rounded-[14px] bg-[var(--gap)]"
        style={{ height }}
      />
    )
  }

  function renderColumn(stage: BoardStage) {
    const shownAll = visible(stage)
    const shown = shownAll.filter((card) => card.id !== drag?.id)
    const total = cards.filter((card) => card.stage === stage).length
    const isReview = stage === "In review"
    const isOver = isReview && total > reviewLimit
    const gapHere = drag?.stage === stage ? drag : null
    const refusedHere = gapHere?.blocked ? dragged : undefined
    const layoutKey = `${shown.map((card) => card.id).join()}|${gapHere ? (gapHere.before ?? "end") : ""}`
    const headingId = `${titleId}-${stage.replace(/\s/g, "")}`

    return (
      <section
        key={stage}
        aria-labelledby={headingId}
        data-column={stage}
        className={cn(
          "flex min-w-0 flex-col rounded-[18px] bg-[var(--neutral)] p-2.5 motion-safe:transition-colors motion-safe:duration-200 lg:min-h-[25rem]",
          stage !== phoneStage && "max-lg:hidden",
          gapHere && !gapHere.landing && "lg:bg-[var(--lane)]"
        )}
      >
        <header className="px-1.5 pt-1 pb-3 max-lg:sr-only">
          <div className="flex min-h-6 flex-wrap items-center gap-2">
            <StageIcon stage={stage} />
            <h3
              id={headingId}
              data-slot="column-title"
              className="text-[14px] leading-5 font-semibold tracking-[-0.01em]"
            >
              {stage}
            </h3>
            <span
              className={cn(
                "ms-auto rounded-md bg-[var(--face)] px-1.5 text-[12px] leading-5 font-medium tabular-nums shadow-[0_1px_3px_#0c1b3214]",
                isOver ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]"
              )}
            >
              {view === "all" && !query.trim() ? total : `${shownAll.length} of ${total}`}
              <span className="sr-only">
                {isReview
                  ? ` documents, limit ${reviewLimit}${isOver ? ", over the limit" : ""}`
                  : " documents"}
              </span>
            </span>
          </div>
        </header>

        {refusedHere && (
          <p className="mb-2 flex gap-2.5 rounded-[12px] bg-[var(--face)] px-3 py-2.5 text-[13px] leading-5 shadow-[inset_0_0_0_1px_var(--caution)]">
            <LockIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[var(--caution)]" />
            <span>
              <span className="font-medium">Not every approver has signed off.</span>{" "}
              <span className="text-[var(--hui-color-foreground-base-secondary)]">{refusal(refusedHere)}</span>
            </span>
          </p>
        )}
        <ul className="flex min-h-28 flex-col gap-2.5">
          {shown.map((card) => {
            const carrying = pick?.id === card.id
            const cardBlocked = blocked?.id === card.id ? blocked.text : undefined
            return (
              <React.Fragment key={card.id}>
                {gapHere?.before === card.id && renderGap(gapHere.height, refusedHere)}
                <motion.li
                  data-item={card.id}
                  layout={reduced ? false : "position"}
                  layoutDependency={layoutKey}
                  transition={SLIDE}
                  onPointerDown={(event) => onPointerDown(event, card)}
                  className="group/card relative select-none"
                >
                  <div
                    role="button"
                    tabIndex={card.id === focusable ? 0 : -1}
                    data-card={card.id}
                    aria-describedby={helpId}
                    aria-pressed={carrying}
                    aria-roledescription="Draggable card"
                    onFocus={() => setActive(card.id)}
                    onBlur={() => {
                      if (carrying && !focusNext.current) {
                        setCards(pick.cards)
                        setBlocked(null)
                        setPick(null)
                      }
                    }}
                    onKeyDown={(event) => onCardKeyDown(event, card)}
                    className={cn(
                      "block cursor-grab rounded-[14px] bg-[var(--face)] text-start shadow-[0_0_0_1px_#1429500d,0_2px_4px_#1023470a] dark:shadow-[0_0_0_1px_#ffffff13] outline-none focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-shadow motion-safe:duration-150 lg:active:cursor-grabbing",
                      !drag && "hover:shadow-[var(--card-hover)]",
                      carrying &&
                        "shadow-[var(--lift)] ring-[1.5px] ring-[var(--hui-color-background-accent-emphasis)] focus-visible:[outline:none] motion-safe:-translate-y-0.5",
                      cardBlocked && "ring-[1px] ring-[var(--caution)]"
                    )}
                  >
                    <CardFace
                      compact={compact}
                      card={card}
                      colors={colors}
                      today={today}
                      me={me}
                      blocked={cardBlocked}
                    />
                  </div>
                  <div
                    data-menu=""
                    className={cn(
                      "absolute end-2 top-2 z-10 rounded-lg bg-[var(--face)] opacity-100 motion-safe:transition-opacity max-lg:opacity-100",
                      card.cover &&
                        !compact &&
                        "opacity-0 group-hover/card:opacity-100 focus-within:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100",
                      drag && "invisible"
                    )}
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="link"
                            size="icon-sm"
                            disabled={saving}
                            aria-label={`Move ${card.name}`}
                            className="text-[var(--hui-color-foreground-base-secondary)]"
                          />
                        }
                      >
                        <EllipsisIcon aria-hidden="true" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className={cn(TOKENS, "min-w-56")}>
                        <DropdownMenuGroup>
                          <DropdownMenuLabel>Move to</DropdownMenuLabel>
                          {STAGES.filter((item) => item !== card.stage).map((item) => {
                            const gated = item === "Approved" && !allApproved(card)
                            return (
                              <DropdownMenuItem key={item} onClick={() => menuMove(card, item)}>
                                {gated ? (
                                  <LockIcon aria-hidden="true" />
                                ) : (
                                  <StageIcon stage={item} className="size-4" />
                                )}
                                <span className="flex flex-col">
                                  {item}
                                  {gated && (
                                    <span className="text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                                      {missing(card).length} still to approve
                                    </span>
                                  )}
                                </span>
                              </DropdownMenuItem>
                            )
                          })}
                        </DropdownMenuGroup>
                        {waitingOn(card) && waitingOn(card)?.name !== me && !card.reminded && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => remind(card, waitingOn(card)!.name)}>
                              <BellIcon aria-hidden="true" />
                              Remind {first(waitingOn(card)!.name)}
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.li>
              </React.Fragment>
            )
          })}
          {!shown.length && !gapHere && query.trim() && (
            <li className={cn(SECONDARY, "px-1 py-3")}>No matches in this stage.</li>
          )}
          {gapHere && gapHere.before === null && renderGap(gapHere.height, refusedHere)}
          {shown.length === 0 && !gapHere && !query.trim() && view !== "all" && total > 0 && (
            <li className={cn(SECONDARY, "px-1 py-1")}>
              {view === "late" ? "Nothing late here." : "Nothing waiting on you here."}
            </li>
          )}
          {shown.length === 0 && !gapHere && !query.trim() && (view === "all" || total === 0) && (
            <li className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-[14px] px-6 text-center shadow-[inset_0_0_0_1px_var(--slot)]">
              <span className="text-[13px] leading-5 font-medium">
                {stage === "Approved" ? "Nothing approved yet" : "Nothing here"}
              </span>
              <span className={cn(SECONDARY, "text-balance")}>
                {stage === "Approved"
                  ? "Cards arrive once every approver signs off."
                  : "Drag a card here to move it."}
              </span>
            </li>
          )}
        </ul>
      </section>
    )
  }

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, drag && "select-none", className)}>
      <WorkspaceBar navigation={navigation} />
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
          <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
            Approvals
          </h2>
          <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
            {plural(cards.length, "document")} on the way to signature.
          </p>
        </div>
        {(onNewDocument || people.length > 0) && (
          <Button
            variant="accent"
            ref={createButton}
            type="button"
            disabled={saving}
            aria-expanded={onNewDocument ? undefined : creating}
            onClick={onNewDocument ?? (() => (creating ? cancelCreate() : setCreating(true)))}
            className="max-sm:px-3"
          >
            <PlusIcon aria-hidden="true" />
            New document
          </Button>
        )}
      </header>

      {creating && (
        <form
          onSubmit={create}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !saving) cancelCreate()
          }}
          className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl bg-[var(--wash)] p-4"
        >
          <label className="grid min-w-0 flex-1 basis-56 gap-1.5 text-sm font-medium">
            Document name
            <Input
              autoFocus
              required
              disabled={saving}
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
            />
          </label>
          <div className="grid min-w-0 flex-1 basis-40 gap-1.5 text-sm font-medium">
            <span id="approval-board-approver">Approver</span>
            <Select
              items={approverItems}
              value={approver}
              disabled={saving}
              onValueChange={(next) => next && setApprover(next)}
            >
              <SelectTrigger aria-labelledby="approval-board-approver" className="min-w-0">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {approverItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
          <Button type="submit" disabled={saving || !draftName.trim()}>
            Create draft
          </Button>
          <Button type="button" disabled={saving} variant="ghost" onClick={cancelCreate}>
            Cancel
          </Button>
        </form>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <Tabs value={view} onValueChange={(value) => filter(query, value as View)} className="w-auto">
          <TabsList
            aria-label="Show"
            className="w-auto gap-0.5 rounded-[12px] bg-[var(--neutral)] p-1 shadow-none"
            indicatorClassName="rounded-lg bg-[var(--face)] shadow-[0_1px_4px_#1020441f]"
          >
            {VIEWS.map((item) => (
              <TabsTab
                key={item.id}
                value={item.id}
                className="h-8 flex-none gap-1.5 rounded-[8px] px-2.5 text-[13px] leading-5 max-sm:px-2"
              >
                <span className="max-sm:hidden">{item.label}</span>
                <span className="sm:hidden">{item.short}</span>
                <span
                  className={cn(
                    "font-normal tabular-nums",
                    item.id === "late" && counts.late > 0
                      ? "text-[var(--caution)]"
                      : "text-[var(--hui-color-foreground-base-secondary)]"
                  )}
                >
                  {counts[item.id]}
                </span>
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex min-w-0 items-center gap-2 max-sm:w-full">
          <div className="relative min-w-0 flex-1 sm:w-64">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 z-10 size-4 -translate-y-1/2 text-[var(--hui-color-foreground-base-secondary)]"
            />
            <Input
              type="search"
              ref={search}
              value={query}
              aria-label="Search board"
              placeholder="Search board"
              className="ps-9 pe-9 [&::-webkit-search-cancel-button]:hidden"
              onChange={(event) => filter(event.target.value, view)}
            />
            {query && (
              <Button
                size="icon-sm"
                variant="ghost"
                className="absolute end-1 top-1/2 -translate-y-1/2"
                aria-label="Clear search"
                onClick={() => {
                  filter("", view)
                  search.current?.focus()
                }}
              >
                <XIcon aria-hidden="true" />
              </Button>
            )}
          </div>
          <ToggleGroup
            aria-label="Card layout"
            value={[compact ? "compact" : "detailed"]}
            onValueChange={(values) => {
              if (values.length) setCompact(values[0] === "compact")
            }}
          >
            <ToggleGroupItem
              aria-label="Detailed cards"
              title="Detailed cards"
              value="detailed"
              className="px-2.5"
            >
              <LayoutGrid aria-hidden="true" />
            </ToggleGroupItem>
            <ToggleGroupItem
              aria-label="Compact cards"
              title="Compact cards"
              value="compact"
              className="px-2.5"
            >
              <Rows3 aria-hidden="true" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
      {query.trim() && (
        <p role="status" className={cn(SECONDARY, "mt-3")}>
          {plural(order.length, "matching document")}
        </p>
      )}
      {saving && (
        <p role="status" className={cn(SECONDARY, "mt-3")}>
          Saving changes…
        </p>
      )}

      <p id={helpId} className="sr-only">
        Arrow keys go between cards. Press Space to pick a card up, the arrow keys to carry it between stages
        and within a stage, Space to drop it and Escape to put it back. Shift with an arrow key moves it in one
        go. A card moves to Approved only when every approver has approved it.
      </p>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>

      {!query.trim() && view === "all" && (
        <div
          className={cn(
            "mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] border px-3.5 py-2.5 text-[13px]",
            over > 0
              ? "border-amber-500/20 bg-[#fff8eb] text-[#91440c] dark:bg-[#34261b] dark:text-amber-200"
              : "border-[var(--line)] bg-[var(--surface)]"
          )}
        >
          <Capacity count={reviewCount} limit={reviewLimit} />
          <p className="min-w-0 flex-1 basis-44 leading-5">{overAdvice}</p>
          {readyCard && (
            <Button
              variant="outline"
              size="sm"
              className="h-auto max-w-full py-1.5 text-[var(--hui-color-foreground-base-primary)]"
              disabled={Boolean(saving || drag || pick)}
              onClick={() => menuMove(readyCard, "Approved")}
            >
              <span className="min-w-0 whitespace-normal text-start">Move {readyCard.name} to Approved</span>
              <ArrowRight aria-hidden="true" />
            </Button>
          )}
        </div>
      )}

      {/* Phones: one stage at a time; nothing scrolls sideways. */}
      <ToggleGroup
        aria-label="Stage"
        value={[phoneStage]}
        onValueChange={(value) => {
          const next = value[0] as BoardStage | undefined
          if (next) {
            setPhoneStage(next)
            setActive(null)
          }
        }}
        className="mt-5 grid w-full grid-cols-4 gap-1 rounded-[12px] bg-[var(--wash)] p-1 lg:hidden"
      >
        {STAGES.map((stage) => {
          const total = cards.filter((card) => card.stage === stage).length
          const shownCount = visible(stage).length
          const isOver = stage === "In review" && total > reviewLimit
          return (
            <ToggleGroupItem
              key={stage}
              value={stage}
              aria-label={`${stage}, ${shownCount}${isOver ? `, over the limit of ${reviewLimit}` : ""}`}
              className="h-auto min-h-12 w-full min-w-0 flex-col gap-0.5 rounded-[8px] border-0 bg-transparent px-1 py-1.5 text-[13px] leading-4 shadow-none data-pressed:bg-[var(--tab)] data-pressed:shadow-[var(--card)]"
            >
              <span className="flex min-w-0 flex-col items-center gap-0.5">
                <span className="flex items-center gap-1.5">
                  <StageIcon stage={stage} className="size-3" />
                  <span
                    className={cn(
                      "tabular-nums",
                      isOver ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]"
                    )}
                  >
                    {shownCount}
                  </span>
                </span>
                <span className="max-w-full truncate">{SHORT[stage]}</span>
              </span>
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>

      <div ref={board} className="mt-3 grid grid-cols-1 items-start gap-3 lg:mt-4 lg:grid-cols-4">
        {STAGES.map(renderColumn)}
      </div>

      {drag && dragged && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed start-0 top-0 z-50"
          style={{ x, y, width: drag.width }}
        >
          <motion.div style={{ rotate: tilt }}>
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: drag.landing ? 1 : 1.02 }}
              transition={{ duration: 0.18 }}
              className={cn(
                "rounded-[14px] bg-[var(--face)] transition-shadow duration-200",
                drag.landing ? "shadow-[var(--card)]" : "shadow-[var(--lift)]",
                drag.blocked && "ring-[1px] ring-[var(--caution)]"
              )}
            >
              <CardFace compact={compact} card={dragged} colors={colors} today={today} me={me} />
            </motion.div>
          </motion.div>
        </motion.div>
      )}

      {/* The notice floats over the bottom of the board after a move. */}
      <div className="pointer-events-none sticky bottom-4 z-20 mt-2 flex justify-center sm:bottom-6">
        {notice && (
          <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200">
            <span className="min-w-0 py-1.5 pe-2 text-[13px] leading-5 max-sm:line-clamp-2">{notice.text}</span>
            {notice.previous && (
              <Button variant="link" size="sm" className={BAR_BUTTON} disabled={saving} onClick={undo}>
                <UndoIcon aria-hidden="true" />
                Undo
                <span className="text-[var(--bar-dim)] max-sm:hidden">⌘Z</span>
              </Button>
            )}
            {notice.remind && (
              <Button
                variant="link"
                size="sm"
                className={BAR_BUTTON}
                onClick={() => remind(notice.remind!.card, notice.remind!.person)}
              >
                <BellIcon aria-hidden="true" />
                Remind {first(notice.remind.person)}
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
        )}
      </div>
    </section>
  )
}

export type { DataApprovalBoardProps, BoardCard, BoardStage, Approval, ApprovalState, Person }
