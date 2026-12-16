"use client"

import * as React from "react"
import {
  ArrowRight as ArrowRightIcon,
  Bell as BellIcon,
  Check as CheckIcon,
  CircleDot as CircleDotIcon,
  FileText as FileTextIcon,
  Inbox as InboxIcon,
  Link as LinkIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Signature as SignatureIcon,
  Undo2 as UndoIcon,
  UserPlus as UserPlusIcon,
  X as XIcon,
} from "honestui/icons"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { RectoMark } from "@/registry/default/blocks/components/recto-mark"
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

/* --------------------------------------------------------------- Types */

type Stage = "Draft" | "In review" | "Changes requested" | "Approved" | "Signed"

type ApprovalState = "approved" | "waiting" | "changes" | "queued"

interface PaletteApproval {
  name: string
  /** approved, waiting (their turn), changes (they sent it back), queued (not their turn yet). */
  state: ApprovalState
  /** ISO date they were asked or answered. */
  since?: string
}

interface PaletteDocument {
  id: string
  name: string
  /** A short type code drawn on the page mark, such as MSA, NDA or SOW. */
  kind: string
  stage: Stage
  owner: string
  approvals: PaletteApproval[]
  updated: string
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

interface PalettePerson {
  name: string
  role: string
  color: AvatarColor
}

type PageId = "home" | "stage" | "assign"

/* ---------------------------------------------------------------- Data */

const STAGES: Stage[] = ["Draft", "In review", "Changes requested", "Approved", "Signed"]

const PEOPLE: PalettePerson[] = [
  { name: "Ines Duarte", role: "Legal lead", color: "iris" },
  { name: "Tomás Aller", role: "Finance", color: "gold" },
  { name: "Priya Nair", role: "Support", color: "pink" },
  { name: "Jonas Weck", role: "Operations", color: "cyan" },
  { name: "Mara Osei", role: "Brand", color: "purple" },
  { name: "Lena Fischer", role: "Legal", color: "grass" },
  { name: "Sam Okafor", role: "Sales", color: "sky" },
]

const DOCUMENTS: PaletteDocument[] = [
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
]

const GO_TO = [
  { id: "waiting", label: "Waiting on me", icon: InboxIcon },
  { id: "documents", label: "Documents", icon: FileTextIcon },
  { id: "ready", label: "Approval board", icon: SignatureIcon },
  { id: "settings", label: "Workspace settings", icon: SettingsIcon },
] as const

/* ------------------------------------------------------------- Helpers */

const TOKENS =
  "[--canvas:#f5f5f6] [--page:#ffffff] [--menu:#ffffff] [--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_5%,var(--menu))] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--page))] [--key:rgb(0_0_0/0.06)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--dim:0_0_0_200vmax_rgb(0_0_0/0.18)] dark:[--dim:0_0_0_200vmax_rgb(0_0_0/0.55)] dark:[--canvas:#0c0c0d] dark:[--page:#151516] dark:[--menu:#1c1c1e] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#252527] dark:[--sheet:#232325] dark:[--sheet-edge:rgb(255_255_255/0.24)] dark:[--sheet-line:rgb(255_255_255/0.18)] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_7%,var(--menu))] dark:[--key:rgb(255_255_255/0.08)] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_16%,var(--page))] dark:[--bar:#2b2b2e]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const FOCUS = "outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[-2px]"
const ITEM =
  "min-h-10 gap-3 rounded-[10px] bg-transparent px-3 py-2 text-sm leading-5 data-highlighted:bg-[var(--picked)] [&_[data-slot=command-item-trailing-icon]_svg]:size-3.5"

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

const isDone = (doc: PaletteDocument) => doc.stage === "Approved" || doc.stage === "Signed"
const waitingOn = (doc: PaletteDocument) =>
  doc.stage === "In review" ? doc.approvals.find((approval) => approval.state === "waiting") : undefined
const lateBy = (doc: PaletteDocument, today: string) =>
  doc.due && !isDone(doc) ? Math.max(0, days(doc.due, today)) : 0
const byDue = (a: PaletteDocument, b: PaletteDocument) => (a.due ?? "9999").localeCompare(b.due ?? "9999")

function statusLine(doc: PaletteDocument, today: string, me: string) {
  const who = (name: string) => (name === me ? "you" : first(name))
  switch (doc.stage) {
    case "Draft":
      return `${doc.owner === me ? "You are" : `${first(doc.owner)} is`} drafting`
    case "Changes requested":
      return doc.note ?? "Changes requested"
    case "In review": {
      const waiting = waitingOn(doc)
      return waiting ? `Waiting on ${who(waiting.name)} ${since(waiting.since, today)}` : "With the approvers"
    }
    case "Approved":
      return "Ready to sign"
    case "Signed":
      return `Signed ${shortDate(doc.updated)}`
  }
}

/** Keeps the approvers in step with a stage chosen by hand. */
function restage(doc: PaletteDocument, stage: Stage, today: string): PaletteDocument {
  let approvals = doc.approvals
  if (stage === "Approved" || stage === "Signed") {
    approvals = approvals.map((approval) =>
      approval.state === "approved" ? approval : { ...approval, state: "approved", since: today }
    )
  } else if (stage === "Draft") {
    approvals = approvals.map((approval) => ({ name: approval.name, state: "queued" }))
  } else {
    let held = false
    approvals = approvals.map((approval) => {
      if (approval.state === "approved") return approval
      if (held) return { ...approval, state: "queued" }
      held = true
      return { ...approval, state: stage === "In review" ? "waiting" : "changes", since: today }
    })
  }
  return { ...doc, stage, approvals, updated: today, note: undefined }
}

/** What moving to a stage will do, said before you do it. */
function stageEffect(doc: PaletteDocument, stage: Stage, me: string) {
  const names = (list: PaletteApproval[]) =>
    list.map((approval) => (approval.name === me ? "you" : first(approval.name))).join(" and ")
  const open = doc.approvals.filter((approval) => approval.state !== "approved")
  if (stage === doc.stage) return "This is where it is now."
  switch (stage) {
    case "Draft":
      return `Clears every approval. ${names(doc.approvals).replace(/^./, (c) => c.toUpperCase())} will be asked again when it goes back to review.`
    case "In review":
      return open.length
        ? `Asks ${names(open.slice(0, 1))} to approve next.`
        : "Sends it back to the approvers."
    case "Changes requested":
      return `Sends it back to ${doc.owner === me ? "you" : first(doc.owner)} to revise.`
    case "Approved":
      return open.length
        ? `Marks ${names(open)} as approved. It becomes ready to sign.`
        : "Every approver has said yes. It becomes ready to sign."
    case "Signed":
      return "Files it as signed. Nobody is asked again."
  }
}

function useIsMac() {
  return React.useSyncExternalStore(
    () => () => {},
    () => /mac|iphone|ipad/i.test(navigator.platform),
    () => true
  )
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
            stroke="var(--menu)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
          />
        </svg>
      )
  }
}

function Due({ doc, today }: { doc: PaletteDocument; today: string }) {
  if (!doc.due) return <span className="text-[var(--hui-color-foreground-base-secondary)]">–</span>
  const left = days(today, doc.due)
  if (isDone(doc))
    return (
      <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
        {shortDate(doc.due)}
      </span>
    )
  if (left < 0) return <span className="text-[var(--caution)] tabular-nums">{plural(-left, "day")} late</span>
  if (left === 0) return <span>Today</span>
  if (left === 1) return <span>Tomorrow</span>
  return (
    <span className="text-[var(--hui-color-foreground-base-secondary)] tabular-nums">{shortDate(doc.due)}</span>
  )
}

function Keys({ keys, className }: { keys: string[]; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex items-center gap-1", className)}>
      {keys.map((key, index) => (
        <kbd
          key={`${key}-${index}`}
          className="flex h-5 min-w-5 items-center justify-center rounded-[4px] border border-[var(--rule)] bg-[var(--wash)] px-1 font-sans text-[12px] leading-none text-[var(--hui-color-foreground-base-secondary)]"
        >
          {key}
        </kbd>
      ))}
    </span>
  )
}

/** Marks the part of a label that matches the query. */
function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim().toLocaleLowerCase()
  const index = needle ? text.toLocaleLowerCase().indexOf(needle) : -1
  if (index < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-transparent font-semibold text-inherit">
        {text.slice(index, index + needle.length)}
      </mark>
      {text.slice(index + needle.length)}
    </>
  )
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
  size?: "2" | "3" | "4" | "6"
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

/* -------------------------------------------------------------- Preview */

type Preview =
  | { type: "doc"; doc: PaletteDocument }
  | { type: "stage"; stage: Stage }
  | { type: "person"; person: PalettePerson }
  | { type: "action"; title: string; body: string }

const STEP_WORDS: Record<ApprovalState, (approval: PaletteApproval, today: string, me: string) => string> = {
  approved: (approval, today) => `Approved ${when(approval.since ?? today, today)}`,
  waiting: (approval, today, me) =>
    `${approval.name === me ? "Your" : "Their"} turn ${since(approval.since, today)}`,
  changes: (approval, today) => `Asked for changes ${when(approval.since ?? today, today)}`,
  queued: () => "Not asked yet",
}

function PreviewPane({
  preview,
  context,
  documents,
  me,
  today,
  colors,
}: {
  preview: Preview | null
  context: PaletteDocument
  documents: PaletteDocument[]
  me: string
  today: string
  colors: Map<string, AvatarColor>
}) {
  if (!preview)
    return <p className={SECONDARY}>Try a document name, a person, or a command such as Move to stage.</p>
  if (preview.type === "doc") {
    const doc = preview.doc
    const late = lateBy(doc, today)
    return (
      <div className="flex flex-col">
        <div
          aria-hidden="true"
          className="relative -mx-2 -mt-2 mb-4 flex h-28 justify-center overflow-hidden rounded-[10px] border border-[var(--rule)] bg-[#e0e8f6] pt-5 text-[#18243c] dark:bg-[#303d54]"
        >
          <div className="absolute top-5 h-40 w-[70%] rotate-[-7deg] rounded border border-[#aabbd6] bg-[#f9fbff]" />
          <div className="relative h-40 w-[70%] rotate-[4deg] rounded border border-[#cbd4e3] bg-white px-4 py-2.5 shadow-md">
            <span className="flex items-center justify-between text-[8px] font-semibold tracking-[.08em] uppercase">
              <RectoMark className="size-3 text-[#2555c7]" />
              {doc.kind}
            </span>
            <p className="mt-2 truncate border-t border-[#cfd7e5] pt-2 text-[12px] font-semibold tracking-tight">
              {doc.name}
            </p>
            <div className="mt-2 space-y-1.5">
              {[86, 100, 96, 55].map((pct) => (
                <div key={pct} className="h-0.5 rounded-full bg-[#cbd4e3]" style={{ width: `${pct}%` }} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="min-w-0">
            <p className="text-[17px] leading-5 font-semibold tracking-[-0.02em] [overflow-wrap:anywhere]">
              {doc.name}
            </p>
            <p className={cn("mt-0.5 text-balance", SECONDARY)}>
              {late > 0 && <span className="text-[var(--caution)]">{plural(late, "day")} late · </span>}
              {statusLine(doc, today, me)}
            </p>
          </div>
        </div>
        <dl className="mt-3">
          {(
            [
              [
                "Stage",
                <span key="s" className="inline-flex items-center gap-1.5">
                  <StageIcon stage={doc.stage} />
                  {doc.stage}
                </span>,
              ],
              [
                "Due",
                doc.due ? (
                  <span key="d" className="tabular-nums">
                    {shortDate(doc.due)}
                  </span>
                ) : (
                  "–"
                ),
              ],
              ["Pages", doc.pages ?? "–"],
              ["Owner", doc.owner === me ? "You" : doc.owner],
            ] as [string, React.ReactNode][]
          ).map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 border-b border-[var(--rule)] py-1.5 text-[13px] leading-5"
            >
              <dt className="text-[var(--hui-color-foreground-base-secondary)]">{label}</dt>
              <dd className="truncate">{value}</dd>
            </div>
          ))}
        </dl>
        <p className={cn("mt-5", SECONDARY)}>Approvers</p>
        <ol className="mt-2 flex flex-col gap-2.5">
          {doc.approvals.map((approval) => (
            <li key={approval.name} className="flex items-center gap-2.5">
              <Person
                name={approval.name}
                colors={colors}
                size="3"
                muted={approval.state !== "approved"}
                className={cn(
                  approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]",
                  approval.state === "changes" &&
                    "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_1.5px_var(--wash),0_0_0_3px_var(--caution)]"
                )}
              />
              <span className="min-w-0 text-[13px] leading-[18px]">
                <span className="block truncate font-medium">
                  {approval.name === me ? "You" : approval.name}
                </span>
                <span
                  className={cn(
                    "block truncate text-[var(--hui-color-foreground-base-secondary)]",
                    approval.state === "changes" && "text-[var(--caution)]"
                  )}
                >
                  {STEP_WORDS[approval.state](approval, today, me)}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    )
  }
  if (preview.type === "stage") {
    const effect = stageEffect(context, preview.stage, me)
    return (
      <div className="flex flex-col">
        <p className={SECONDARY}>Move {context.name}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm leading-5 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 text-[var(--hui-color-foreground-base-secondary)]">
            <StageIcon stage={context.stage} />
            {context.stage}
          </span>
          {preview.stage !== context.stage && (
            <>
              <ArrowRightIcon
                aria-hidden="true"
                className="size-3.5 text-[var(--hui-color-foreground-base-secondary)]"
              />
              <span className="inline-flex items-center gap-1.5 font-medium">
                <StageIcon stage={preview.stage} />
                {preview.stage}
              </span>
            </>
          )}
        </div>
        {/* Where it sits in the flow, from first draft to signature. */}
        <div aria-hidden="true" className="mt-5 flex items-center gap-1">
          {STAGES.filter((stage) => stage !== "Changes requested").map((stage) => {
            const target = preview.stage === "Changes requested" ? "In review" : preview.stage
            const reached = STAGES.indexOf(stage) <= STAGES.indexOf(target)
            return (
              <span
                key={stage}
                className={cn(
                  "h-1 flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-200",
                  reached
                    ? preview.stage === "Changes requested" && stage === "In review"
                      ? "bg-[var(--caution)]"
                      : "bg-[var(--hui-color-foreground-base-primary)]"
                    : "bg-[var(--rule)]"
                )}
              />
            )
          })}
        </div>
        <p className="mt-5 text-sm leading-[21px]">{effect}</p>
      </div>
    )
  }
  if (preview.type === "person") {
    const person = preview.person
    const theirs = documents.filter((doc) => waitingOn(doc)?.name === person.name).sort(byDue)
    return (
      <div className="flex flex-col">
        <div className="flex items-center gap-3">
          <Person name={person.name} colors={colors} size="4" />
          <div className="min-w-0">
            <p className="truncate text-[15px] leading-5 font-medium">
              {person.name}
              {person.name === me && (
                <span className="font-normal text-[var(--hui-color-foreground-base-secondary)]"> (you)</span>
              )}
            </p>
            <p className={SECONDARY}>{person.role}</p>
          </div>
        </div>
        <p className="mt-5 text-sm leading-[21px]">
          {person.name === context.owner
            ? `Already owns ${context.name}.`
            : `Makes ${first(person.name)} the owner of ${context.name}.`}
        </p>
        <p className={cn("mt-5", SECONDARY)}>
          {theirs.length
            ? `Waiting on ${person.name === me ? "you" : first(person.name)}`
            : "Nothing waiting on them"}
        </p>
        <ul className="mt-2 flex flex-col gap-2">
          {theirs.slice(0, 3).map((doc) => (
            <li key={doc.id} className="flex items-center gap-2 text-[13px] leading-5">
              <DocMark small />
              <span className="min-w-0 flex-1 truncate">{doc.name}</span>
              <Due doc={doc} today={today} />
            </li>
          ))}
        </ul>
      </div>
    )
  }
  return (
    <div className="flex flex-col">
      <p className="text-[15px] leading-5 font-medium">{preview.title}</p>
      <p className="mt-2 text-sm leading-[21px] text-[var(--hui-color-foreground-base-secondary)]">
        {preview.body}
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- Block */

interface CommandPaletteProps {
  navigation?: Partial<Record<(typeof GO_TO)[number]["id"], string>>
  documents?: PaletteDocument[]
  /** People who can own a document, with the tint of their initials. */
  people?: PalettePerson[]
  /** The id of the document open behind the menu. Actions apply to it. */
  contextId?: string
  /** The signed-in person. */
  me?: string
  /** The date the menu treats as today. */
  today?: string
  /** Opens with the menu showing. */
  defaultOpen?: boolean
  /** Called for every command run, with what it did in a sentence. */
  onCommand?: (command: string, detail: string) => void
  className?: string
}

export function CommandPalette({
  documents: initialDocuments = DOCUMENTS,
  people = PEOPLE,
  contextId = "tidewater",
  me = "Ines Duarte",
  today = "2026-12-07",
  defaultOpen = true,
  onCommand,
  className,
  navigation,
}: CommandPaletteProps) {
  const titleId = React.useId()
  const mac = useIsMac()
  const mod = mac ? "⌘" : "Ctrl"
  const [open, setOpen] = React.useState(defaultOpen)
  const [page, setPage] = React.useState<PageId>("home")
  const [query, setQuery] = React.useState("")
  const [documents, setDocuments] = React.useState(initialDocuments)
  const [currentId, setCurrentId] = React.useState(contextId)
  const [highlighted, setHighlighted] = React.useState<string | undefined>()
  const [notice, setNotice] = React.useState<{ text: string; previous?: PaletteDocument[] } | null>(null)
  const trigger = React.useRef<HTMLButtonElement>(null)
  // Open on arrival without fading in, so the first frame is already the menu.
  const [arrived, setArrived] = React.useState(!defaultOpen)

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const context = documents.find((doc) => doc.id === currentId) ?? documents[0]
  const mine = documents
    .filter((doc) => waitingOn(doc)?.name === me)
    .sort((a, b) => Number(b === context) - Number(a === context) || byDue(a, b))
  const recent = documents
    .filter((doc) => !mine.includes(doc))
    .sort((a, b) => Number(b === context) - Number(a === context) || b.updated.localeCompare(a.updated))
  const yourTurn = context && waitingOn(context)?.name === me

  const reset = () => {
    setPage("home")
    setQuery("")
  }

  const changeOpen = (next: boolean, details?: { reason?: string }) => {
    // Escape inside a nested page steps back instead of closing.
    if (!next && details?.reason === "escape-key" && page !== "home") {
      reset()
      return
    }
    setOpen(next)
    setArrived(true)
    if (!next) reset()
  }

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
        setArrived(true)
        reset()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 8000)
    return () => window.clearTimeout(timer)
  }, [notice])

  if (!context) {
    return (
      <div
        className={cn("flex min-h-56 flex-col items-center justify-center gap-3 p-8 text-center", className)}
      >
        <InboxIcon aria-hidden="true" className="size-6" />
        <p className="text-base font-medium">No documents yet</p>
        <p className={SECONDARY}>Your documents will be searchable here.</p>
      </div>
    )
  }

  const run = (command: string, text: string, previous?: PaletteDocument[]) => {
    setNotice({ text, previous })
    setOpen(false)
    reset()
    onCommand?.(command, text)
  }

  const update = (next: PaletteDocument) => {
    const previous = documents
    setDocuments((current) => current.map((doc) => (doc.id === next.id ? next : doc)))
    return previous
  }

  const goTo = (next: PageId) => {
    setPage(next)
    setQuery("")
  }

  /* Everything the list can show, keyed by the value the menu filters on. */
  const browsing = !query.trim()
  const previews = new Map<string, Preview>()
  const docItem = (doc: PaletteDocument) => {
    const value = `${doc.name} ${doc.kind} ${doc.owner}`
    previews.set(value, { type: "doc", doc })
    const late = lateBy(doc, today)
    return (
      <CommandItem
        key={doc.id}
        value={value}
        leadingIcon={<DocMark kind={doc.kind} className="h-6! w-5!" />}
        trailingIcon={
          <span className="flex items-center gap-2.5 text-[13px]">
            {late > 0 || doc.due ? <Due doc={doc} today={today} /> : null}
            <StageIcon stage={doc.stage} />
          </span>
        }
        onClick={() => {
          setCurrentId(doc.id)
          run("open", `Opened ${doc.name}`)
        }}
        className={ITEM}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">
            <Highlight text={doc.name} query={query} />
          </span>
          {doc.id === context.id && (
            <span className="hidden rounded-md bg-[var(--key)] px-1.5 text-[11px] text-[var(--hui-color-foreground-base-secondary)] sm:inline">
              Selected
            </span>
          )}
        </span>
        <span className="sr-only">, {doc.stage}</span>
      </CommandItem>
    )
  }

  const actionItem = ({
    value,
    label,
    icon,
    keys,
    nested,
    preview,
    onRun,
  }: {
    value: string
    label: string
    icon: React.ReactNode
    keys?: string[]
    nested?: boolean
    preview: Preview
    onRun: () => void
  }) => {
    previews.set(value, preview)
    return (
      <CommandItem
        key={value}
        value={value}
        leadingIcon={icon}
        trailingIcon={nested ? <ArrowRightIcon /> : keys ? <Keys keys={keys} /> : undefined}
        onClick={onRun}
        className={ITEM}
      >
        <Highlight text={label} query={query} />
      </CommandItem>
    )
  }

  const approve = () => {
    let handed = false
    const approvals = context.approvals.map((approval): PaletteApproval => {
      if (approval.name === me) return { ...approval, state: "approved", since: today }
      if (!handed && approval.state === "queued") {
        handed = true
        return { ...approval, state: "waiting", since: today }
      }
      return approval
    })
    const next = {
      ...context,
      approvals,
      updated: today,
      stage: approvals.every((approval) => approval.state === "approved")
        ? ("Approved" as Stage)
        : context.stage,
    }
    run("approve", `You approved ${context.name}`, update(next))
  }

  let list: React.ReactNode
  if (page === "home") {
    list = (
      <>
        <CommandGroup className="gap-0.5 py-1">
          <CommandLabel className="px-3 pt-1 pb-1.5 text-[13px] leading-4">Waiting on you</CommandLabel>
          {mine.map(docItem)}
        </CommandGroup>
        <CommandGroup className="gap-0.5 py-1">
          <CommandLabel className="px-3 pt-1 pb-1.5 text-[13px] leading-4">
            {browsing ? "Recent" : "Documents"}
          </CommandLabel>
          {(browsing ? recent.slice(0, 2) : recent).map(docItem)}
        </CommandGroup>
        <CommandGroup className="gap-0.5 py-1">
          <CommandLabel className="px-3 pt-1 pb-1.5 truncate text-[13px] leading-4">
            Actions for {context.name}
          </CommandLabel>
          {yourTurn &&
            actionItem({
              value: "Approve",
              label: "Approve",
              icon: <CheckIcon />,
              keys: [mod, "↵"],
              preview: {
                type: "action",
                title: `Approve ${context.name}`,
                body: (() => {
                  const next = context.approvals.find((approval) => approval.state === "queued")
                  return next
                    ? `It goes to ${first(next.name)} next.`
                    : "You are the last approver. It becomes ready to sign."
                })(),
              },
              onRun: approve,
            })}
          {actionItem({
            value: "Move to stage",
            label: "Move to stage…",
            icon: <CircleDotIcon />,
            nested: true,
            preview: { type: "stage", stage: context.stage },
            onRun: () => goTo("stage"),
          })}
          {actionItem({
            value: "Assign to owner",
            label: "Assign to…",
            icon: <UserPlusIcon />,
            nested: true,
            preview: {
              type: "person",
              person: people.find((person) => person.name === context.owner) ?? {
                name: context.owner,
                role: "Owner",
                color: "neutral",
              },
            },
            onRun: () => goTo("assign"),
          })}
          {actionItem({
            value: "Copy link",
            label: "Copy link",
            icon: <LinkIcon />,
            preview: {
              type: "action",
              title: "Copy link",
              body: `recto.app/harrow/d/${context.id}. Anyone in Harrow Legal can open it.`,
            },
            onRun: async () => {
              const url = `https://recto.app/harrow/d/${context.id}`
              try {
                await navigator.clipboard.writeText(url)
              } catch {
                setNotice({ text: `Copy manually: ${url}` })
                setOpen(false)
                reset()
                return
              }
              run("copy-link", "Link copied")
            },
          })}
          {!browsing &&
            actionItem({
              value: "Remind approvers nudge",
              label: "Remind the approvers",
              icon: <BellIcon />,
              preview: {
                type: "action",
                title: "Remind the approvers",
                body: "Sends one reminder to whoever holds it now.",
              },
              onRun: () => run("remind", `Reminded the approvers of ${context.name}`),
            })}
        </CommandGroup>
        {!browsing && (
          <CommandGroup className="gap-0.5 py-1">
            <CommandLabel className="px-3 pt-1 pb-1.5 text-[13px] leading-4">Go to</CommandLabel>
            {GO_TO.filter((item) => navigation?.[item.id] || onCommand).map((item) =>
              actionItem({
                value: `Go to ${item.label}`,
                label: item.label,
                icon: <item.icon />,
                preview: {
                  type: "action",
                  title: item.label,
                  body: `Opens ${item.label.toLowerCase()} in Harrow Legal.`,
                },
                onRun: () => {
                  const href = navigation?.[item.id]
                  run(`go-${item.id}`, `Opened ${item.label}`)
                  if (href) window.location.assign(href)
                },
              })
            )}
          </CommandGroup>
        )}
      </>
    )
  } else if (page === "stage") {
    list = (
      <CommandGroup className="gap-0.5 py-1">
        <CommandLabel className="px-3 pt-1 pb-1.5 text-[13px] leading-4">Stages</CommandLabel>
        {STAGES.map((stage) => {
          previews.set(stage, { type: "stage", stage })
          return (
            <CommandItem
              key={stage}
              value={stage}
              leadingIcon={<StageIcon stage={stage} />}
              trailingIcon={
                stage === context.stage ? (
                  <span className="flex items-center gap-1 text-[13px]">
                    <CheckIcon />
                    Current
                  </span>
                ) : undefined
              }
              onClick={() => {
                if (stage === context.stage) return changeOpen(false)
                run("stage", `Moved ${context.name} to ${stage}`, update(restage(context, stage, today)))
              }}
              className={ITEM}
            >
              <Highlight text={stage} query={query} />
            </CommandItem>
          )
        })}
      </CommandGroup>
    )
  } else {
    list = (
      <CommandGroup className="gap-0.5 py-1">
        <CommandLabel className="px-3 pt-1 pb-1.5 text-[13px] leading-4">People in Harrow Legal</CommandLabel>
        {people.map((person) => {
          const value = `${person.name} ${person.role}`
          previews.set(value, { type: "person", person })
          const waiting = documents.filter((doc) => waitingOn(doc)?.name === person.name).length
          return (
            <CommandItem
              key={person.name}
              value={value}
              leadingIcon={<Person name={person.name} colors={colors} />}
              trailingIcon={
                person.name === context.owner ? (
                  <span className="flex items-center gap-1 text-[13px]">
                    <CheckIcon />
                    Owner
                  </span>
                ) : (
                  <span className="text-[13px] tabular-nums">
                    {waiting ? `${waiting} waiting` : person.role}
                  </span>
                )
              }
              onClick={() => {
                if (person.name === context.owner) return changeOpen(false)
                run(
                  "assign",
                  `${person.name === me ? "You now own" : `${first(person.name)} now owns`} ${context.name}`,
                  update({ ...context, owner: person.name })
                )
              }}
              className={ITEM}
            >
              <Highlight text={person.name} query={query} />
              {person.name === me && (
                <span className="text-[var(--hui-color-foreground-base-secondary)]"> (you)</span>
              )}
            </CommandItem>
          )
        })}
      </CommandGroup>
    )
  }

  // The highlight can outlive a query that no longer matches it; only preview what is on screen.
  const needle = query.trim().toLocaleLowerCase()
  const preview =
    (highlighted &&
      (!needle || highlighted.toLocaleLowerCase().includes(needle)) &&
      previews.get(highlighted)) ||
    null
  const pageLabel = page === "stage" ? "Move to stage" : page === "assign" ? "Assign to" : null

  return (
    <div
      className={cn(
        TOKENS,
        open && "blur-[2px]",
        "flex h-svh w-full flex-col overflow-hidden bg-[var(--canvas)] text-[var(--hui-color-foreground-base-primary)] antialiased lg:flex-row [--hui-color-background-base-primary:var(--page)]",
        className
      )}
    >
      <nav aria-label="Workspace" className="hidden w-16 shrink-0 flex-col items-center gap-2 py-5 lg:flex">
        <RectoMark className="mb-4 size-6 text-[var(--hui-color-background-accent-emphasis)]" />
        {GO_TO.map(({ id, label, icon: Icon }) => {
          if (!navigation?.[id]) return null
          return (
            <a
              key={id}
              href={navigation[id]}
              aria-label={label}
              title={label}
              className={cn(
                "flex size-10 items-center justify-center rounded-xl text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--page)]",
                id === "waiting" &&
                  "bg-[var(--page)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--card)]",
                FOCUS
              )}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
            </a>
          )
        })}
        <Person name={me} colors={colors} size="4" className="mt-auto" />
      </nav>

      <section aria-labelledby={titleId} className="min-h-0 min-w-0 flex-1 px-2 pb-2 lg:py-2 lg:ps-0">
        <div className="relative h-full overflow-y-auto rounded-[18px] bg-[var(--page)] shadow-[var(--card)]">
          <div className="sticky top-0 z-10 flex h-16 items-center justify-between gap-3 border-b border-[var(--rule)] bg-[var(--page)] px-4 sm:px-6">
            <p className="flex min-w-0 items-center gap-2 text-sm font-medium">
              <RectoMark className="size-5 shrink-0 text-[var(--hui-color-background-accent-emphasis)] lg:hidden" />
              <span className="truncate">Harrow Legal</span>
            </p>
            <button
              ref={trigger}
              type="button"
              onClick={() => {
                setArrived(true)
                setOpen(true)
              }}
              aria-haspopup="dialog"
              aria-keyshortcuts="Meta+K Control+K"
              className={cn(
                "flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-[10px] bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_5%,transparent)] ps-2.5 pe-2 text-[13px] text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)] sm:w-60",
                FOCUS
              )}
            >
              <SearchIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
              <span className="flex-1 text-start max-sm:sr-only">Search or run a command</span>
              <span aria-hidden="true" className="text-[12px] max-sm:hidden">
                {mod}K
              </span>
            </button>
          </div>

          <div className="mx-auto w-full max-w-[1040px] pb-16 px-4 pt-6 sm:px-8 lg:px-12 lg:pt-9">
            <h2
              id={titleId}
              data-slot="page-title"
              className="mb-2 text-[30px] leading-9 font-semibold tracking-tight"
            >
              Waiting on me
            </h2>
            <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              {plural(mine.length, "document")} {mine.length === 1 ? "needs" : "need"} your decision. Press{" "}
              {mod}K to act on the selected one.
            </p>
            <ul className="-mx-3 mt-7 flex flex-col">
              {[...mine, ...recent].map((doc) => {
                const late = lateBy(doc, today)
                const selected = doc.id === context.id
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      aria-current={selected ? "true" : undefined}
                      onClick={() => {
                        setCurrentId(doc.id)
                        setArrived(true)
                        setOpen(true)
                      }}
                      className={cn(
                        "grid w-full cursor-pointer grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-4 rounded-[10px] px-3 py-2.5 text-start sm:grid-cols-[28px_minmax(0,1fr)_150px_96px]",
                        selected
                          ? "bg-[var(--picked)] [--row:var(--picked)]"
                          : "hover:bg-[var(--hover)] hover:[--row:var(--hover)]",
                        FOCUS
                      )}
                    >
                      <DocMark kind={doc.kind} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm leading-5 font-medium tracking-[-0.006em]">
                          {doc.name}
                        </span>
                        <span className={cn("block truncate", SECONDARY)}>
                          {late > 0 && (
                            <span className="text-[var(--caution)]">{plural(late, "day")} late · </span>
                          )}
                          {statusLine(doc, today, me)}
                        </span>
                      </span>
                      <span className="flex items-center gap-[5px] max-sm:hidden" aria-hidden="true">
                        {doc.approvals.map((approval) => (
                          <Person
                            key={approval.name}
                            name={approval.name}
                            colors={colors}
                            size="3"
                            muted={approval.state !== "approved"}
                            className={cn(
                              approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]",
                              approval.state === "changes" &&
                                "text-[var(--hui-color-foreground-base-primary)] shadow-[0_0_0_1.5px_var(--row,var(--page)),0_0_0_3px_var(--caution)]"
                            )}
                          />
                        ))}
                      </span>
                      <span className="text-end text-[13px] leading-5">
                        <span className="sr-only">Due </span>
                        <Due doc={doc} today={today} />
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {notice && !open ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center px-4">
              <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200">
                <span className="min-w-0 select-text [overflow-wrap:anywhere] py-1.5 pe-2 text-[13px] leading-5">
                  {notice.text}
                </span>
                {notice.previous && (
                  <Button
                    variant="link"
                    size="sm"
                    className="text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"
                    onClick={() => {
                      setDocuments(notice.previous!)
                      setNotice({ text: "Undone" })
                    }}
                  >
                    <UndoIcon aria-hidden="true" />
                    Undo
                  </Button>
                )}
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
          <p className="sr-only" aria-live="polite">
            {notice?.text}
          </p>
        </div>
      </section>

      <CommandDialog open={open} onOpenChange={changeOpen}>
        <CommandDialogContent
          title="Command menu"
          finalFocus={trigger}
          className={cn(
            TOKENS,
            !arrived && "motion-safe:data-starting-style:opacity-100",
            "max-h-[calc(100dvh-32px)] max-sm:max-h-[90dvh] w-[796px] max-w-[calc(100vw-20px)] rounded-[22px] bg-[var(--menu)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--float),var(--dim)] [transform:translate(-50%,clamp(12px,calc(50dvh_-_316px),16dvh))] max-sm:[transform:translate(-50%,min(5dvh,44px))] [--hui-color-background-base-primary:var(--menu)]"
          )}
        >
          {/* A fresh list for each page inside the menu, so the highlight starts at the top. */}
          <Command
            key={page}
            value={query}
            onValueChange={(value, details) => {
              if (details.reason === "input-change" || details.reason === "input-clear") setQuery(value)
            }}
            onItemHighlighted={(value) => setHighlighted(typeof value === "string" ? value : undefined)}
            className="min-h-0 flex-1 bg-transparent"
          >
            <div className="flex shrink-0 items-center gap-3 px-4 py-2 sm:px-5">
              {pageLabel && (
                <button
                  type="button"
                  onClick={reset}
                  aria-label={`Back from ${pageLabel}`}
                  className={cn(
                    "flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--wash)] px-2 text-[13px] font-medium",
                    FOCUS
                  )}
                >
                  <ArrowRightIcon aria-hidden="true" className="size-4 rotate-180" />
                  <span className="max-sm:sr-only">{pageLabel}</span>
                </button>
              )}
              <div className="min-w-0 flex-1 [&>div]:px-0">
                <CommandInput
                  leadingIcon={<SearchIcon />}
                  aria-expanded="true"
                  aria-label={pageLabel ? `${pageLabel}: search` : "Search documents and commands"}
                  placeholder={
                    page === "stage"
                      ? "Choose a stage"
                      : page === "assign"
                        ? "Find a person"
                        : "Find files or actions…"
                  }
                  className="text-base"
                  onKeyDown={(event) => {
                    if (event.key === "Backspace" && !query && page !== "home") {
                      event.preventDefault()
                      reset()
                    } else if (
                      event.key === "Enter" &&
                      (event.metaKey || event.ctrlKey) &&
                      page === "home" &&
                      yourTurn
                    ) {
                      event.preventDefault()
                      approve()
                    }
                  }}
                />
              </div>
              <button
                type="button"
                aria-label={query ? "Clear search" : "Close command menu"}
                className={cn(
                  "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--wash)]",
                  FOCUS
                )}
                onClick={(event) => {
                  if (!query) return changeOpen(false)
                  setQuery("")
                  event.currentTarget.parentElement?.querySelector("input")?.focus()
                }}
              >
                <XIcon aria-hidden="true" className="size-4" />
              </button>
            </div>
            <div aria-hidden="true" className="h-px shrink-0 bg-[var(--rule)]" />
            <div className="flex min-h-0 flex-1">
              <CommandContent className="max-h-[min(542px,calc(100dvh-155px))] min-w-0 flex-1 px-2 py-2 sm:px-3">
                <CommandEmpty className="text-sm">
                  Nothing matches “{query.trim()}”.{page !== "home" ? " Backspace goes back." : ""}
                </CommandEmpty>
                {list}
              </CommandContent>
              <aside
                aria-label="Preview"
                className="m-2.5 ms-0 hidden w-[288px] shrink-0 overflow-y-auto rounded-[14px] bg-[var(--wash)] p-4 md:block"
              >
                <PreviewPane
                  preview={preview}
                  context={context}
                  documents={documents}
                  me={me}
                  today={today}
                  colors={colors}
                />
              </aside>
            </div>
            <div className="flex shrink-0 items-center gap-4 border-t border-[var(--rule)] px-4 py-2.5 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
              <span className="flex items-center gap-1.5">
                <Keys keys={["↑", "↓"]} />
                Move
              </span>
              <span className="flex items-center gap-1.5">
                <Keys keys={["↵"]} />
                {page === "home" ? "Open" : "Choose"}
              </span>
              {page !== "home" ? (
                <span className="flex items-center gap-1.5">
                  <Keys keys={["⌫"]} />
                  Back
                </span>
              ) : null}
              <span className="ms-auto flex items-center gap-1.5">
                <Keys keys={["esc"]} />
                {page === "home" ? "Close" : "Back"}
              </span>
            </div>
          </Command>
        </CommandDialogContent>
      </CommandDialog>
    </div>
  )
}

export type { CommandPaletteProps, PaletteDocument, PaletteApproval, PalettePerson, Stage }
