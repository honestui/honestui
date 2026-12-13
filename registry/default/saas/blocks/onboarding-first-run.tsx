"use client"

import * as React from "react"
import {
  Bell as BellIcon,
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  Plus as PlusIcon,
  Send as SendIcon,
  Upload as UploadIcon,
  X as XIcon,
} from "honestui/icons"
import { AnimatePresence, LayoutGroup, motion, MotionConfig, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"
import { Tabs, TabsList, TabsTab } from "@/registry/default/ui/tabs"

/* ---------------------------------------------------------------- Types */

type Stage = "Draft" | "In review" | "Changes requested" | "Approved" | "Signed"

type ApprovalState = "approved" | "waiting" | "queued"

interface Approval {
  name: string
  state: ApprovalState
  /** ISO date they were asked or answered. */
  since?: string
}

interface FirstRunDocument {
  id: string
  name: string
  /** A short type code drawn on the page mark, such as MSA or NDA. */
  kind: string
  stage: Stage
  owner: string
  /** Approvers in order. */
  approvals: Approval[]
  /** ISO date of the last change. */
  updated: string
  /** ISO due date. */
  due?: string
  /** File size in bytes, for uploads. */
  size?: number
  /** Marks the sample, which only the person trying it sees. */
  sample?: boolean
  /** Set once someone was reminded from here. */
  reminded?: boolean
  /** Page count, for documents started from a template. */
  pages?: number
  /** The template a document was started from. */
  template?: string
}

interface FirstRunTemplate {
  name: string
  /** A short type code drawn on the page mark. */
  kind: string
  /** What the template is for, in one line. */
  note: string
  pages: number
  /** Who approves it, in order. */
  approvers: string[]
  /** The opening of the first page, drawn on the tile. Text in [brackets] is a field to fill in. */
  excerpt?: { title: string; parties: string; clause: string; text: string }
}

type AvatarColor = "neutral" | "indigo" | "orange" | "mint" | "sky" | "cyan" | "iris" | "purple" | "pink" | "gold" | "grass"

interface FirstRunPerson {
  name: string
  color: AvatarColor
}

type StepId = "add" | "send" | "invite"
type View = "all" | "mine" | "overdue" | "signed"

interface OnboardingFirstRunProps {
  /** The workspace name used in the copy. */
  workspace?: string
  /** The document "Try the sample" adds. */
  sample?: Omit<FirstRunDocument, "id" | "sample">
  /** Who approves an uploaded document, in order, once it is sent. */
  approvers?: string[]
  /** Starting points listed under the table. Each adds a draft with its own approval order. */
  templates?: FirstRunTemplate[]
  /** People who can approve, with the tint of their initials. */
  people?: FirstRunPerson[]
  /** The signed-in person. */
  me?: string
  /** ISO date the page treats as today. */
  today?: string
  /** Called with each file someone adds. Upload it here. */
  onFilesAdded?: (files: File[]) => void | Promise<void>
  /** Called when a draft is sent for approval. */
  onSend?: (document: FirstRunDocument) => void | Promise<void>
  /** Called when someone sends an invite from the checklist. */
  onInvite?: (email: string) => void | Promise<void>
  className?: string
}

/* ----------------------------------------------------------------- Data */

const PEOPLE: FirstRunPerson[] = [
  { name: "Ines Duarte", color: "iris" },
  { name: "Tomás Aller", color: "gold" },
  { name: "Priya Nair", color: "pink" },
  { name: "Jonas Weck", color: "cyan" },
  { name: "Mara Osei", color: "purple" },
  { name: "Lena Fischer", color: "grass" },
  { name: "Sam Okafor", color: "sky" },
]

const SAMPLE: Omit<FirstRunDocument, "id" | "sample"> = {
  name: "Kiln data processing addendum",
  kind: "DPA",
  stage: "In review",
  owner: "Ines Duarte",
  approvals: [
    { name: "Tomás Aller", state: "approved", since: "2026-12-03" },
    { name: "Priya Nair", state: "waiting", since: "2026-12-04" },
  ],
  updated: "2026-12-04",
  due: "2026-12-11",
}

const STAGES: { stage: Stage; hint: string }[] = [
  { stage: "Draft", hint: "What you upload starts here" },
  { stage: "In review", hint: "Out with approvers. Recto reminds them" },
  { stage: "Changes requested", hint: "" },
  { stage: "Approved", hint: "Everyone said yes, ready to sign" },
  { stage: "Signed", hint: "Signed and filed" },
]

const TEMPLATES: FirstRunTemplate[] = [
  {
    name: "Mutual NDA",
    kind: "NDA",
    note: "Both sides keep it confidential for two years",
    pages: 4,
    approvers: ["Tomás Aller"],
    excerpt: {
      title: "Mutual non-disclosure agreement",
      parties: "Harrow Legal and [Counterparty]",
      clause: "1. What counts as confidential",
      text: "Anything either party shares about its business, customers or pricing, in writing or out loud, from [Start date].",
    },
  },
  {
    name: "Statement of work",
    kind: "SOW",
    note: "Scope, milestones and fees for one project",
    pages: 11,
    approvers: ["Tomás Aller", "Lena Fischer"],
    excerpt: {
      title: "Statement of work",
      parties: "Under the Harrow MSA v4, with [Client]",
      clause: "2. Milestones and fees",
      text: "Fees are billed per milestone on acceptance. Each milestone has an owner on both sides and five working days for review.",
    },
  },
  {
    name: "Renewal order form",
    kind: "RNW",
    note: "The next term, the seat count and any price change",
    pages: 6,
    approvers: ["Lena Fischer", "Tomás Aller"],
    excerpt: {
      title: "Renewal order form",
      parties: "Harrow Legal and [Customer], term [Year]",
      clause: "3. Seats and price",
      text: "The renewal covers the seat count on the start date. A price change above 5% needs a second approver.",
    },
  },
  {
    name: "Supplier terms",
    kind: "TRM",
    note: "Payment, liability and termination for a new vendor",
    pages: 14,
    approvers: ["Tomás Aller", "Priya Nair"],
    excerpt: {
      title: "Supplier terms",
      parties: "Harrow Legal standard terms, version 7",
      clause: "4. Liability",
      text: "Each party's liability is capped at the fees paid in the twelve months before the claim, except for a breach of confidentiality.",
    },
  },
]

const STEPS: { id: StepId; title: string; done: string }[] = [
  { id: "add", title: "Add a document", done: "Added" },
  { id: "send", title: "Move a request along", done: "Moving" },
  { id: "invite", title: "Invite a teammate", done: "Invited" },
]

const VIEWS: { id: View; label: string; short: string }[] = [
  { id: "all", label: "All", short: "All" },
  { id: "mine", label: "Waiting on me", short: "Mine" },
  { id: "overdue", label: "Overdue", short: "Overdue" },
  { id: "signed", label: "Signed", short: "Signed" },
]

const ACCEPTED = /\.(pdf|docx?)$/i
const MAX_SIZE = 25 * 1024 * 1024
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* -------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the documents table uses. */
const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--hover-wash:#efeff1] [--tile-sheet:#ffffff] [--tab:#ffffff] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--ghost:rgb(0_0_0/0.06)] [--ghost-edge:rgb(0_0_0/0.12)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--hui-color-background-base-primary))] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--hui-color-background-base-primary))] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--hover-wash:#222225] dark:[--tile-sheet:#2a2a2d] dark:[--tab:#1e1e20] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--ghost:rgb(255_255_255/0.08)] dark:[--ghost-edge:rgb(255_255_255/0.18)] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--hui-color-background-base-primary))] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_16%,var(--hui-color-background-base-primary))]"

const SECONDARY = "text-[13px] leading-5 text-pretty text-[var(--hui-color-foreground-base-secondary)]"
const COLUMNS = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_9rem_4.5rem_6rem] xl:grid-cols-[minmax(0,1fr)_9rem_4.5rem_5rem_6rem]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

function days(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY)
}

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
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
  if (ago <= 0) return "Just now"
  if (ago === 1) return "Yesterday"
  if (ago < 7) return WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]
  return shortDate(iso)
}

const first = (name: string) => name.split(" ")[0]

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** A readable name and a type code from a file name. */
function fromFile(fileName: string) {
  const name = fileName
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  const lower = name.toLowerCase()
  const kind =
    [
      ["nda", "NDA"],
      ["msa", "MSA"],
      ["statement of work", "SOW"],
      ["sow", "SOW"],
      ["processing", "DPA"],
      ["dpa", "DPA"],
      ["lease", "LSE"],
      ["renewal", "RNW"],
      ["policy", "POL"],
      ["terms", "TRM"],
    ].find(([word]) => lower.includes(word))?.[1] ?? "DOC"
  return { name: name || "Untitled document", kind }
}

/* --------------------------------------------------------------- Pieces */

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

/** The outline of a page, for rows that are not there yet. */
function GhostMark({ live }: { live?: boolean }) {
  return (
    <svg aria-hidden="true" className="h-[34px] w-7 shrink-0" fill="none" viewBox="0 0 28 34">
      <path
        d="M4.25.75h14.5l6.5 6.5v22.5a3.5 3.5 0 0 1-3.5 3.5H4.25a3.5 3.5 0 0 1-3.5-3.5V4.25a3.5 3.5 0 0 1 3.5-3.5Z"
        stroke={live ? "var(--hui-color-background-accent-emphasis)" : "var(--ghost-edge)"}
        strokeDasharray="2.5 2"
        strokeWidth="0.75"
      />
    </svg>
  )
}

function StageIcon({ stage, className }: { stage: Stage; className?: string }) {
  const common = cn("size-3.5 shrink-0", className)
  switch (stage) {
    case "Draft":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle cx="7" cy="7" r="5.75" stroke="var(--hui-color-foreground-base-secondary)" strokeDasharray="2.2 1.8" strokeWidth="1.5" />
        </svg>
      )
    case "In review":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle cx="7" cy="7" r="5.75" stroke="var(--hui-color-background-accent-emphasis)" strokeWidth="1.5" />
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
          <path d="m4.4 7.2 1.8 1.8 3.5-3.7" stroke="var(--hui-color-foreground-success-emphasis)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      )
    case "Signed":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 14 14">
          <circle cx="7" cy="7" r="6.5" fill="var(--hui-color-foreground-base-primary)" />
          <path d="m4.4 7.2 1.8 1.8 3.5-3.7" stroke="var(--hui-color-background-base-primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      )
  }
}

const APPROVAL_WORDS: Record<ApprovalState, string> = {
  approved: "approved",
  waiting: "to approve now",
  queued: "not yet asked",
}

function Approvals({ approvals, colors }: { approvals: Approval[]; colors: Map<string, AvatarColor> }) {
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
              "motion-safe:transition-[box-shadow,background-color] motion-safe:duration-200",
              approval.state !== "approved" && "text-[var(--hui-color-foreground-base-secondary)]",
              approval.state === "waiting" && "text-[var(--hui-color-foreground-base-primary)]"
            )}
          >
            <AvatarFallback>{initials(approval.name)}</AvatarFallback>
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

function statusLine(doc: FirstRunDocument, today: string, me: string) {
  const who = (name: string) => (name === me ? "you" : first(name))
  if (doc.stage === "Draft") {
    const extent = doc.size ? ` · ${formatSize(doc.size)}` : doc.pages ? ` · ${doc.pages} pages` : ""
    return `${doc.owner === me ? "You are" : `${first(doc.owner)} is`} drafting${extent}`
  }
  if (doc.stage === "In review") {
    const waiting = doc.approvals.find((approval) => approval.state === "waiting")
    if (!waiting) return "With the approvers"
    if (doc.reminded) return `Reminded ${who(waiting.name)} just now`
    return `Waiting on ${who(waiting.name)} ${since(waiting.since, today)}`
  }
  if (doc.stage === "Approved") return `All ${doc.approvals.length} approved · ready to send for signature`
  if (doc.stage === "Signed") return `Signed ${shortDate(doc.updated)}`
  return "Changes requested"
}

/** Template text with its [fields] marked, the way the editor shows them. */
function Fill({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\])/).map((part, index) =>
    part.startsWith("[") ? (
      <span key={index} className="rounded-[6px] bg-[var(--picked)] px-[3px] text-[var(--hui-color-foreground-accent-primary)]">
        {part.slice(1, -1)}
      </span>
    ) : (
      <React.Fragment key={index}>{part}</React.Fragment>
    )
  )
}

/* ---------------------------------------------------------------- Block */

export function OnboardingFirstRun({
  workspace = "Harrow Legal",
  sample = SAMPLE,
  approvers = ["Tomás Aller", "Lena Fischer"],
  templates = TEMPLATES,
  people = PEOPLE,
  me = "Ines Duarte",
  today = "2026-12-07",
  onFilesAdded,
  onSend,
  onInvite,
  className,
}: OnboardingFirstRunProps) {
  const titleId = React.useId()
  const railId = React.useId()
  const dropHintId = React.useId()
  const dropErrorId = React.useId()
  const inviteId = React.useId()
  const inviteErrorId = React.useId()
  const templatesId = React.useId()
  const reduce = useReducedMotion()

  const [docs, setDocs] = React.useState<FirstRunDocument[]>([])
  const [uploading, setUploading] = React.useState<Record<string, number>>({})
  const [arrived, setArrived] = React.useState<string | null>(null)
  const [view, setView] = React.useState<View>("all")
  const [dragging, setDragging] = React.useState(false)
  const [adding, setAdding] = React.useState(false)
  const [sending, setSending] = React.useState<string | null>(null)
  const [sendError, setSendError] = React.useState<string | null>(null)
  const [invitingNow, setInvitingNow] = React.useState(false)
  const uploaded = React.useRef(new Map<string, string>())
  const [dropError, setDropError] = React.useState<string | null>(null)
  const [done, setDone] = React.useState<StepId[]>([])
  const [inviting, setInviting] = React.useState(false)
  const [inviteEmail, setInviteEmail] = React.useState("")
  const [inviteError, setInviteError] = React.useState<string | null>(null)
  const [invited, setInvited] = React.useState<string | null>(null)
  const [hidden, setHidden] = React.useState(false)
  const [openStep, setOpenStep] = React.useState<StepId | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const fileRef = React.useRef<HTMLInputElement>(null)
  const inviteRef = React.useRef<HTMLInputElement>(null)
  const dragDepth = React.useRef(0)
  const counter = React.useRef(0)

  const colors = React.useMemo(() => new Map(people.map((person) => [person.name, person.color])), [people])
  const hasSample = docs.some((doc) => doc.sample)
  const allDone = STEPS.every((step) => done.includes(step.id))
  const draft = docs.find((doc) => doc.stage === "Draft" && uploading[doc.id] === undefined)
  const waitingDoc = docs.find(
    (doc) => doc.stage === "In review" && !doc.reminded && doc.approvals.some((approval) => approval.state === "waiting" && approval.name !== me)
  )

  // Uploads count up to done, then the row settles into Draft.
  React.useEffect(() => {
    const ids = Object.keys(uploading)
    if (ids.length === 0) return
    const timer = window.setTimeout(() => {
      setUploading((current) => {
        const next: Record<string, number> = {}
        for (const [key, value] of Object.entries(current)) {
          const step = value + 18 + Math.round(Math.random() * 14)
          if (step < 100) next[key] = step
        }
        return next
      })
    }, 90)
    return () => window.clearTimeout(timer)
  }, [uploading])

  // The arrival tint fades once the row has landed.
  React.useEffect(() => {
    if (!arrived) return
    const timer = window.setTimeout(() => setArrived(null), 1600)
    return () => window.clearTimeout(timer)
  }, [arrived])

  function tick(step: StepId) {
    setDone((current) => (current.includes(step) ? current : [...current, step]))
  }

  function addSample() {
    if (hasSample) return
    setDocs((current) => [{ ...sample, id: "sample", sample: true }, ...current])
    setArrived("sample")
    setView("all")
    tick("add")
    setAnnouncement(`Added the sample, ${sample.name}, to In review. It is waiting on ${first(sample.approvals.find((a) => a.state === "waiting")?.name ?? "")}.`)
  }

  async function addFiles(list: FileList | File[] | null) {
    const files = Array.from(list ?? [])
    if (adding || !files.length) return
    const accepted = new Map<string, File>()
    const skipped: string[] = []
    for (const file of files) {
      const key = JSON.stringify([file.name, file.size, file.lastModified])
      if (!ACCEPTED.test(file.name)) skipped.push(`${file.name} is not a PDF or Word file.`)
      else if (!file.size) skipped.push(`${file.name} is empty.`)
      else if (file.size > MAX_SIZE) skipped.push(`${file.name} is ${formatSize(file.size)}. The limit is 25 MB.`)
      else if (uploaded.current.has(key) || accepted.has(key)) skipped.push(`${file.name} has already been added.`)
      else accepted.set(key, file)
    }
    setDropError(skipped.length > 1 ? `${skipped[0]} Skipped ${skipped.length} files in total.` : skipped[0] ?? null)
    const good = Array.from(accepted.values())
    if (!good.length) return
    if (onFilesAdded) {
      setAdding(true)
      try {
        await onFilesAdded(good)
      } catch {
        setDropError("Couldn’t upload the files. Choose them again to retry.")
        return
      } finally {
        setAdding(false)
      }
    }
    const added = good.map((file) => {
      counter.current += 1
      const { name, kind } = fromFile(file.name)
      return {
        id: `upload-${counter.current}`,
        name,
        kind,
        stage: "Draft" as Stage,
        owner: me,
        approvals: approvers.map((person) => ({ name: person, state: "queued" as ApprovalState })),
        updated: today,
        size: file.size,
      }
    })
    Array.from(accepted.keys()).forEach((key, index) => uploaded.current.set(key, added[index].id))
    setDocs((current) => [...added, ...current])
    if (!onFilesAdded && !reduce) setUploading((current) => ({ ...current, ...Object.fromEntries(added.map((doc) => [doc.id, 6])) }))
    setArrived(added[0].id)
    setView("all")
    tick("add")
    setAnnouncement(`Added ${added.length === 1 ? added[0].name : `${added.length} documents`} to Draft.`)
  }

  function startFromTemplate(template: FirstRunTemplate) {
    if (docs.some((doc) => doc.template === template.name)) return
    counter.current += 1
    const id = `template-${counter.current}`
    setDocs((current) => [
      {
        id,
        name: template.name,
        kind: template.kind,
        stage: "Draft",
        owner: me,
        approvals: template.approvers.map((person) => ({ name: person, state: "queued" as ApprovalState })),
        updated: today,
        pages: template.pages,
        template: template.name,
      },
      ...current,
    ])
    setArrived(id)
    setView("all")
    tick("add")
    setAnnouncement(`Added ${template.name} to Draft. ${template.approvers.map(first).join(", then ")} will approve it once you send it.`)
  }

  async function send(id: string) {
    const doc = docs.find((item) => item.id === id)
    if (!doc || doc.stage !== "Draft" || sending) return
    if (!doc.approvals.length) {
      setSendError("Add an approver before sending this draft.")
      return
    }
    setSending(id)
    setSendError(null)
    try {
      await onSend?.(doc)
    } catch {
      setSendError(`Couldn’t send ${doc.name}. It’s still in Draft. Try again.`)
      return
    } finally {
      setSending(null)
    }
    setDocs((list) => list.map((item) => item.id !== id ? item : {
      ...item,
      stage: "In review",
      updated: today,
      approvals: item.approvals.map((approval, index) => ({
        ...approval,
        state: index === 0 ? "waiting" : "queued",
        since: index === 0 ? today : undefined,
      })),
    }))
    setArrived(id)
    tick("send")
    setAnnouncement(`Sent ${doc.name} for approval. It moved to In review, waiting on ${first(doc.approvals[0].name)}.`)
  }

  function remind(id: string) {
    const doc = docs.find((item) => item.id === id)
    const waiting = doc?.approvals.find((approval) => approval.state === "waiting")
    setDocs((list) => list.map((item) => (item.id === id ? { ...item, reminded: true } : item)))
    tick("send")
    if (waiting) setAnnouncement(`Reminded ${first(waiting.name)}.`)
  }

  function remove(id: string) {
    for (const [key, documentId] of uploaded.current) {
      if (documentId === id) uploaded.current.delete(key)
    }
    setSendError(null)
    const doc = docs.find((item) => item.id === id)
    setDocs((list) => list.filter((item) => item.id !== id))
    if (doc) setAnnouncement(`Removed ${doc.sample ? "the sample" : doc.name}.`)
  }

  async function sendInvite(event: React.FormEvent) {
    event.preventDefault()
    if (invitingNow) return
    const value = inviteEmail.trim().toLowerCase()
    if (!value || !EMAIL_PATTERN.test(value)) {
      setInviteError(value ? "That email is missing an @ or a domain." : "Enter their work email.")
      inviteRef.current?.focus()
      return
    }
    setInviteError(null)
    setInvitingNow(true)
    try {
      await onInvite?.(value)
    } catch {
      setInviteError("Couldn’t send the invite. Check the address and try again.")
      return
    } finally {
      setInvitingNow(false)
    }
    setInvited(value)
    setInviting(false)
    setInviteEmail("")
    setInviteError(null)
    tick("invite")
    setAnnouncement(`Invite sent to ${value}.`)
  }

  /* Views */

  const inView = (doc: FirstRunDocument, which: View) => {
    if (which === "mine") return doc.stage === "In review" && doc.approvals.some((a) => a.state === "waiting" && a.name === me)
    if (which === "overdue") return Boolean(doc.due) && doc.stage !== "Approved" && doc.stage !== "Signed" && days(doc.due!, today) > 0
    if (which === "signed") return doc.stage === "Signed"
    return true
  }
  const counts = Object.fromEntries(VIEWS.map((item) => [item.id, docs.filter((doc) => inView(doc, item.id)).length])) as Record<View, number>
  const shown = docs.filter((doc) => inView(doc, view))

  /* Drag and drop */

  const dropProps = {
    onDragEnter: (event: React.DragEvent) => {
      if (!event.dataTransfer.types.includes("Files")) return
      event.preventDefault()
      dragDepth.current += 1
      setDragging(true)
    },
    onDragOver: (event: React.DragEvent) => {
      if (!event.dataTransfer.types.includes("Files")) return
      event.preventDefault()
      event.dataTransfer.dropEffect = "copy"
    },
    onDragLeave: () => {
      dragDepth.current = Math.max(0, dragDepth.current - 1)
      if (dragDepth.current === 0) setDragging(false)
    },
    onDrop: (event: React.DragEvent) => {
      event.preventDefault()
      dragDepth.current = 0
      setDragging(false)
      addFiles(event.dataTransfer.files)
    },
  }

  const pending = STEPS.find((step) => !done.includes(step.id))?.id
  // Any open step can be picked; otherwise the first one still to do is open.
  const nextStep = openStep && !done.includes(openStep) ? openStep : pending

  /* Rendering */

  function renderRow(doc: FirstRunDocument) {
    const progress = uploading[doc.id]
    const isUploading = progress !== undefined
    const late = doc.due && doc.stage !== "Approved" && doc.stage !== "Signed" ? days(doc.due, today) : 0
    const waiting = doc.approvals.find((approval) => approval.state === "waiting")
    return (
      <motion.li
        key={doc.id}
        layoutId={doc.id}
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        className={cn(
          COLUMNS,
          "group/row relative -mx-3 rounded-[10px] px-3 py-2.5 [--row:var(--hui-color-background-base-primary)] hover:bg-[var(--hover)] hover:[--row:var(--hover)] motion-safe:transition-colors motion-safe:duration-500",
          arrived === doc.id && "bg-[var(--picked)] [--row:var(--picked)] hover:bg-[var(--picked)] hover:[--row:var(--picked)]"
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <motion.span
            initial={{ y: -14, rotate: -8, scale: 1.08 }}
            animate={{ y: 0, rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.05 }}
          >
            <DocMark kind={doc.kind} />
          </motion.span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-sm leading-5 font-medium tracking-[-0.006em]">
              <span className="truncate">{doc.name}</span>
              {doc.sample && (
                <span className="shrink-0 rounded-[6px] bg-[var(--wash)] px-1.5 text-[13px] leading-5 font-normal text-[var(--hui-color-foreground-base-secondary)]">
                  Sample
                </span>
              )}
            </p>
            {isUploading ? (
              <span className="mt-1.5 flex items-center gap-2" role="status" aria-label={`Uploading ${doc.name}`}>
                <span className="h-1 w-32 overflow-hidden rounded-full bg-[var(--ghost)]">
                  <span
                    className="block h-full rounded-full bg-[var(--hui-color-background-accent-emphasis)] transition-[width] duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </span>
                <span className="text-[13px] leading-4 tabular-nums text-[var(--hui-color-foreground-base-secondary)]">Uploading</span>
              </span>
            ) : (
              <span className={cn("block truncate", SECONDARY)}>
                {late > 0 && <span className="text-[var(--caution)]">{late} {late === 1 ? "day" : "days"} late · </span>}
                {statusLine(doc, today, me)}
              </span>
            )}
          </div>
        </div>
        <div className="max-sm:hidden">
          <Approvals approvals={doc.approvals} colors={colors} />
        </div>
        <span className={cn("text-[13px] leading-5 tabular-nums max-sm:hidden", late > 0 && "font-medium text-[var(--caution)]")}>
          {doc.due ? shortDate(doc.due) : <span className="text-[var(--hui-color-foreground-base-secondary)]">No date</span>}
        </span>
        <span className="text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] max-xl:hidden">
          {relative(doc.updated, today)}
        </span>
        <div className="flex items-center justify-end sm:justify-start">
          <span className="flex items-center gap-0.5">
            {doc.stage === "Draft" && !isUploading && (
              <Button variant="outline" size="sm" disabled={Boolean(sending)} aria-busy={sending === doc.id} onClick={() => send(doc.id)} className="max-sm:px-2">
                <SendIcon aria-hidden="true" />
                <span className="max-sm:sr-only">Send</span>
                <span className="sr-only"> {doc.name} for approval</span>
              </Button>
            )}
            {doc.stage === "In review" && waiting && waiting.name !== me && !doc.reminded && (
              <Button
                variant="link"
                size="icon-sm"
                aria-label={`Remind ${waiting.name} about ${doc.name}`}
                className="text-[var(--hui-color-foreground-base-secondary)]"
                onClick={() => remind(doc.id)}
              >
                <BellIcon aria-hidden="true" />
              </Button>
            )}
            {(doc.sample || doc.stage === "Draft") && !isUploading && (
              <Button
                variant="link"
                size="icon-sm"
                aria-label={doc.sample ? "Remove the sample" : `Remove ${doc.name}`}
                className="text-[var(--hui-color-foreground-base-secondary)] opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
                disabled={sending === doc.id}
                onClick={() => remove(doc.id)}
              >
                <XIcon aria-hidden="true" />
              </Button>
            )}
          </span>
        </div>
      </motion.li>
    )
  }

  function renderGroups() {
    const groups = STAGES.map((group) => ({ ...group, rows: shown.filter((doc) => doc.stage === group.stage) })).filter(
      (group) => group.rows.length > 0 || (dragging && group.stage === "Draft")
    )
    // A new workspace has no table yet: the templates below are the starting point.
    if (groups.length === 0 && docs.length === 0) return null
    if (groups.length === 0) {
      return (
        <p className={cn("py-14 text-center", SECONDARY)}>
          {view === "mine" ? "Nothing is waiting on you yet." : view === "overdue" ? "Nothing is overdue." : "Nothing signed yet."}
        </p>
      )
    }
    return (
      <LayoutGroup>
        <div className={cn(COLUMNS, "h-9 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden")}>
          <span className="ps-10">Document</span>
          <span>Approvals</span>
          <span>Due</span>
          <span className="max-xl:hidden">Updated</span>
          <span />
        </div>
        {groups.map((group, index) => {
          const empty = group.rows.length === 0
          return (
            <section key={group.stage} aria-label={`${group.stage}, ${group.rows.length}`} className={index === 0 ? "pt-1" : "pt-5"}>
              <div className="-mx-3 flex h-9 items-center gap-2 rounded-[10px] bg-[var(--wash)] px-3 text-[13px] leading-5 font-medium">
                <StageIcon stage={group.stage} />
                {group.stage}
                <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{group.rows.length}</span>
                {empty && group.hint && (
                  <span className="ms-auto truncate font-normal text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                    {group.hint}
                  </span>
                )}
              </div>
              <ul className="mt-1 flex flex-col">
                <AnimatePresence initial={false} mode="popLayout">
                  {dragging && group.stage === "Draft" && (
                    <motion.li
                      key="landing"
                      aria-hidden="true"
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="-mx-3 pt-1"
                    >
                      <span className="flex h-[54px] items-center gap-3 rounded-[10px] bg-[var(--picked)] px-3 text-[13px] leading-5 text-[var(--hui-color-foreground-accent-primary)] outline-1 -outline-offset-1 outline-[var(--hui-color-background-accent-emphasis)] outline-dashed">
                        <GhostMark live />
                        Lands here as a draft
                      </span>
                    </motion.li>
                  )}
                  {group.rows.map(renderRow)}
                </AnimatePresence>
              </ul>
            </section>
          )
        })}
      </LayoutGroup>
    )
  }

  function renderTemplates() {
    if (templates.length === 0) return null
    return (
      <section aria-labelledby={templatesId} className={docs.length > 0 ? "mt-12" : "mt-9"}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 id={templatesId} data-slot="section-title" className="text-[15px] leading-6 font-medium tracking-[-0.01em]">
            {docs.length > 0 ? "Or start from a template" : "Start from a template"}
          </h3>
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2">
          {templates.map((template) => {
            const added = docs.some((doc) => doc.template === template.name)
            const order =
              template.approvers.length === 1
                ? `${first(template.approvers[0])} approves`
                : template.approvers.map(first).join(", then ")
            return (
              <li key={template.name} className="group/template flex min-w-0 flex-col">
                {/* The first page, cut off by the tile: enough to know which contract it is. */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "relative h-[168px] overflow-hidden rounded-[14px] bg-[var(--wash)] px-6 pt-5 motion-safe:transition-colors motion-safe:duration-200 max-sm:h-[148px]",
                    added ? "bg-[var(--picked)]" : "group-hover/template:bg-[var(--hover-wash)]"
                  )}
                >
                  <div
                    className={cn(
                      "h-full rounded-t-[8px] bg-[var(--tile-sheet)] px-5 pt-4 shadow-[var(--card)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
                      added && "motion-safe:translate-y-2"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="truncate text-[13px] leading-5 font-medium">{template.excerpt?.title ?? template.name}</p>
                      {added ? (
                        <span className="shrink-0 rounded-[6px] bg-[var(--hui-color-background-accent-emphasis)] px-1.5 text-[13px] leading-5 font-medium text-[var(--hui-color-foreground-accent-emphasis)]">
                          Draft
                        </span>
                      ) : null}
                    </div>
                    {template.excerpt && (
                      <>
                        <p className="truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                          <Fill text={template.excerpt.parties} />
                        </p>
                        <p className="mt-3 text-[13px] leading-5 font-medium">{template.excerpt.clause}</p>
                        <p className="mt-0.5 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                          <Fill text={template.excerpt.text} />
                        </p>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">{template.name}</p>
                    <p className={cn("flex min-w-0 items-center gap-1.5", SECONDARY)}>
                      <span className="tabular-nums">{template.pages} pages</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{order}</span>
                    </p>
                  </div>
                  {added ? (
                    <span className="inline-flex h-8 shrink-0 items-center gap-1.5 ps-2 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                      <CheckIcon aria-hidden="true" className="size-3.5" />
                      In Draft
                    </span>
                  ) : (
                    <Button variant="outline" size="sm" className="shrink-0" onClick={() => startFromTemplate(template)}>
                      Use template
                      <span className="sr-only">: {template.name}</span>
                    </Button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  function stepBody(step: StepId) {
    if (step === "add") {
      return (
        <>
          <p className={SECONDARY}>Drop a file on the page, or try a sample that is halfway through review.</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={addSample} disabled={hasSample}>
            Try the sample
          </Button>
        </>
      )
    }
    if (step === "send") {
      if (draft) {
        return (
          <>
            <p className={SECONDARY}>
              Send <span className="text-[var(--hui-color-foreground-base-primary)]">{draft.name}</span> to {first(draft.approvals[0]?.name ?? "")}
              {draft.approvals.length > 1 ? ` and ${first(draft.approvals[1].name)}` : ""}.
            </p>
            <Button variant="outline" size="sm" className="mt-3" disabled={Boolean(sending)} onClick={() => send(draft.id)}>
              <SendIcon aria-hidden="true" />
              Send for approval
            </Button>
          </>
        )
      }
      if (waitingDoc) {
        const who = waitingDoc.approvals.find((approval) => approval.state === "waiting")!
        return (
          <>
            <p className={SECONDARY}>
              {waitingDoc.sample ? "The sample is" : `${waitingDoc.name} is`} waiting on {first(who.name)}. Give them a nudge.
            </p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => remind(waitingDoc.id)}>
              <BellIcon aria-hidden="true" />
              Remind {first(who.name)}
            </Button>
          </>
        )
      }
      return <p className={SECONDARY}>Send a draft for approval, or remind someone it is waiting on.</p>
    }
    return inviting ? (
      <form noValidate onSubmit={sendInvite} className="mt-1 flex flex-col gap-2">
        <Label htmlFor={inviteId} className="text-[13px]">
          Teammate&apos;s email
        </Label>
        <Input
          ref={inviteRef}
          id={inviteId}
          type="email"
          autoComplete="email"
          placeholder="tomas@harrow.co"
          readOnly={invitingNow}
          value={inviteEmail}
          onChange={(event) => {
            setInviteEmail(event.target.value)
            setInviteError(null)
          }}
          aria-invalid={inviteError ? true : undefined}
          aria-describedby={inviteError ? inviteErrorId : undefined}
        />
        {inviteError && (
          <p role="alert" id={inviteErrorId} className="flex gap-1.5 text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]">
            <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            {inviteError}
          </p>
        )}
        <span className="flex gap-1.5">
          <Button type="submit" size="sm" variant="outline" disabled={invitingNow}>
            {invitingNow ? "Sending…" : "Send invite"}
          </Button>
          <Button type="button" size="sm" variant="ghost" disabled={invitingNow} onClick={() => setInviting(false)}>
            Cancel
          </Button>
        </span>
      </form>
    ) : (
      <>
        <p className={SECONDARY}>Approvals need someone to approve. They get an email and land on this page.</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => {
            setInviting(true)
            requestAnimationFrame(() => inviteRef.current?.focus())
          }}
        >
          Invite someone
        </Button>
      </>
    )
  }

  function doneLine(step: StepId) {
    if (step === "add") {
      const count = docs.length
      return count === 0 ? "Added, then removed" : `${count} ${count === 1 ? "document" : "documents"} in ${workspace}`
    }
    if (step === "send") return "A request is moving"
    return invited ? `Invited ${invited}` : "Invited"
  }

  const doneCount = done.length

  function renderRail() {
    if (hidden) return null
    return (
      <aside aria-labelledby={railId} className="xl:sticky xl:top-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 id={railId} data-slot="rail-title" className="text-[15px] leading-6 font-medium tracking-[-0.01em]">
            {allDone ? `${workspace} is up and running` : "Getting started"}
          </h3>
          <span className="text-[13px] leading-5 tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
            {doneCount} of {STEPS.length}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Getting started"
          aria-valuemin={0}
          aria-valuemax={STEPS.length}
          aria-valuenow={doneCount}
          className="mt-2.5 flex gap-1"
        >
          {STEPS.map((step, index) => (
            <span key={step.id} className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--ghost)]">
              <motion.span
                className="block h-full rounded-full bg-[var(--hui-color-background-accent-emphasis)]"
                initial={false}
                animate={{ width: index < doneCount ? "100%" : "0%" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </span>
          ))}
        </div>

        <ol className="mt-5 flex flex-col gap-1">
          {STEPS.map((step) => {
            const isDone = done.includes(step.id)
            const current = step.id === nextStep
            return (
              <li
                key={step.id}
                className={cn(
                  "rounded-[12px] px-3 py-2.5 motion-safe:transition-colors",
                  current && "bg-[var(--wash)] pb-3.5",
                  // Phones keep only the step that is next; the bar above tells the rest.
                  !current && !allDone && "max-xl:hidden"
                )}
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                    {isDone ? (
                      <motion.span
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 24 }}
                        className="flex size-4 items-center justify-center rounded-full bg-[var(--hui-color-background-accent-emphasis)] text-[var(--hui-color-foreground-accent-emphasis)]"
                      >
                        <CheckIcon aria-hidden="true" className="size-2.5" strokeWidth={3} />
                      </motion.span>
                    ) : (
                      <span
                        className={cn(
                          "size-4 rounded-full border border-dashed",
                          current ? "border-[var(--hui-color-foreground-base-secondary)]" : "border-[var(--sheet-edge)]"
                        )}
                      />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    {!isDone && !current ? (
                      <button
                        type="button"
                        aria-expanded={false}
                        onClick={() => setOpenStep(step.id)}
                        className="-mx-1 cursor-pointer rounded-[6px] px-1 text-start text-[14px] leading-5 font-medium outline-none hover:underline hover:underline-offset-2 focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        {step.title}
                        <span className="sr-only">, to do</span>
                      </button>
                    ) : (
                      <p
                        className={cn(
                          "text-[14px] leading-5",
                          isDone ? "text-[var(--hui-color-foreground-base-secondary)]" : "font-medium"
                        )}
                      >
                        {step.title}
                        <span className="sr-only">{isDone ? ", done" : ", to do"}</span>
                      </p>
                    )}
                    {isDone ? (
                      <p className={cn("truncate", SECONDARY)}>{doneLine(step.id)}</p>
                    ) : current ? (
                      <div className="mt-0.5">{stepBody(step.id)}</div>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
        {allDone && (
          <Button variant="link" size="sm" className="mt-3 px-3" onClick={() => setHidden(true)}>
            Hide this list
          </Button>
        )}
      </aside>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby={titleId}
        className={cn(
          TOKENS,
          "relative mx-auto w-full max-w-[72rem] px-4 pt-6 pb-10 text-[var(--hui-color-foreground-base-primary)] sm:px-6 lg:px-10 lg:pt-14",
          className
        )}
        {...dropProps}
      >
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
            <h2 id={titleId} data-slot="page-title" className="text-[26px] leading-8 font-medium tracking-[-0.022em]">
              Documents
            </h2>
            <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              Everything moving through {workspace}, from first draft to signature.
            </p>
          </div>
          <Button disabled={adding} onClick={() => fileRef.current?.click()} className="max-sm:px-3">
            <PlusIcon aria-hidden="true" />
            New document
          </Button>
        </header>

        <input
          ref={fileRef}
          type="file"
          multiple
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          tabIndex={-1}
          aria-label="Choose documents to upload"
          onChange={(event) => {
            addFiles(event.target.files)
            event.target.value = ""
          }}
        />

        <div className={cn("mt-7 grid gap-x-12 gap-y-8 sm:mt-9", !hidden && "xl:grid-cols-[minmax(0,1fr)_17.5rem]")}>
          <div className="min-w-0">
            <Tabs value={view} onValueChange={(value) => setView(value as View)}>
              <TabsList
                aria-label="Views"
                className="w-auto gap-0.5 rounded-none bg-transparent p-0 shadow-none"
                indicatorClassName="rounded-[10px] bg-[var(--tab)] shadow-[var(--card)]"
              >
                {VIEWS.map((item) => (
                  <TabsTab key={item.id} value={item.id} className="h-8 flex-none gap-1.5 rounded-[10px] px-2.5 text-[13px] leading-5 max-sm:px-2">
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
            </Tabs>

            {sending && <p role="status" className={SECONDARY}>Sending for approval…</p>}
            {sendError && <p role="alert" className="mt-3 text-sm text-[var(--hui-color-foreground-danger-primary)] [overflow-wrap:anywhere]">{sendError}</p>}

            {/* The drop zone sits where new rows will appear. */}
            <div
              className={cn(
                "relative -mx-3 mt-4 flex flex-wrap items-center gap-x-4 gap-y-4 rounded-[14px] bg-[var(--wash)] px-3 py-4 pe-4 outline-1 -outline-offset-1 outline-[var(--ghost-edge)] outline-dashed motion-safe:transition-[background-color,outline-color] sm:mt-5",
                dragging && "bg-[var(--picked)] outline-[var(--hui-color-background-accent-emphasis)]"
              )}
            >
              <div aria-hidden="true" className="relative h-[38px] w-[52px] shrink-0 max-sm:hidden">
                <DocMark kind="" className="absolute top-1 left-0 -rotate-[10deg] opacity-60" />
                <DocMark kind="" className="absolute top-1 right-0 rotate-[10deg] opacity-60" />
                <motion.span
                  className="absolute top-0 left-3"
                  animate={dragging ? { y: -6 } : { y: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  <DocMark kind="PDF" />
                </motion.span>
              </div>
              <div className="min-w-0 flex-1 basis-60">
                <p className="text-sm leading-5 font-medium">{dragging ? (
                    "Let go to add it to Draft"
                  ) : (
                    <>
                      <span className="pointer-coarse:hidden">Drop a contract anywhere on this page</span>
                      <span className="hidden pointer-coarse:inline">Add a contract from your files</span>
                    </>
                  )}</p>
                <p id={dropHintId} className={SECONDARY}>
                  PDF or Word, up to 25 MB. It lands in Draft, ready to send.
                </p>
              </div>
              <div className="flex shrink-0 items-center max-sm:w-full">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={adding}
                  aria-describedby={dropHintId}
                  onClick={() => fileRef.current?.click()}
                  className="max-sm:flex-1"
                >
                  <UploadIcon aria-hidden="true" />
                  {adding ? "Uploading…" : "Choose files"}
                </Button>
              </div>
              {dropError && (
                <p
                  id={dropErrorId}
                  role="alert"
                  className="flex w-full items-start gap-1.5 text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]"
                >
                  <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{dropError}</span>
                  <button
                    type="button"
                    className="shrink-0 cursor-pointer rounded-[6px] text-[var(--hui-color-foreground-base-secondary)] underline-offset-2 outline-none hover:underline focus-visible:[outline:var(--hui-focus-ring)]"
                    onClick={() => setDropError(null)}
                  >
                    Dismiss
                  </button>
                </p>
              )}
            </div>

            <div className="mt-4 sm:mt-5">{renderGroups()}</div>
            {renderTemplates()}
          </div>

          <div className="max-xl:-order-1 xl:pt-12">{renderRail()}</div>
        </div>

        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      </section>
    </MotionConfig>
  )
}

export type { Approval, ApprovalState, FirstRunDocument, FirstRunPerson, FirstRunTemplate, OnboardingFirstRunProps, Stage }
