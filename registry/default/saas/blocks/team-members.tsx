"use client"

import * as React from "react"
import {
  ArrowRight as ArrowRightIcon,
  Bell as BellIcon,
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  Copy as CopyIcon,
  Ellipsis as EllipsisIcon,
  ListFilter,
  MailPlus,
  Plus,
  Search as SearchIcon,
  Trash2 as TrashIcon,
  Undo2 as UndoIcon,
  X as XIcon,
} from "honestui/icons"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import { RoleIcon } from "@/registry/default/blocks/components/role-icon"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/default/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/default/ui/input-group"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/registry/default/ui/select"

/* --------------------------------------------------------------- Types */

type MemberRole = "Owner" | "Admin" | "Approver" | "Member" | "Guest"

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

/** A document that is waiting on this person's approval right now. */
interface WaitingDocument {
  name: string
  /** A short type code drawn on the page mark, such as MSA or NDA. */
  kind: string
  /** ISO date it became their turn. */
  since: string
}

interface TeamMember {
  id: string
  name: string
  email: string
  role: MemberRole
  /** The tint of their initials, the same one they wear everywhere in Recto. */
  color?: AvatarColor
  /** When they were last in the workspace, said plainly. */
  lastActive: string
  /** Documents waiting on their approval. */
  waiting?: WaitingDocument[]
}

interface TeamInvite {
  id: string
  email: string
  role: MemberRole
  /** ISO date the invitation was sent (or last sent again). */
  sent: string
}

interface TeamMembersProps {
  members?: TeamMember[]
  invites?: TeamInvite[]
  /** Seats on the plan. Members and open invitations both hold one. */
  seats?: number
  /** Plan name and price per seat a month, for the seat line. */
  plan?: { name: string; seatPrice: number }
  /** The signed-in member's id. */
  currentUserId?: string
  /** The date the block treats as today, for waiting times and expiry. */
  today?: string
  /** How many days an invitation stays open. */
  inviteDays?: number
  /** Called with the addresses and role when invitations go out. */
  onInvite?: (emails: string[], role: MemberRole) => void
  /** Called when seats are added, with how many. */
  onAddSeats?: (count: number) => void
  /** Called after a role change, with who it was and the new role. */
  onRoleChange?: (member: TeamMember, role: MemberRole) => void
  navigation?: PageNavigation
  className?: string
}

/* ---------------------------------------------------------------- Data */

const ROLES: { value: MemberRole; label: string; hint: string }[] = [
  { value: "Owner", label: "Owner", hint: "Everything, including billing" },
  { value: "Admin", label: "Admin", hint: "People, roles and approval rules" },
  { value: "Approver", label: "Approver", hint: "Signs off documents when asked" },
  { value: "Member", label: "Member", hint: "Drafts, edits and comments" },
  { value: "Guest", label: "Guest", hint: "Only what is shared with them" },
]

const APPROVING_ROLES: MemberRole[] = ["Owner", "Admin", "Approver"]
const canApprove = (role: MemberRole) => APPROVING_ROLES.includes(role)

const MEMBERS: TeamMember[] = [
  {
    id: "ines",
    name: "Ines Duarte",
    email: "ines@harrow.co",
    role: "Owner",
    color: "iris",
    lastActive: "Active now",
    waiting: [
      { name: "Alder & Co lease", kind: "LSE", since: "2026-11-30" },
      { name: "Q4 pricing policy", kind: "POL", since: "2026-12-02" },
      { name: "Tidewater renewal 2027", kind: "RNW", since: "2026-12-04" },
    ],
  },
  {
    id: "tomas",
    name: "Tomás Aller",
    email: "tomas@harrow.co",
    role: "Approver",
    color: "gold",
    lastActive: "2 hours ago",
    waiting: [
      { name: "Harrow MSA v4", kind: "MSA", since: "2026-12-03" },
      { name: "Kiln order form 2027", kind: "ORD", since: "2026-12-07" },
    ],
  },
  {
    id: "lena",
    name: "Lena Fischer",
    email: "lena@harrow.co",
    role: "Admin",
    color: "grass",
    lastActive: "This morning",
    waiting: [{ name: "Sundial security review", kind: "SEC", since: "2026-12-05" }],
  },
  {
    id: "sam",
    name: "Sam Okafor",
    email: "sam@harrow.co",
    role: "Approver",
    color: "sky",
    lastActive: "Yesterday",
  },
  {
    id: "priya",
    name: "Priya Nair",
    email: "priya@harrow.co",
    role: "Member",
    color: "pink",
    lastActive: "Thursday",
  },
  {
    id: "jonas",
    name: "Jonas Weck",
    email: "jonas@harrow.co",
    role: "Member",
    color: "cyan",
    lastActive: "Yesterday",
  },
  {
    id: "mara",
    name: "Mara Osei",
    email: "mara@harrow.co",
    role: "Member",
    color: "purple",
    lastActive: "Last week",
  },
]

const INVITES: TeamInvite[] = [
  { id: "anika", email: "anika@harrow.co", role: "Member", sent: "2026-12-02" },
  { id: "kemp", email: "r.kemp@kilnlegal.com", role: "Guest", sent: "2026-11-24" },
]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the other Recto blocks use. */
const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--rule:rgb(0_0_0/0.08)] [--rule-strong:rgb(0_0_0/0.22)] [--wash:#f5f5f6] [--field:#ffffff] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--seat-open:rgb(0_0_0/0.14)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--hui-color-background-base-primary))] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--wash))] [--caution-wash:color-mix(in_oklch,var(--caution)_6%,var(--wash))] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--wash:#1e1e20] dark:[--field:#151516] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--seat-open:rgb(255_255_255/0.16)] dark:[--bar:#2b2b2e] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--hui-color-background-base-primary))] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_18%,var(--wash))] dark:[--caution-wash:color-mix(in_oklch,var(--caution)_10%,var(--wash))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/

function days(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY)
}

function addDays(iso: string, count: number) {
  return new Date(Date.parse(`${iso}T12:00:00Z`) + count * DAY).toISOString().slice(0, 10)
}

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
}

function since(iso: string, today: string) {
  const ago = days(iso, today)
  if (ago <= 0) return "since this morning"
  if (ago === 1) return "since yesterday"
  if (ago < 7) return `since ${WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]}`
  return `since ${shortDate(iso)}`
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

/** Two letters for someone we only know by email: "r.kemp@…" reads RK. */
function emailInitials(email: string) {
  const local = email.split("@")[0]
  const parts = local.split(/[._-]+/).filter(Boolean)
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : local.slice(0, 2)).toUpperCase()
}

function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`
}

function article(role: MemberRole) {
  return role === "Owner" || role === "Admin" ? "an" : "a"
}

function oldest(waiting: WaitingDocument[], today: string) {
  return waiting.reduce((max, doc) => Math.max(max, days(doc.since, today)), 0)
}

/** Waiting this long reads as late. */
const LATE_AFTER = 5

/* -------------------------------------------------------------- Pieces */

function RoleSelect({
  value,
  onChange,
  label,
  quiet,
  className,
}: {
  value: MemberRole
  onChange: (role: MemberRole) => void
  label: string
  quiet?: boolean
  className?: string
}) {
  return (
    <Select
      items={ROLES.filter((role) => role.value !== "Owner").map((role) => ({
        value: role.value,
        label: role.label,
      }))}
      value={value}
      onValueChange={(next) => next && onChange(next as MemberRole)}
    >
      <SelectTrigger
        aria-label={label}
        size={quiet ? "small" : "medium"}
        variant={quiet ? "text" : "outline"}
        className={className}
      >
        <SelectValue>
          <span className="inline-flex items-center gap-1.5">
            <RoleIcon role={value} className="size-3.5 max-sm:hidden" />
            {value}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectPopup align="end" className="min-w-60">
        {ROLES.filter((role) => role.value !== "Owner").map((role) => (
          <SelectItem key={role.value} value={role.value}>
            <span className="flex flex-col py-0.5">
              <span>{role.label}</span>
              <span className="text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                {role.hint}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  )
}

type SeatKind = "member" | "invite" | "new" | "free" | "over"

interface Seat {
  key: string
  kind: SeatKind
  name?: string
  label: string
  color?: AvatarColor
}

const SEAT = "size-10 max-sm:size-[24px] shrink-0 rounded-full"

/** One seat on the plan: a person, an invitation holding it, a new address, or nothing yet. */
function SeatMark({ seat }: { seat: Seat }) {
  if (seat.kind === "member") {
    return (
      <Avatar
        color={seat.color ?? "neutral"}
        size="6"
        className={cn(SEAT, "max-sm:[--fallback-font-size:10px]")}
      >
        <AvatarFallback>{seat.label}</AvatarFallback>
        <BlockPortrait name={seat.name} />
      </Avatar>
    )
  }
  return (
    <span
      className={cn(
        SEAT,
        "flex items-center justify-center text-[13px] leading-none font-medium tracking-[0.02em] max-sm:text-[10px]",
        seat.kind === "invite" &&
          "border border-dashed border-[var(--rule-strong)] text-[var(--hui-color-foreground-base-secondary)]",
        seat.kind === "free" && "border border-[var(--seat-open)]",
        seat.kind === "new" &&
          "border-[1.5px] border-dashed border-[var(--hui-color-background-accent-emphasis)] bg-[var(--picked)] text-[var(--hui-color-foreground-accent-primary)] motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:fade-in-0 motion-safe:duration-200",
        seat.kind === "over" &&
          "border-[1.5px] border-dashed border-[var(--caution)] bg-[var(--caution-wash)] text-[var(--caution)] motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:fade-in-0 motion-safe:duration-200"
      )}
    >
      {seat.kind === "free" ? null : seat.label}
    </span>
  )
}

function Key({ kind, children }: { kind: SeatKind; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "size-2.5 rounded-full",
          kind === "member" && "bg-[var(--hui-color-foreground-base-primary)]",
          kind === "invite" && "border border-dashed border-[var(--hui-color-foreground-base-secondary)]",
          kind === "free" && "border border-[var(--rule-strong)]",
          kind === "new" && "border-[1.5px] border-dashed border-[var(--hui-color-background-accent-emphasis)]",
          kind === "over" && "border-[1.5px] border-dashed border-[var(--caution)]"
        )}
      />
      {children}
    </span>
  )
}

/* Buttons on the dark notice bar. */
const BAR_BUTTON =
  "text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] not-disabled:active:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"

interface Snapshot {
  members: TeamMember[]
  invites: TeamInvite[]
  seats: number
}

interface Notice {
  text: string
  address?: string
  previous?: Snapshot
}

/** A role change or removal that first needs someone else to take the person's approvals. */
interface Handoff {
  memberId: string
  /** The new role, or null when the person is being removed. */
  role: MemberRole | null
  to: string
}

/* ---------------------------------------------------------------- Block */

export function TeamMembers({
  members: initialMembers = MEMBERS,
  invites: initialInvites = INVITES,
  seats: initialSeats = 10,
  plan = { name: "Team", seatPrice: 15 },
  currentUserId = "ines",
  today = "2026-12-07",
  inviteDays = 14,
  onInvite,
  onAddSeats,
  onRoleChange,
  navigation,
  className,
}: TeamMembersProps) {
  const titleId = React.useId()
  const fieldId = React.useId()
  const helpId = React.useId()
  const problemId = React.useId()
  const listId = React.useId()
  const [members, setMembers] = React.useState(initialMembers)
  const [invites, setInvites] = React.useState(initialInvites)
  const [seats, setSeats] = React.useState(initialSeats)
  const [chips, setChips] = React.useState<string[]>([])
  const [text, setText] = React.useState("")
  const [role, setRole] = React.useState<MemberRole>("Member")
  const [filterRole, setFilterRole] = React.useState("all")
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState<Set<string>>(() => new Set())
  const [reminded, setReminded] = React.useState<Set<string>>(() => new Set())
  const [handoff, setHandoff] = React.useState<Handoff | null>(null)
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  /* Invitations being written */

  const known = new Map<string, string>([
    ...members.map((member) => [member.email.toLowerCase(), "is already a member"] as const),
    ...invites.map((invite) => [invite.email.toLowerCase(), "already has an invitation"] as const),
  ])
  const problemOf = (chip: string) =>
    !EMAIL.test(chip) ? "isn't an email address" : known.get(chip.toLowerCase())
  const bad = chips.filter((chip) => problemOf(chip))
  const ready = chips.filter((chip) => !problemOf(chip))
  const held = members.length + invites.length
  const free = Math.max(0, seats - held)
  const overBy = Math.max(0, ready.length - free)

  const seatList: Seat[] = [
    ...members.map((member) => ({
      key: member.id,
      kind: "member" as const,
      name: member.name,
      label: initials(member.name),
      color: member.color,
    })),
    ...invites.map((invite) => ({
      key: invite.id,
      kind: "invite" as const,
      label: emailInitials(invite.email),
    })),
    ...ready
      .slice(0, free)
      .map((email) => ({ key: `new-${email}`, kind: "new" as const, label: emailInitials(email) })),
    ...Array.from({ length: Math.max(0, free - ready.length) }, (_, index) => ({
      key: `free-${index}`,
      kind: "free" as const,
      label: "",
    })),
  ]
  const overSeats: Seat[] = ready
    .slice(free)
    .map((email) => ({ key: `over-${email}`, kind: "over" as const, label: emailInitials(email) }))

  function add(raw: string) {
    const parts = raw
      .split(/[\s,;]+/)
      .map((part) => part.trim().replace(/^<|>$/g, "").toLowerCase())
      .filter(Boolean)
    if (!parts.length) return
    setChips((current) => [...new Set([...current, ...parts])])
  }

  function snapshot(): Snapshot {
    return { members, invites, seats }
  }

  function send(event: React.FormEvent) {
    event.preventDefault()
    const typed = text.trim()
    if (typed) {
      add(typed)
      setText("")
      return
    }
    if (!ready.length || bad.length) {
      inputRef.current?.focus()
      return
    }
    const previous = snapshot()
    if (overBy > 0) {
      setSeats((current) => current + overBy)
      onAddSeats?.(overBy)
    }
    setInvites((current) => [
      ...current,
      ...ready.map((email, index) => ({ id: `new-${Date.now()}-${index}`, email, role, sent: today })),
    ])
    setChips([])
    onInvite?.(ready, role)
    setNotice({
      text: `Invited ${ready.length === 1 ? ready[0] : plural(ready.length, "person", "people")} as ${role}${overBy ? `, and added ${plural(overBy, "seat")}` : ""}.`,
      previous,
    })
  }

  /* Members */

  const owners = members.filter((member) => member.role === "Owner")
  const approvers = members.filter((member) => canApprove(member.role))

  function applyRole(member: TeamMember, next: MemberRole, handTo?: string) {
    const previous = snapshot()
    const moving = member.waiting ?? []
    setMembers((current) =>
      current.map((item) => {
        if (item.id === member.id) return { ...item, role: next, waiting: handTo ? [] : item.waiting }
        if (handTo && item.id === handTo) return { ...item, waiting: [...(item.waiting ?? []), ...moving] }
        return item
      })
    )
    onRoleChange?.(member, next)
    const taker = members.find((item) => item.id === handTo)
    setNotice({
      text: `${first(member.name)} is now ${article(next)} ${next}.${taker ? ` ${first(taker.name)} takes ${plural(moving.length, "document")}.` : ""}`,
      previous,
    })
  }

  function remove(member: TeamMember, handTo?: string) {
    const previous = snapshot()
    const moving = member.waiting ?? []
    setMembers((current) =>
      current
        .filter((item) => item.id !== member.id)
        .map((item) =>
          handTo && item.id === handTo ? { ...item, waiting: [...(item.waiting ?? []), ...moving] } : item
        )
    )
    const taker = members.find((item) => item.id === handTo)
    setNotice({
      text: `Removed ${member.name}. ${taker ? `${first(taker.name)} takes ${plural(moving.length, "document")}; ` : ""}a seat is free.`,
      previous,
    })
  }

  /** Someone with approvals waiting can't stop approving until someone else takes them. */
  function needsHandoff(member: TeamMember, next: MemberRole | null) {
    return (member.waiting?.length ?? 0) > 0 && (next === null || !canApprove(next))
  }

  function startHandoff(member: TeamMember, next: MemberRole | null) {
    const taker =
      approvers.find((item) => item.id !== member.id && item.id !== currentUserId) ??
      approvers.find((item) => item.id !== member.id)
    setHandoff({ memberId: member.id, role: next, to: taker?.id ?? "" })
  }

  function changeRole(member: TeamMember, next: MemberRole) {
    if (next === member.role) return
    if (needsHandoff(member, next)) {
      startHandoff(member, next)
      return
    }
    setHandoff(null)
    applyRole(member, next)
  }

  function askRemove(member: TeamMember) {
    if (needsHandoff(member, null)) {
      startHandoff(member, null)
      return
    }
    remove(member)
  }

  function confirmHandoff() {
    if (!handoff) return
    const member = members.find((item) => item.id === handoff.memberId)
    if (!member) return
    if (handoff.role) applyRole(member, handoff.role, handoff.to)
    else remove(member, handoff.to)
    setHandoff(null)
  }

  function toggleOpen(id: string) {
    setOpen((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  /* Invitations already out */

  function resend(invite: TeamInvite) {
    setInvites((current) => current.map((item) => (item.id === invite.id ? { ...item, sent: today } : item)))
    setNotice({
      text: `Sent ${invite.email} a fresh invitation. It's open until ${shortDate(addDays(today, inviteDays))}.`,
    })
  }

  function cancel(invite: TeamInvite) {
    const previous = snapshot()
    setInvites((current) => current.filter((item) => item.id !== invite.id))
    setNotice({ text: `Cancelled the invitation to ${invite.email}. Its seat is free.`, previous })
  }

  function addSeat() {
    const previous = snapshot()
    setSeats((current) => current + 1)
    onAddSeats?.(1)
    setNotice({
      text: `Added a seat: ${seats + 1} on the ${plan.name} plan, $${plan.seatPrice} more a month.`,
      previous,
    })
  }

  /* Notices and undo */

  const copyEmail = async (member: TeamMember) => {
    try {
      await navigator.clipboard.writeText(member.email)
      setNotice({ text: `Copied ${member.name}’s email.` })
    } catch {
      setNotice({ text: "Select and copy this address", address: member.email })
    }
  }

  const undo = React.useCallback(() => {
    if (!notice?.previous) return
    setMembers(notice.previous.members)
    setInvites(notice.previous.invites)
    setSeats(notice.previous.seats)
    setNotice({ text: "Undone." })
  }, [notice])

  React.useEffect(() => {
    if (!notice || notice.address) return
    const timer = window.setTimeout(() => setNotice(null), 7000)
    return () => window.clearTimeout(timer)
  }, [notice])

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

  /* Rendering */

  const q = query.trim().toLowerCase()
  const match = (fields: string[]) => fields.some((field) => field.toLowerCase().includes(q))
  const shown = members.filter(
    (member) =>
      (filterRole === "all" || member.role === filterRole) && match([member.name, member.email, member.role])
  )
  const shownInvites = invites.filter(
    (invite) => (filterRole === "all" || invite.role === filterRole) && match([invite.email, invite.role])
  )

  const sendLabel =
    overBy > 0
      ? `Add ${plural(overBy, "seat")} and send`
      : ready.length > 1
        ? `Send ${ready.length} invitations`
        : "Send invitation"

  const describedBy = [helpId, bad.length ? problemId : null].filter(Boolean).join(" ")

  const seatSummary = `${held} of ${seats} seats in use: ${plural(members.length, "member")}, ${plural(invites.length, "open invitation")}, ${plural(free, "free seat")}.`

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      <header className="flex flex-col gap-1">
        <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
          Members
        </h2>
        <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
          {plural(members.length, "member")} · {plural(invites.length, "pending invitation")} ·{" "}
          {members.reduce((sum, item) => sum + (item.waiting?.length ?? 0), 0)} approvals waiting
        </p>
      </header>

      {/* Seats, and the invitations that will take them */}
      <form noValidate onSubmit={send} aria-label="Invite people" className={cn(PANEL, "mt-6 overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-t-[17px] border-b border-[var(--line)] bg-linear-to-br from-[var(--neutral)] to-[var(--surface)] p-4 sm:px-6 sm:py-5">
          <div className="flex shrink-0 flex-col max-sm:w-full max-sm:flex-row max-sm:items-center max-sm:justify-between sm:w-36">
            <p className={SECONDARY}>{plan.name} plan seats</p>
            <p className="mt-0.5 text-3xl leading-8 font-semibold tracking-tight tabular-nums max-sm:text-xl">
              {held}
              <span className="text-[var(--hui-color-foreground-base-secondary)]"> of {seats}</span>
            </p>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 max-sm:gap-[5px]">
              <span className="sr-only">{seatSummary}</span>
              {seatList.map((seat) => (
                <span key={seat.key} aria-hidden="true" className="contents">
                  <SeatMark seat={seat} />
                </span>
              ))}
              {overSeats.length > 0 && (
                <>
                  <span
                    aria-hidden="true"
                    className="mx-1 h-10 w-px bg-[var(--rule-strong)] max-sm:mx-0.5 max-sm:h-[26px]"
                  />
                  {overSeats.map((seat) => (
                    <span key={seat.key} aria-hidden="true" className="contents">
                      <SeatMark seat={seat} />
                    </span>
                  ))}
                </>
              )}
            </div>
            <div
              className={cn("mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1", SECONDARY)}
            >
              <p aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
                <Key kind="member">{plural(members.length, "member")}</Key>
                <Key kind="invite">{invites.length} invited</Key>
                {ready.length > 0 && <Key kind="new">{Math.min(ready.length, free)} about to be invited</Key>}
                {overBy > 0 && <Key kind="over">{overBy} past the plan</Key>}
                <Key kind="free">{Math.max(0, free - ready.length)} free</Key>
              </p>
              <p className="flex flex-wrap items-center gap-x-3 tabular-nums">
                ${plan.seatPrice} / seat per month
                <Button type="button" variant="outline" size="sm" onClick={addSeat}>
                  <Plus aria-hidden="true" />
                  Add a seat
                </Button>
              </p>
            </div>
          </div>
        </div>

        <h3
          data-slot="section-title"
          className="px-4 pt-4 text-[15px] font-medium tracking-[-0.01em] sm:px-6 sm:pt-5"
        >
          Invite teammates
        </h3>
        <div className="mt-3 flex flex-col gap-2 px-4 sm:px-6 md:flex-row md:items-start">
          <div className="min-w-0 flex-1">
            <label htmlFor={fieldId} className="sr-only">
              Email addresses
            </label>
            <div
              onClick={() => inputRef.current?.focus()}
              className={cn(
                "flex min-h-9 w-full cursor-text flex-wrap items-center gap-1 rounded-[10px] border bg-[var(--field)] p-[3px] shadow-[var(--hui-shadow-feather)] focus-within:border-[var(--hui-color-border-accent-emphasis)] focus-within:shadow-[var(--hui-focus-ring-field)] motion-safe:[transition:var(--hui-transition-interactive)]",
                bad.length
                  ? "border-[var(--hui-color-border-danger-emphasis)]"
                  : "border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))]"
              )}
            >
              {chips.map((chip) => {
                const problem = problemOf(chip)
                const over = !problem && ready.indexOf(chip) >= free
                return (
                  <span
                    key={chip}
                    className={cn(
                      "inline-flex h-7 max-w-full items-center gap-1.5 rounded-[8px] ps-1 pe-0.5 text-[13px]",
                      problem
                        ? "bg-[var(--hui-color-background-danger-primary)] text-[var(--hui-color-foreground-danger-primary)]"
                        : "bg-[var(--wash)]"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium tracking-[0.02em]",
                        problem
                          ? "border border-dashed border-current"
                          : over
                            ? "border border-dashed border-[var(--caution)] text-[var(--caution)]"
                            : "border border-dashed border-[var(--hui-color-background-accent-emphasis)] text-[var(--hui-color-foreground-accent-primary)]"
                      )}
                    >
                      {problem ? "!" : emailInitials(chip)}
                    </span>
                    <span className="truncate">{chip}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${chip}`}
                      onClick={(event) => {
                        event.stopPropagation()
                        setChips((current) => current.filter((item) => item !== chip))
                        inputRef.current?.focus()
                      }}
                      className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] outline-none hover:bg-[var(--hui-color-background-neutral-secondary)] focus-visible:[outline:var(--hui-focus-ring)]"
                    >
                      <XIcon aria-hidden="true" className="size-3" />
                    </button>
                  </span>
                )
              })}
              <input
                ref={inputRef}
                id={fieldId}
                type="text"
                inputMode="email"
                autoComplete="off"
                aria-describedby={describedBy}
                aria-invalid={bad.length > 0 || undefined}
                placeholder={chips.length ? "" : "name@harrow.co, or paste a list"}
                value={text}
                onChange={(event) => {
                  const value = event.target.value
                  if (/[,;\s]$/.test(value)) {
                    add(value)
                    setText("")
                  } else {
                    setText(value)
                  }
                }}
                onPaste={(event) => {
                  const pasted = event.clipboardData.getData("text")
                  if (/[,;\s]/.test(pasted.trim())) {
                    event.preventDefault()
                    add(text + pasted)
                    setText("")
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" && !text && chips.length) {
                    setChips((current) => current.slice(0, -1))
                  } else if (event.key === "Tab" && text.trim()) {
                    add(text)
                    setText("")
                  }
                }}
                onBlur={() => {
                  if (text.trim()) {
                    add(text)
                    setText("")
                  }
                }}
                className="h-7 min-w-32 flex-1 border-0 bg-transparent px-2 text-sm text-[var(--hui-color-foreground-base-primary)] outline-none placeholder:text-[var(--hui-color-foreground-base-secondary)]"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 max-[440px]:flex-col">
            <RoleSelect
              label="Role for the people you invite"
              value={role}
              onChange={setRole}
              className="min-h-9 w-[8.5rem] min-w-32 rounded-[10px] bg-[var(--field)] max-md:flex-1 max-[440px]:w-full"
            />
            <Button
              type="submit"
              variant="accent"
              className="h-auto min-h-9 rounded-[10px] py-1.5 whitespace-normal max-md:grow"
            >
              <MailPlus aria-hidden="true" />
              {sendLabel}
            </Button>
          </div>
        </div>

        <div className="mt-2 min-h-5 px-4 pb-4 text-[13px] leading-5 sm:px-6 sm:pb-5">
          {bad.length > 0 ? (
            <p id={problemId} className="text-[var(--hui-color-foreground-danger-primary)]">
              {bad.map((chip) => `${chip} ${problemOf(chip)}`).join(". ")}. Remove{" "}
              {bad.length === 1 ? "it" : "them"} to send.
            </p>
          ) : null}
          <p
            id={helpId}
            className={cn("text-[var(--hui-color-foreground-base-secondary)]", bad.length > 0 && "sr-only")}
          >
            {overBy > 0 ? (
              <>
                <span className="text-[var(--caution)]">
                  {plural(ready.length, "invitation")}, {free === 0 ? "no seats" : plural(free, "seat")} free.
                </span>{" "}
                Sending adds {plural(overBy, "seat")} to the {plan.name} plan, ${overBy * plan.seatPrice} more a
                month.
              </>
            ) : ready.length > 0 ? (
              `${plural(ready.length, "invitation")} as ${role}, open until ${shortDate(addDays(today, inviteDays))}. Each holds a seat until it's accepted.`
            ) : (
              `Invitations stay open for ${inviteDays} days.`
            )}
          </p>
        </div>
      </form>

      {/* The people */}
      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h3
            id={listId}
            data-slot="section-title"
            className="text-[15px] leading-6 font-medium tracking-[-0.01em]"
          >
            People{" "}
            <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
              {shown.length}
            </span>
          </h3>
        </div>
        <div className="flex min-w-0 items-center gap-2 max-sm:w-full">
          <InputGroup className="h-9 min-w-0 flex-1 sm:w-64">
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" className="size-3.5" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search people"
              placeholder="Search people"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="text-[13px]"
            />
          </InputGroup>
          <Select
            value={filterRole}
            items={[{ value: "all", label: "All roles" }, ...ROLES]}
            onValueChange={(next) => setFilterRole(next ?? "all")}
          >
            <SelectTrigger className="h-9 w-auto gap-2" aria-label="Filter by role">
              <ListFilter className="size-4 max-sm:hidden" aria-hidden="true" />
              <SelectValue />
            </SelectTrigger>
            <SelectPopup align="end" className="min-w-40">
              <SelectItem value="all">All roles</SelectItem>
              {ROLES.map(({ value }) => (
                <SelectItem key={value} value={value}>
                  <RoleIcon role={value} /> {value}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
      </div>

      <div className={cn(PANEL, "overflow-hidden", !shown.length && shownInvites.length && "hidden")}>
        <div
          aria-hidden="true"
          className={cn(
            "grid grid-cols-[minmax(0,1fr)_13rem_8rem_9rem_2rem] items-center gap-x-4 bg-[var(--neutral)] px-4 py-2.5 max-lg:grid-cols-[minmax(0,1fr)_13rem_9rem_2rem] max-md:hidden",
            SECONDARY
          )}
        >
          <span>Person</span>
          <span>Approving now</span>
          <span className="max-lg:hidden">Last active</span>
          <span>Role</span>
          <span />
        </div>

        <ul aria-labelledby={listId} className="flex flex-col divide-y divide-[var(--line)]">
          {shown.map((member) => {
            const me = member.id === currentUserId
            const lastOwner = member.role === "Owner" && owners.length === 1
            const waiting = member.waiting ?? []
            const age = oldest(waiting, today)
            const expanded = open.has(member.id) && waiting.length > 0
            const pending = handoff?.memberId === member.id ? handoff : null
            const detailId = `${listId}-${member.id}`
            return (
              <li key={member.id} className="flex flex-col">
                <div
                  className={cn(
                    "grid grid-cols-[minmax(0,1fr)_13rem_8rem_9rem_2rem] items-center gap-x-4 px-3 py-3 sm:px-4 max-lg:grid-cols-[minmax(0,1fr)_13rem_9rem_2rem] max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-y-1 max-sm:gap-x-1",
                    pending
                      ? "bg-[var(--caution-wash)] rounded-b-none"
                      : expanded
                        ? "bg-[var(--hover)] rounded-b-none"
                        : "hover:bg-[var(--hover)]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3 max-sm:col-span-2">
                    <Avatar aria-hidden="true" color={member.color ?? "neutral"} size="5">
                      <AvatarFallback>{initials(member.name)}</AvatarFallback>
                      <BlockPortrait name={member.name} />
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">
                        {member.name}
                        {me && (
                          <span className="font-normal text-[var(--hui-color-foreground-base-secondary)]">
                            {" "}
                            (you)
                          </span>
                        )}
                      </p>
                      <p className={cn("truncate", SECONDARY)}>{member.email}</p>
                    </div>
                  </div>

                  <div
                    className={cn(
                      "min-w-0 max-md:order-last max-md:col-span-2 max-md:ps-11",
                      !waiting.length && !canApprove(member.role) && "max-md:hidden"
                    )}
                  >
                    {waiting.length > 0 ? (
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={expanded ? detailId : undefined}
                        onClick={() => toggleOpen(member.id)}
                        className="group/wait -ms-1.5 inline-flex h-7 max-w-full cursor-pointer items-center gap-1 rounded-[8px] px-1.5 text-[13px] leading-5 outline-none hover:bg-[var(--hui-color-background-base-primary-hover)] focus-visible:[outline:var(--hui-focus-ring)]"
                      >
                        <span className="truncate">
                          Approving {waiting.length}
                          <span className="text-[var(--hui-color-foreground-base-secondary)]"> · </span>
                          <span
                            className={
                              age >= LATE_AFTER
                                ? "text-[var(--caution)]"
                                : "text-[var(--hui-color-foreground-base-secondary)]"
                            }
                          >
                            oldest {age === 0 ? "today" : plural(age, "day")}
                          </span>
                        </span>
                        <ChevronDownIcon
                          aria-hidden="true"
                          className={cn(
                            "size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)] motion-safe:transition-transform",
                            expanded && "rotate-180"
                          )}
                        />
                      </button>
                    ) : canApprove(member.role) ? (
                      <span className={SECONDARY}>Nothing waiting</span>
                    ) : (
                      <span className={SECONDARY}>
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">Doesn’t approve</span>
                      </span>
                    )}
                  </div>

                  <span className={cn("max-lg:hidden", SECONDARY)}>{member.lastActive}</span>

                  <div className="flex items-center max-md:justify-end max-sm:col-span-2 max-sm:justify-between max-sm:ps-11">
                    {lastOwner ? (
                      <span
                        className="inline-flex items-center gap-1.5 px-0 text-[13px] leading-5"
                        title="The only owner. Make someone else owner first."
                      >
                        <RoleIcon role="owner" className="size-3.5 max-sm:hidden" />
                        Owner
                      </span>
                    ) : (
                      <RoleSelect
                        quiet
                        label={`Role of ${member.name}`}
                        value={pending?.role ?? member.role}
                        onChange={(next) => changeRole(member, next)}
                        className="-ms-2 w-auto bg-transparent px-2 [&>[data-slot=select-trigger-icon]]:ms-1 [&>[data-slot=select-trigger-icon]]:size-3.5"
                      />
                    )}
                    <span className="md:hidden">
                      <RowMenu
                        onCopy={() => void copyEmail(member)}
                        member={member}
                        lastOwner={lastOwner}
                        onRemove={() => askRemove(member)}
                      />
                    </span>
                  </div>

                  <div className="flex justify-end max-md:hidden">
                    <RowMenu
                      onCopy={() => void copyEmail(member)}
                      member={member}
                      lastOwner={lastOwner}
                      onRemove={() => askRemove(member)}
                    />
                  </div>
                </div>

                {expanded && !pending && (
                  <ul
                    id={detailId}
                    aria-label={`Waiting on ${member.name}`}
                    className="flex flex-col gap-0.5 rounded-b-[12px] bg-[var(--hover)] px-3 pt-0.5 pb-3 ps-14 max-md:ps-14"
                  >
                    {[...waiting]
                      .sort((a, b) => a.since.localeCompare(b.since))
                      .map((doc) => {
                        const late = days(doc.since, today) >= LATE_AFTER
                        const key = `${member.id}:${doc.name}`
                        return (
                          <li key={doc.name} className="flex min-h-10 items-center gap-3">
                            <DocMark kind={doc.kind} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] leading-5 font-medium">
                                {doc.name}
                              </span>
                              <span className={cn("block truncate", SECONDARY)}>
                                {late && (
                                  <span className="text-[var(--caution)]">
                                    {plural(days(doc.since, today), "day")} ·{" "}
                                  </span>
                                )}
                                {me ? "Your" : "Their"} turn {since(doc.since, today)}
                              </span>
                            </span>
                            {!me &&
                              (reminded.has(key) ? (
                                <span className={cn("inline-flex items-center gap-1 pe-2", SECONDARY)}>
                                  <CheckIcon aria-hidden="true" className="size-3.5" />
                                  Reminded
                                </span>
                              ) : (
                                <Button
                                  variant="link"
                                  size="sm"
                                  aria-label={`Remind ${first(member.name)} about ${doc.name}`}
                                  onClick={() => {
                                    setReminded((current) => new Set(current).add(key))
                                    setNotice({ text: `Reminded ${first(member.name)} about ${doc.name}.` })
                                  }}
                                >
                                  <BellIcon aria-hidden="true" />
                                  Remind
                                </Button>
                              ))}
                          </li>
                        )
                      })}
                  </ul>
                )}

                {pending && (
                  <div
                    role="group"
                    aria-label={`Hand over ${first(member.name)}'s approvals`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-b-[12px] bg-[var(--caution-wash)] px-3 pt-1 pb-3 ps-14 max-md:ps-3"
                  >
                    <p className="min-w-0 basis-full text-[13px] leading-5">
                      <span className="font-medium">
                        {first(member.name)} is approving {plural(waiting.length, "document")}.
                      </span>{" "}
                      <span className="text-[var(--hui-color-foreground-base-secondary)]">
                        {pending.role
                          ? `${pending.role}s can't approve, so someone takes them over first.`
                          : "Someone takes them over before they go."}
                      </span>
                    </p>
                    <Select
                      items={approvers
                        .filter((item) => item.id !== member.id)
                        .map((item) => ({ value: item.id, label: item.name }))}
                      value={pending.to}
                      onValueChange={(next) => next && setHandoff({ ...pending, to: String(next) })}
                    >
                      <SelectTrigger
                        aria-label="Hand them to"
                        size="small"
                        className="w-48 rounded-[8px] bg-[var(--field)]"
                      >
                        <span className="text-[var(--hui-color-foreground-base-secondary)]">To</span>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectPopup>
                        {approvers
                          .filter((item) => item.id !== member.id)
                          .map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              <span className="flex items-center gap-2">
                                <Avatar aria-hidden="true" color={item.color ?? "neutral"} size="2">
                                  <AvatarFallback>{initials(item.name)}</AvatarFallback>
                                  <BlockPortrait name={item.name} />
                                </Avatar>
                                {item.name}
                                <span className="text-[var(--hui-color-foreground-base-secondary)]">
                                  {item.waiting?.length ? `${item.waiting.length} waiting` : "free"}
                                </span>
                              </span>
                            </SelectItem>
                          ))}
                      </SelectPopup>
                    </Select>
                    <Button size="sm" onClick={confirmHandoff} disabled={!pending.to}>
                      {pending.role
                        ? `Hand over and make ${article(pending.role)} ${pending.role}`
                        : `Hand over and remove`}
                      <ArrowRightIcon aria-hidden="true" />
                    </Button>
                    <Button size="sm" variant="link" onClick={() => setHandoff(null)}>
                      Keep as {member.role}
                    </Button>
                  </div>
                )}
              </li>
            )
          })}

          {shown.length === 0 && shownInvites.length === 0 && (
            <li className={cn("py-12 text-center", SECONDARY)}>
              {q ? `No one matches “${query.trim()}”.` : `No one has the ${filterRole} role.`}{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("")
                  setFilterRole("all")
                }}
                className="cursor-pointer rounded-[6px] font-medium text-[var(--hui-color-foreground-base-primary)] underline underline-offset-2 outline-none focus-visible:[outline:var(--hui-focus-ring)]"
              >
                Show everyone
              </button>
            </li>
          )}
        </ul>
      </div>

      {shownInvites.length > 0 && (
        <section aria-labelledby={`${listId}-invites`} className="mt-8">
          <h3
            id={`${listId}-invites`}
            data-slot="section-title"
            className="px-0 text-[15px] leading-6 font-medium tracking-[-0.01em]"
          >
            Invited{" "}
            <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
              {shownInvites.length}
            </span>
          </h3>
          <ul className={cn(PANEL, "mt-3 flex flex-col divide-y divide-[var(--line)] overflow-hidden")}>
            {shownInvites.map((invite) => {
              const left = days(today, addDays(invite.sent, inviteDays))
              const fresh = invite.sent === today
              return (
                <li
                  key={invite.id}
                  className="grid grid-cols-[minmax(0,1fr)_13rem_8rem_9rem_2rem] items-center gap-x-4 px-3 py-3 sm:px-4 hover:bg-[var(--hover)] max-lg:grid-cols-[minmax(0,1fr)_13rem_9rem_2rem] max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-y-1 max-sm:gap-x-1"
                >
                  <div className="flex min-w-0 items-center gap-3 max-sm:col-span-2">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--rule-strong)] text-[12px] font-medium tracking-[0.02em] text-[var(--hui-color-foreground-base-secondary)]"
                    >
                      {emailInitials(invite.email)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm leading-5 font-medium tracking-[-0.006em]">
                        {invite.email}
                      </p>
                      <p className={cn("truncate", SECONDARY)}>
                        {fresh ? "Sent today" : `Sent ${shortDate(invite.sent)}`} ·{" "}
                        <span className={cn(left <= 1 && "text-[var(--caution)]")}>
                          {left < 0
                            ? "expired"
                            : left === 0
                              ? "expires today"
                              : left === 1
                                ? "expires tomorrow"
                                : `expires in ${left} days`}
                        </span>
                      </p>
                    </div>
                  </div>
                  <span className={cn("max-md:hidden", SECONDARY)}>
                    {canApprove(invite.role) ? "Approves once joined" : ""}
                  </span>
                  <span aria-hidden="true" className="max-lg:hidden" />
                  <div className="flex items-center max-md:justify-end max-sm:col-span-2 max-sm:justify-between max-sm:ps-11">
                    <RoleSelect
                      quiet
                      label={`Role for ${invite.email}`}
                      value={invite.role}
                      onChange={(next) =>
                        setInvites((current) =>
                          current.map((item) => (item.id === invite.id ? { ...item, role: next } : item))
                        )
                      }
                      className="-ms-2 w-auto bg-transparent px-2 [&>[data-slot=select-trigger-icon]]:ms-1 [&>[data-slot=select-trigger-icon]]:size-3.5"
                    />
                  </div>
                  <div className="flex justify-end gap-0.5 max-md:col-span-2 max-md:justify-start max-md:ps-11">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="link"
                            size="icon-sm"
                            aria-label={`More for the invitation to ${invite.email}`}
                            className="text-[var(--hui-color-foreground-base-secondary)] max-md:hidden"
                          />
                        }
                      >
                        <EllipsisIcon aria-hidden="true" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="min-w-52">
                        <DropdownMenuItem disabled={fresh} onClick={() => resend(invite)}>
                          <BellIcon aria-hidden="true" />
                          {fresh ? "Sent today" : "Send again"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => cancel(invite)}>
                          <XIcon aria-hidden="true" />
                          Cancel invitation
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <span className="flex gap-1 md:hidden">
                      <Button
                        variant="link"
                        size="sm"
                        disabled={fresh}
                        onClick={() => resend(invite)}
                        className="-ms-2.5"
                      >
                        {fresh ? "Sent today" : "Send again"}
                      </Button>
                      <Button variant="link" size="sm" onClick={() => cancel(invite)}>
                        Cancel
                      </Button>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <p aria-live="polite" className="sr-only">
        {notice?.text ?? ""}
      </p>

      <div className="pointer-events-none sticky bottom-4 z-20 mt-6 flex justify-center sm:bottom-6">
        {notice && (
          <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200">
            <div className="min-w-0 py-1.5 pe-2 text-[13px] leading-5 [overflow-wrap:anywhere]">
              {notice.text}
              {notice.address && (
                <input
                  aria-label="Email address to copy"
                  className="mt-1 block w-full rounded border border-current bg-transparent px-2 py-1 text-sm text-inherit"
                  readOnly
                  value={notice.address}
                  onFocus={(event) => event.currentTarget.select()}
                  onClick={(event) => event.currentTarget.select()}
                />
              )}
            </div>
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
        )}
      </div>
    </section>
  )
}

function RowMenu({
  onCopy,
  member,
  lastOwner,
  onRemove,
}: {
  onCopy: () => void
  member: TeamMember
  lastOwner: boolean
  onRemove: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="link"
            size="icon-sm"
            aria-label={`More for ${member.name}`}
            className="text-[var(--hui-color-foreground-base-secondary)]"
          />
        }
      >
        <EllipsisIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuItem onClick={onCopy}>
          <CopyIcon aria-hidden="true" />
          Copy email
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={lastOwner} onClick={onRemove}>
          <TrashIcon aria-hidden="true" />
          {lastOwner ? "The only owner can't leave" : "Remove from Harrow Legal"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export type { TeamMembersProps, TeamMember, TeamInvite, MemberRole, WaitingDocument }
