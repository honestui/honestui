"use client"

import * as React from "react"
import {
  Building2 as BuildingIcon,
  Check as CheckIcon,
  FileText as FileTextIcon,
  Globe as GlobeIcon,
  House as HouseIcon,
  Link as LinkIcon,
  Lock as LockIcon,
  Settings as SettingsIcon,
  Share2 as ShareIcon,
  Users as UsersIcon,
} from "honestui/icons"

import { DocMark } from "@/registry/default/blocks/components/document-mark"
import { RectoMark } from "@/registry/default/blocks/components/recto-mark"
import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
} from "@/registry/default/ui/combobox"
import { Dialog, DialogDescription, DialogPopup, DialogTitle } from "@/registry/default/ui/dialog"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"
import { Switch } from "@/registry/default/ui/switch"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

/* --------------------------------------------------------------- Types */

type Role = "view" | "comment" | "approve" | "owner"
type Access = "invited" | "org" | "link"
type Expiry = "never" | "7" | "30"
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

interface SharePerson {
  email: string
  name?: string
  role: Role
  color?: AvatarColor
  /** True for you, the person sharing. */
  you?: boolean
  /** Invited but hasn't opened the document yet. */
  pending?: boolean
  /** Where they are in the approval, for approvers. */
  approval?: { state: "approved" | "waiting" | "queued"; since?: string }
}

interface Teammate {
  name: string
  email: string
  team: string
  color?: AvatarColor
}

interface Invitee {
  value: string
  label: string
  name?: string
  color?: AvatarColor
  valid: boolean
}

interface LinkSettings {
  access: Access
  linkRole: Role
  expiry: Expiry
  download: boolean
}

interface ShareDialogProps {
  documentTitle?: string
  /** The link Copy link puts on the clipboard. */
  link?: string
  people?: SharePerson[]
  /** Suggested as you type in the invite field. */
  teammates?: Teammate[]
  /** The workspace "Anyone at …" refers to, and how many people are in it. */
  workspace?: { name: string; members: number; domain?: string }
  navigation?: Partial<Record<"overview" | "documents" | "team" | "settings", string>>
  defaultAccess?: Access
  /** Opens with the dialog showing. */
  defaultOpen?: boolean
  /** The date the block treats as today, for expiry and "since". */
  today?: string
  /** Called with the emails and role when you press Invite. */
  onInvite?: (emails: string[], role: Role) => void | Promise<void>
  /** Called when the owner changes an individual role or revokes an invitation. */
  onRoleChange?: (email: string, role: Exclude<Role, "owner"> | "remove") => void
  /** Called when general access or the link settings change. */
  onAccessChange?: (settings: LinkSettings) => void | Promise<void>
  className?: string
}

/* ---------------------------------------------------------------- Data */

const ROLE_LABEL: Record<Role, string> = {
  view: "Can view",
  comment: "Can comment",
  approve: "Can approve",
  owner: "Owner",
}

const ROLE_HINT: Record<Role, string> = {
  view: "Read it, nothing else",
  comment: "Read and leave comments",
  approve: "Comment, approve, or ask for changes",
  owner: "Everything, including who has access",
}

const INVITE_ROLES: Role[] = ["view", "comment", "approve"]

const DEFAULT_PEOPLE: SharePerson[] = [
  { name: "Ines Duarte", email: "ines@harrow.co", role: "owner", color: "iris", you: true },
  {
    name: "Lena Fischer",
    email: "lena@harrow.co",
    role: "approve",
    color: "grass",
    approval: { state: "approved", since: "2026-12-01" },
  },
  {
    name: "Tomás Aller",
    email: "tomas@harrow.co",
    role: "approve",
    color: "gold",
    approval: { state: "waiting", since: "2026-12-03" },
  },
  { name: "Sam Okafor", email: "sam@harrow.co", role: "approve", color: "sky", approval: { state: "queued" } },
  { email: "counsel@tidewater.com", role: "comment", pending: true },
]

const DEFAULT_TEAMMATES: Teammate[] = [
  { name: "Priya Nair", email: "priya@harrow.co", team: "Support", color: "pink" },
  { name: "Jonas Weck", email: "jonas@harrow.co", team: "Operations", color: "cyan" },
  { name: "Mara Osei", email: "mara@harrow.co", team: "Brand", color: "purple" },
  { name: "Lena Fischer", email: "lena@harrow.co", team: "Legal", color: "grass" },
  { name: "Tomás Aller", email: "tomas@harrow.co", team: "Finance", color: "gold" },
  { name: "Sam Okafor", email: "sam@harrow.co", team: "Sales", color: "sky" },
]

const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i
const DAY = 86_400_000
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the other Recto blocks use. The dialog renders outside, so it carries them too. */
const TOKENS =
  "[--canvas:#f5f5f6] [--page:#ffffff] [--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--rule:rgb(0_0_0/0.08)] [--rule-strong:rgb(0_0_0/0.22)] [--wash:#f5f5f6] [--tab:#ffffff] [--sheet:#ffffff] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--caution-wash:color-mix(in_oklch,var(--caution)_8%,var(--wash))] dark:[--canvas:#0c0c0d] dark:[--page:#151516] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--wash:#29292c] dark:[--tab:#3a3a3e] dark:[--sheet:#1d1d1f] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--caution-wash:color-mix(in_oklch,var(--caution)_10%,var(--wash))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const MUTED = "text-[var(--hui-color-foreground-base-secondary)]"

function initials(name: string) {
  const parts = name.includes("@") ? name.split("@")[0].split(/[._-]+/) : name.split(" ")
  const letters = parts.filter(Boolean).map((part) => part[0]?.toUpperCase())
  return letters.length > 1 ? letters.slice(0, 2).join("") : name.slice(0, 2).toUpperCase()
}

function first(name: string) {
  return name.split(" ")[0]
}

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

function dayName(iso: string, today: string) {
  const ago = days(iso, today)
  if (ago <= 0) return "today"
  if (ago === 1) return "yesterday"
  if (ago < 7) return WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]
  return shortDate(iso)
}

function belongsToWorkspace(
  email: string,
  workspace: NonNullable<ShareDialogProps["workspace"]>,
  people: SharePerson[]
) {
  const domain = workspace.domain ?? people.find((person) => person.you)?.email.split("@")[1]
  return Boolean(
    domain &&
    email
      .trim()
      .toLowerCase()
      .endsWith("@" + domain.trim().replace(/^@/, "").toLowerCase())
  )
}

const ACCESS: Record<
  Access,
  { label: string; short: string; icon: React.ComponentType<{ className?: string }> }
> = {
  invited: { label: "Only people invited", short: "Invited", icon: LockIcon },
  org: { label: "Workspace", short: "Team", icon: BuildingIcon },
  link: { label: "Anyone with the link", short: "Link", icon: GlobeIcon },
}

/* -------------------------------------------------------------- Pieces */

/** In review: a half-filled ring in the accent, as in the documents table. */
function InReviewIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5 shrink-0" fill="none" viewBox="0 0 14 14">
      <circle cx="7" cy="7" r="5.75" stroke="var(--hui-color-background-accent-emphasis)" strokeWidth="1.5" />
      <path d="M7 3.5a3.5 3.5 0 0 1 0 7Z" fill="var(--hui-color-background-accent-emphasis)" />
    </svg>
  )
}

function PersonMark({ person, size = "5" }: { person: SharePerson; size?: "3" | "5" }) {
  if (person.pending && !person.name) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--rule-strong)] font-medium tracking-[0.02em] text-[var(--hui-color-foreground-base-secondary)]",
          size === "5" ? "size-8 text-[11px]" : "size-6 text-[10px]"
        )}
      >
        {initials(person.email)}
      </span>
    )
  }
  return (
    <Avatar
      aria-hidden="true"
      color={person.color ?? "neutral"}
      size={size}
      className="[--fallback-font-size:10px]"
    >
      <AvatarFallback>{initials(person.name ?? person.email)}</AvatarFallback>
      <BlockPortrait name={person.name ?? person.email} />
    </Avatar>
  )
}

/**
 * Who can open the document, drawn as people: a dot for everyone in the
 * workspace (filled when they can open it) and a last mark for the world
 * outside, which only fills when the link is public.
 */
function Reach({
  access,
  people,
  workspace,
}: {
  access: Access
  people: SharePerson[]
  workspace: NonNullable<ShareDialogProps["workspace"]>
}) {
  const inside = people.filter((person) => belongsToWorkspace(person.email, workspace, people)).length
  const outside = people.length - inside
  const members = Math.max(workspace.members, inside)
  const filled = access === "invited" ? inside : members
  const world = access === "link"
  const count =
    access === "link"
      ? "Public link"
      : `${filled} of ${members} members${outside ? ` and ${outside} ${outside === 1 ? "guest" : "guests"}` : ""}`
  const dots = Math.min(members, 12)
  const active = members ? Math.round((filled / members) * dots) : 0
  return (
    <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
      <span aria-hidden="true" className="flex items-center gap-[3px] max-sm:hidden">
        {Array.from({ length: dots }, (_, index) => (
          <span
            key={index}
            className={cn(
              "size-2 rounded-full motion-safe:transition-[background-color,box-shadow] motion-safe:duration-300",
              index < active
                ? world
                  ? "bg-[var(--caution)]"
                  : "bg-[var(--hui-color-background-accent-emphasis)]"
                : "shadow-[inset_0_0_0_1px_var(--rule-strong)]"
            )}
            style={{ transitionDelay: `${Math.max(0, index - Math.min(dots, inside)) * 30}ms` }}
          />
        ))}
        {Array.from({ length: Math.min(3, outside) }, (_, index) => (
          <span
            key={`out-${index}`}
            className={cn(
              "ms-1 size-2 rounded-full motion-safe:transition-colors motion-safe:duration-300",
              world ? "bg-[var(--caution)]" : "bg-[var(--hui-color-foreground-base-secondary)]"
            )}
          />
        ))}
        <span
          className={cn(
            "ms-1.5 h-2 w-5 rounded-full motion-safe:transition-colors motion-safe:duration-300",
            world ? "bg-[var(--caution)]" : "border border-dashed border-[var(--rule-strong)]"
          )}
        />
      </span>
      <span className={cn("text-[13px] leading-5 font-medium tabular-nums", world && "text-[var(--caution)]")}>
        {count}
      </span>
    </div>
  )
}

function RoleSelect({
  label,
  value,
  roles,
  onChange,
  removable = false,
  quiet = false,
  lowercase = false,
  disabled = false,
  className,
}: {
  label: string
  value: Role
  roles: Role[]
  onChange: (value: string) => void
  removable?: boolean
  quiet?: boolean
  lowercase?: boolean
  disabled?: boolean
  className?: string
}) {
  const text = (role: Role) => (lowercase ? ROLE_LABEL[role].replace("Can ", "") : ROLE_LABEL[role])
  return (
    <Select
      disabled={disabled}
      items={[
        ...roles.map((role) => ({ value: role, label: text(role) })),
        ...(removable ? [{ value: "remove", label: "Remove access" }] : []),
      ]}
      value={value}
      onValueChange={(next) => next && onChange(next)}
    >
      <SelectTrigger
        aria-label={label}
        variant={quiet ? "text" : "outline"}
        size={quiet ? "small" : "medium"}
        className={cn(
          quiet
            ? "w-auto bg-transparent px-2 text-[13px] [&>[data-slot=select-trigger-icon]]:ms-1 [&>[data-slot=select-trigger-icon]]:size-3.5"
            : "text-[14px]",
          className
        )}
      >
        <SelectValue>{text(value)}</SelectValue>
      </SelectTrigger>
      <SelectPopup align="end" className="min-w-64">
        {roles.map((role) => (
          <SelectItem key={role} value={role}>
            <span className="flex flex-col py-0.5">
              <span className="text-[14px]">{ROLE_LABEL[role]}</span>
              <span className="text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                {ROLE_HINT[role]}
              </span>
            </span>
          </SelectItem>
        ))}
        {removable ? (
          <>
            <SelectSeparator />
            <SelectItem value="remove" className="text-[var(--hui-color-foreground-danger-primary)]">
              Remove access
            </SelectItem>
          </>
        ) : null}
      </SelectPopup>
    </Select>
  )
}

/* ---------------------------------------------------------------- Block */

export function ShareDialog({
  documentTitle = "Harrow MSA v4",
  link = "https://recto.app/harrow/d/harrow-msa-v4",
  people: initialPeople = DEFAULT_PEOPLE,
  teammates = DEFAULT_TEAMMATES,
  workspace = { name: "Harrow Legal", members: 9 },
  navigation,
  defaultAccess = "org",
  defaultOpen = true,
  today = "2026-12-07",
  onInvite,
  onRoleChange,
  onAccessChange,
  className,
}: ShareDialogProps) {
  const pageTitleId = React.useId()
  const inviteId = React.useId()
  const errorId = React.useId()
  const accessId = React.useId()
  const consequenceId = React.useId()
  const [open, setOpen] = React.useState(defaultOpen)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const [people, setPeople] = React.useState(initialPeople)
  const [chips, setChips] = React.useState<Invitee[]>([])
  const [query, setQuery] = React.useState("")
  const [inviting, setInviting] = React.useState(false)
  const [inviteFailed, setInviteFailed] = React.useState(false)
  const [inviteRole, setInviteRole] = React.useState<Role>("comment")
  const [settings, setSettings] = React.useState<LinkSettings>({
    access: defaultAccess,
    linkRole: "view",
    expiry: defaultAccess === "link" ? "7" : "never",
    download: false,
  })
  const { access, linkRole, expiry, download } = settings
  const [saving, setSaving] = React.useState(false)
  const [accessFailed, setAccessFailed] = React.useState(false)
  const copyAttempt = React.useRef(0)
  const [manual, setManual] = React.useState(false)
  const manualLink = React.useRef<HTMLInputElement>(null)
  const [copied, setCopied] = React.useState(false)
  const [status, setStatus] = React.useState("")

  /* Inviting */

  const taken = new Set(
    [...people.map((person) => person.email), ...chips.map((chip) => chip.value)].map((value) =>
      value.trim().toLowerCase()
    )
  )
  const needle = query.trim().toLocaleLowerCase()
  const suggestions: Invitee[] = teammates
    .filter((mate) => !taken.has(mate.email.toLowerCase()))
    .filter((mate) => !needle || `${mate.name} ${mate.email} ${mate.team}`.toLocaleLowerCase().includes(needle))
    .map((mate) => ({ value: mate.email, label: mate.name, name: mate.name, color: mate.color, valid: true }))
  // Whatever you type can become a chip, so it is always one of the options.
  const typed: Invitee[] =
    needle &&
    (needle.includes("@") || suggestions.length === 0) &&
    !suggestions.some((item) => item.value.toLowerCase() === needle) &&
    !taken.has(needle)
      ? [{ value: needle, label: needle, valid: EMAIL.test(needle) }]
      : []
  const items = needle.includes("@") ? [...typed, ...suggestions] : [...suggestions, ...typed]

  const invalid = chips.filter((chip) => !chip.valid)
  const canInvite = !inviting && chips.length > 0 && invalid.length === 0
  const outside = chips.filter((chip) => chip.valid && !belongsToWorkspace(chip.value, workspace, people))

  const addTexts = (texts: string[]) => {
    const next = [...chips]
    for (const raw of texts) {
      const text = raw.trim().toLocaleLowerCase()
      if (
        !text ||
        next.some((chip) => chip.value.toLowerCase() === text) ||
        people.some((person) => person.email.toLowerCase() === text)
      )
        continue
      const mate = teammates.find((item) => item.email.toLowerCase() === text)
      next.push({
        value: text,
        label: mate?.name ?? text,
        name: mate?.name,
        color: mate?.color,
        valid: EMAIL.test(text),
      })
    }
    setInviteFailed(false)
    setChips(next)
    setQuery("")
  }

  const invite = async () => {
    if (!canInvite) return
    setInviting(true)
    setInviteFailed(false)
    try {
      await onInvite?.(
        chips.map((chip) => chip.value),
        inviteRole
      )
    } catch {
      setInviteFailed(true)
      return
    } finally {
      setInviting(false)
    }
    setPeople((current) => [
      ...chips.map(
        (chip): SharePerson => ({
          email: chip.value,
          name: chip.name,
          color: chip.color,
          role: inviteRole,
          pending: true,
          approval: inviteRole === "approve" ? { state: "queued" } : undefined,
        })
      ),
      ...current,
    ])
    setStatus(
      `Invited ${chips.length === 1 ? chips[0].label : `${chips.length} people`}. They ${ROLE_LABEL[inviteRole].toLowerCase()}.`
    )
    setChips([])
  }

  const changeRole = (email: string, value: string) => {
    const person = people.find((item) => item.email === email)
    if (!person || person.role === "owner") return
    if (value !== "remove" && value !== "view" && value !== "comment" && value !== "approve") return
    onRoleChange?.(email, value)
    const who = person.name ?? person.email
    if (value === "remove") {
      setPeople((current) => current.filter((item) => item.email !== email))
      setStatus(
        `Removed ${who}. They can't open it any more${access !== "invited" ? ` unless they use the ${access === "org" ? "workspace" : "public"} link` : ""}.`
      )
      return
    }
    const role = value as Role
    setPeople((current) =>
      current.map((item) =>
        item.email === email
          ? { ...item, role, approval: role === "approve" ? (item.approval ?? { state: "queued" }) : undefined }
          : item
      )
    )
    setStatus(`${who} ${ROLE_LABEL[role].toLowerCase()}.`)
  }

  /* General access and the link */

  async function saveSettings(change: Partial<LinkSettings>) {
    if (saving) return
    const next = { ...settings, ...change }
    if (change.access === "link" && access !== "link" && expiry === "never") next.expiry = "7"
    if (
      next.access === access &&
      next.linkRole === linkRole &&
      next.expiry === expiry &&
      next.download === download
    )
      return
    copyAttempt.current++
    setManual(false)
    setCopied(false)
    setStatus("")
    setAccessFailed(false)
    setSettings(next)
    if (!onAccessChange) return
    setSaving(true)
    try {
      await onAccessChange(next)
    } catch {
      setSettings(settings)
      setAccessFailed(true)
    } finally {
      setSaving(false)
    }
  }

  const expiresOn = expiry === "never" ? null : addDays(today, Number(expiry))
  const verb = linkRole === "comment" ? "read and comment" : "read"
  const permission = download ? `${verb} and download` : verb
  const consequence =
    access === "invited"
      ? "Only the people listed above can open this document. Others can request access."
      : access === "org"
        ? `Members can ${permission}. Guests need a direct invitation.${expiresOn ? ` Workspace access ends ${shortDate(expiresOn)}.` : ""}`
        : `Anyone with the link can ${permission} without signing in${expiresOn ? ` until ${shortDate(expiresOn)}` : ". This link won’t expire"}.`

  const copy = async () => {
    if (saving) return
    const attempt = ++copyAttempt.current
    try {
      await navigator.clipboard.writeText(link)
      if (attempt !== copyAttempt.current) return
    } catch {
      if (attempt !== copyAttempt.current) return
      setCopied(false)
      setManual(true)
      setStatus("Copy the selected link manually.")
      requestAnimationFrame(() => {
        manualLink.current?.focus()
        manualLink.current?.select()
      })
      return
    }
    setManual(false)
    setCopied(true)
    setStatus(
      `Link copied. ${access === "invited" ? "Only invited people can open it." : access === "org" ? `Anyone at ${workspace.name} can open it.` : "Anyone with it can open it."}`
    )
  }

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  const options = {
    ...ACCESS,
    org: { ...ACCESS.org, label: workspace.name, short: workspace.name.split(" ")[0] },
  }
  const AccessIcon = options[access].icon
  const approvers = people.filter((person) => person.approval)
  const approvedCount = approvers.filter((person) => person.approval?.state === "approved").length
  const waiting = people.find((person) => person.approval?.state === "waiting")

  function statusLine(person: SharePerson) {
    if (person.you) return person.email
    if (person.pending) return "Invitation pending"
    const approval = person.approval
    if (person.role === "approve" && approval) {
      if (approval.state === "approved")
        return `Approved ${approval.since ? dayName(approval.since, today) : ""}`
      if (approval.state === "waiting")
        return `Approving since ${approval.since ? dayName(approval.since, today) : "this morning"}`
      const ahead = waiting ? first(waiting.name ?? waiting.email) : "the others"
      return `Approves after ${ahead}`
    }
    return person.email
  }

  return (
    <div
      className={cn(
        TOKENS,
        open && "blur-[2px]",
        "flex h-svh w-full overflow-hidden bg-[var(--canvas)] p-2 text-[var(--hui-color-foreground-base-primary)]",
        className
      )}
    >
      {/* The app around the document */}
      <nav aria-label="Workspace" className="flex w-52 shrink-0 flex-col gap-0.5 px-2 pt-3 max-lg:hidden">
        <div className="mb-4 flex items-center gap-2.5 px-2">
          <RectoMark className="size-[22px] shrink-0 text-[var(--hui-color-background-accent-emphasis)]" />
          <span className="text-sm leading-5 font-medium truncate">{workspace.name}</span>
        </div>
        {[
          { label: "Overview", href: navigation?.overview, icon: HouseIcon },
          { label: "Documents", href: navigation?.documents, icon: FileTextIcon, current: true, count: 14 },
          { label: "Team", href: navigation?.team, icon: UsersIcon },
          { label: "Settings", href: navigation?.settings, icon: SettingsIcon },
        ].map((item) => (
          <a
            key={item.label}
            href={item.href}
            aria-current={item.current ? "page" : undefined}
            className={cn(
              "flex h-8 items-center gap-2.5 rounded-[8px] px-2 text-[13px] leading-5 outline-none focus-visible:[outline:var(--hui-focus-ring)]",
              item.current
                ? "bg-[var(--page)] font-medium shadow-[var(--card)]"
                : "text-[var(--hui-color-foreground-base-secondary)] [&[href]]:hover:text-[var(--hui-color-foreground-base-primary)]"
            )}
          >
            <item.icon
              aria-hidden="true"
              className="size-4 text-[var(--hui-color-foreground-base-secondary)]"
            />
            {item.label}
            {item.count ? (
              <span className="ms-auto tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                {item.count}
              </span>
            ) : null}
          </a>
        ))}
      </nav>

      <section
        aria-labelledby={pageTitleId}
        className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[18px] bg-[var(--page)] shadow-[var(--card)]"
      >
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-[var(--rule)] px-4 sm:px-6">
          <p className={cn("flex min-w-0 flex-1 items-center gap-1.5 truncate text-[13px] leading-5", MUTED)}>
            <span className="max-sm:hidden">Documents</span>
            <span aria-hidden="true" className="max-sm:hidden">
              /
            </span>
            <span className="truncate text-[var(--hui-color-foreground-base-primary)]">{documentTitle}</span>
          </p>
          <span className={cn("flex items-center gap-1.5 max-md:hidden", SECONDARY)}>
            <AccessIcon className="size-3.5" />
            {access === "invited" ? "Invited only" : access === "org" ? workspace.name : "Anyone with the link"}
          </span>
          <Button ref={trigger} size="sm" onClick={() => setOpen(true)} aria-haspopup="dialog">
            <ShareIcon aria-hidden="true" />
            Share
          </Button>
        </header>

        <div className="flex min-h-0 flex-1 gap-10 overflow-y-auto px-4 pt-6 pb-14 sm:px-10 lg:pt-12">
          <article className="mx-auto flex w-full max-w-[40rem] min-w-0 flex-col gap-7 pb-10">
            <div className="flex items-start gap-3">
              <div className="min-w-0">
                <h2
                  id={pageTitleId}
                  data-slot="page-title"
                  className="text-[32px] leading-9 font-semibold tracking-tight"
                >
                  {documentTitle}
                </h2>
                <p className={cn("mt-1 flex flex-wrap items-center gap-x-1.5", SECONDARY)}>
                  <InReviewIcon />
                  <span className="text-[var(--hui-color-foreground-base-primary)]">In review</span>
                  <span aria-hidden="true">·</span>
                  {approvedCount} of {approvers.length} approved
                  {waiting ? (
                    <>
                      <span aria-hidden="true">·</span> waiting on {first(waiting.name ?? waiting.email)}
                    </>
                  ) : null}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-5 border-t border-[var(--rule)] pt-6 text-[17px] leading-7">
              <p>
                <span className="font-medium">1. Scope.</span> {workspace.name} provides the services described
                in each statement of work signed under this agreement. Where a statement of work and this
                agreement disagree, this agreement wins.
              </p>
              <p>
                <span className="font-medium">4.2 Payment terms.</span> Invoices are due within 45 days of the
                invoice date. Late amounts carry interest at 2% above the base rate.
              </p>
              <p className={MUTED}>
                <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
                  4.6 Liability.
                </span>{" "}
                Each party’s total liability is capped at the fees paid in the twelve months before the claim.
              </p>
              <p className={MUTED}>
                <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
                  9.1 Notices.
                </span>{" "}
                Notices go by email to the legal team, with a copy by post to the registered office.
              </p>
              <p className={MUTED}>
                <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">11.3 Term.</span>{" "}
                This agreement runs for three years from the date both parties sign it and renews for one year
                at a time unless either party gives 90 days’ notice.
              </p>
              <p className={MUTED}>
                <span className="font-medium text-[var(--hui-color-foreground-base-primary)]">
                  12.1 Governing law.
                </span>{" "}
                The laws of England and Wales govern this agreement, and the courts of London decide any
                dispute.
              </p>
            </div>
          </article>

          <aside aria-label="Approvals" className="w-60 shrink-0 max-xl:hidden">
            <p className="text-[13px] leading-5 font-medium">Approvals</p>
            <ol className="mt-3 flex flex-col gap-3">
              {approvers.map((person) => (
                <li key={person.email} className="flex items-center gap-2.5">
                  <PersonMark person={person} size="3" />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] leading-5">{person.name ?? person.email}</span>
                    <span className={cn("block truncate", SECONDARY)}>{statusLine(person)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      <p className="sr-only" aria-live="polite">
        {open ? "" : status}
      </p>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup
          finalFocus={trigger}
          className={cn(
            TOKENS,
            "w-[36rem] max-w-[calc(100vw-20px)] max-h-[calc(100dvh-48px)] rounded-[22px] [transform:translate(-50%,max(24px,calc(50vh-50%)))] max-sm:[transform:translate(-50%,12px)] max-sm:max-h-[calc(100dvh-24px)] motion-safe:data-starting-style:[transform:translate(-50%,max(24px,calc(50vh-50%)))_scale(0.97)] motion-safe:data-ending-style:[transform:translate(-50%,max(24px,calc(50vh-50%)))_scale(0.97)] max-sm:motion-safe:data-starting-style:[transform:translate(-50%,12px)_scale(0.97)]"
          )}
        >
          <div className="sticky top-0 z-1 flex items-center gap-3 bg-[var(--hui-color-background-overlay)] px-4 pt-4 pe-14 pb-3 sm:px-6 sm:pt-5 sm:pe-14">
            <DocMark kind={documentTitle.match(/\b[A-Z]{2,4}\b/)?.[0] ?? "DOC"} />
            <div className="min-w-0">
              <DialogTitle className="line-clamp-2 text-[19px] leading-6 font-semibold tracking-[-0.025em] [overflow-wrap:anywhere] max-[350px]:text-[16px]">
                Share {documentTitle}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-[13px] leading-5">
                {people.length === 1 ? "1 person has" : `${people.length} people have`} direct access
              </DialogDescription>
            </div>
          </div>

          <div className="flex flex-col gap-4 px-4 pt-1 pb-4 sm:gap-5 sm:px-6 sm:pb-5">
            {/* Invite */}
            <form
              className="flex flex-col gap-1.5"
              onSubmit={(event) => {
                event.preventDefault()
                invite()
              }}
            >
              <label htmlFor={inviteId} className="sr-only">
                Invite by name or email
              </label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <Combobox<Invitee, true>
                  disabled={inviting}
                  multiple
                  items={items}
                  filter={null}
                  value={chips}
                  onValueChange={(next) => {
                    setInviteFailed(false)
                    setChips(next)
                    setQuery("")
                  }}
                  inputValue={query}
                  onInputValueChange={(next) => setQuery(next)}
                  isItemEqualToValue={(item, value) => item.value === value.value}
                  itemToStringLabel={(item) => item.label}
                  itemToStringValue={(item) => item.value}
                  autoHighlight
                >
                  <ComboboxChips className="min-h-9 min-w-0 flex-1 rounded-[10px] has-[[data-invalid-chip]]:border-[var(--hui-color-border-danger-emphasis)]">
                    <ComboboxValue>
                      {(value: Invitee[]) => (
                        <>
                          {value.map((chip) => (
                            <ComboboxChip
                              key={chip.value}
                              title={chip.label}
                              aria-label={chip.valid ? chip.label : `${chip.label}, not a valid email`}
                              data-invalid-chip={chip.valid ? undefined : ""}
                              className={cn(
                                "max-w-full text-[13px]",
                                !chip.valid &&
                                  "bg-[var(--hui-color-background-danger-primary)] text-[var(--hui-color-foreground-base-primary)] shadow-[inset_0_0_0_0.5px_var(--hui-color-border-danger-emphasis)] [&_[data-slot=combobox-chip-remove]]:text-[var(--hui-color-foreground-danger-primary)]"
                              )}
                            >
                              <span className="min-w-0 truncate">{chip.label}</span>
                            </ComboboxChip>
                          ))}
                          <ComboboxInput
                            id={inviteId}
                            aria-invalid={invalid.length > 0 || undefined}
                            aria-describedby={invalid.length > 0 ? errorId : `${inviteId}-hint`}
                            placeholder={value.length ? undefined : "Name or email address"}
                            className="text-[14px]"
                            onKeyDown={(event) => {
                              if (
                                (event.key === "," ||
                                  event.key === ";" ||
                                  (event.key === " " && query.includes("@"))) &&
                                query.trim()
                              ) {
                                event.preventDefault()
                                addTexts([query])
                              } else if (event.key === "Enter" && !query.trim() && canInvite) {
                                event.preventDefault()
                                invite()
                              }
                            }}
                            onBlur={() => {
                              if (query.includes("@")) addTexts([query])
                            }}
                            onPaste={(event) => {
                              const text = event.clipboardData.getData("text")
                              if (text.includes("@") && /[\s,;]/.test(text.trim())) {
                                event.preventDefault()
                                addTexts(text.split(/[\s,;]+/))
                              }
                            }}
                          />
                        </>
                      )}
                    </ComboboxValue>
                  </ComboboxChips>
                  <ComboboxPopup className="min-w-[min(18rem,calc(100vw-32px))]">
                    <ComboboxEmpty className={cn("px-3 py-2.5 text-[13px]", MUTED)}>
                      Type a full email to invite someone outside {workspace.name}.
                    </ComboboxEmpty>
                    <ComboboxList className="p-1">
                      {(item: Invitee) => (
                        <ComboboxItem key={item.value} value={item}>
                          <span className="flex items-center gap-2.5">
                            <Avatar
                              size="3"
                              color={item.color ?? "neutral"}
                              aria-hidden="true"
                              className="[--fallback-font-size:10px]"
                            >
                              <AvatarFallback>{initials(item.name ?? item.value)}</AvatarFallback>
                              <BlockPortrait name={item.name ?? item.value} />
                            </Avatar>
                            <span className="flex min-w-0 flex-col">
                              <span className="truncate text-[14px]">
                                {item.name ?? (item.valid ? `Invite ${item.value}` : item.value)}
                              </span>
                              <span
                                className={cn(
                                  "truncate text-[13px]",
                                  item.valid ? MUTED : "text-[var(--hui-color-foreground-danger-primary)]"
                                )}
                              >
                                {item.name
                                  ? item.value
                                  : item.valid
                                    ? belongsToWorkspace(item.value, workspace, people)
                                      ? `${workspace.name} · gets an email invite`
                                      : `Outside ${workspace.name} · gets an email invite`
                                    : "Keep typing a full email address"}
                              </span>
                            </span>
                          </span>
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxPopup>
                </Combobox>
                <div className="flex gap-2">
                  <RoleSelect
                    label="Role for new people"
                    disabled={inviting}
                    value={inviteRole}
                    roles={INVITE_ROLES}
                    onChange={(value) => setInviteRole(value as Role)}
                    className="min-h-9 w-[9.5rem] min-w-0 rounded-[10px] max-sm:w-auto max-sm:flex-1"
                  />
                  <Button type="submit" disabled={!canInvite} className="min-h-9 rounded-[10px] px-4">
                    {inviting ? "Inviting…" : "Invite"}
                  </Button>
                </div>
              </div>
              {inviteFailed && (
                <p
                  role="alert"
                  className="text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]"
                >
                  We couldn’t send the invitations. Check the addresses and try again.
                </p>
              )}
              {invalid.length > 0 ? (
                <p
                  id={errorId}
                  className="text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]"
                >
                  {invalid.length === 1
                    ? `“${invalid[0].value}” isn’t a full email address. Fix it or remove it to invite.`
                    : `${invalid.length} addresses aren’t complete. Fix or remove them to invite.`}
                </p>
              ) : (
                <p id={`${inviteId}-hint`} className={cn(SECONDARY, chips.length === 0 && "sr-only")}>
                  {outside.length > 0
                    ? `${outside.length === 1 ? outside[0].value : `${outside.length} people`} ${outside.length === 1 ? "is" : "are"} outside ${workspace.name} and will get an email invite.`
                    : chips.length > 0
                      ? `${chips.length === 1 ? first(chips[0].label) : `${chips.length} people`} ${ROLE_LABEL[inviteRole].toLowerCase()} once invited.`
                      : "Teammates appear as you type. Paste a list to add several at once."}
                </p>
              )}
            </form>

            {/* People */}
            <section aria-labelledby={`${inviteId}-people`} className="flex flex-col">
              <h3
                id={`${inviteId}-people`}
                data-slot="section-title"
                className="mb-2 text-[13px] leading-5 font-medium"
              >
                People with access
              </h3>
              <ul className="-mx-2 flex flex-col">
                {people.map((person) => (
                  <li
                    key={person.email}
                    className="flex min-h-12 items-center gap-2.5 max-[360px]:gap-1.5 sm:min-h-[52px] sm:gap-3 rounded-[10px] px-2 py-1 hover:bg-[var(--hui-color-background-overlay-hover)]"
                  >
                    <PersonMark person={person} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[14px] leading-5 font-medium [overflow-wrap:anywhere]">
                        {person.name ?? person.email}
                        {person.you ? <span className={MUTED}> (you)</span> : null}
                      </span>
                      <span
                        className={cn(
                          "flex min-w-0 items-center gap-1 text-[13px] leading-5",
                          person.approval?.state === "waiting" && person.role === "approve"
                            ? "text-[var(--hui-color-foreground-accent-primary)]"
                            : MUTED
                        )}
                      >
                        {person.approval?.state === "approved" && person.role === "approve" ? (
                          <CheckIcon
                            aria-hidden="true"
                            className="size-3.5 shrink-0 text-[var(--hui-color-foreground-success-primary)]"
                          />
                        ) : null}
                        <span className="min-w-0 text-pretty [overflow-wrap:anywhere]">
                          {statusLine(person)}
                        </span>
                      </span>
                    </span>
                    {person.role === "owner" ? (
                      <span
                        className={cn(
                          "me-2 rounded-md bg-[var(--wash)] px-2 py-1 text-[12px] font-medium",
                          MUTED
                        )}
                      >
                        Owner
                      </span>
                    ) : (
                      <RoleSelect
                        label={`Access for ${person.name ?? person.email}`}
                        value={person.role}
                        roles={INVITE_ROLES}
                        removable
                        quiet
                        onChange={(value) => changeRole(person.email, value)}
                        className="-me-1 max-sm:px-1 max-sm:text-[12px]"
                      />
                    )}
                  </li>
                ))}
              </ul>
            </section>

            {/* General access, and what it means */}
            <section
              aria-labelledby={accessId}
              className="flex flex-col gap-2 border-t border-[var(--rule)] pt-4"
            >
              <h3 id={accessId} data-slot="section-title" className="text-[13px] leading-5 font-medium">
                General access
              </h3>
              <ToggleGroup
                aria-labelledby={accessId}
                disabled={saving}
                aria-describedby={consequenceId}
                value={[access]}
                onValueChange={(next: string[]) => {
                  if (next[0]) void saveSettings({ access: next[0] as Access })
                }}
                className="w-full gap-0.5 rounded-[10px] border-0 bg-[var(--wash)] p-[3px] shadow-none [&>*]:flex-1"
              >
                {(Object.keys(options) as Access[]).map((value) => {
                  const Icon = options[value].icon
                  return (
                    <Toggle
                      key={value}
                      value={value}
                      aria-label={options[value].label}
                      className="h-8 min-w-0 gap-1.5 rounded-[8px] px-1 text-[13px] sm:px-2 max-[380px]:[&_svg]:hidden font-normal data-pressed:bg-[var(--tab)] data-pressed:text-[var(--hui-color-foreground-accent-primary)] data-pressed:font-medium data-pressed:shadow-[var(--card)] data-pressed:hover:bg-[var(--tab)]"
                    >
                      <Icon aria-hidden="true" className="size-3.5" />
                      <span className="min-w-0 truncate max-sm:hidden">{options[value].label}</span>
                      <span className="min-w-0 truncate sm:hidden">{options[value].short}</span>
                    </Toggle>
                  )
                })}
              </ToggleGroup>
              {accessFailed && (
                <p
                  role="alert"
                  className="text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]"
                >
                  We couldn’t save that change. The previous sharing settings are still in place.
                </p>
              )}

              <div
                className={cn(
                  "rounded-[12px] px-3.5 py-3",
                  access === "link" ? "bg-[var(--caution-wash)]" : "bg-[var(--wash)]"
                )}
              >
                <Reach access={access} people={people} workspace={workspace} />
                <p
                  id={consequenceId}
                  aria-live="polite"
                  className={cn("text-[13px] leading-5 text-pretty", MUTED)}
                >
                  {consequence}
                </p>
                {access !== "invited" && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t-[0.5px] border-[var(--rule)] pt-2">
                    <span className="flex items-center gap-1 text-[13px] leading-5">
                      <span className={MUTED}>People can</span>
                      <RoleSelect
                        label="What general access allows"
                        value={linkRole}
                        roles={["view", "comment"]}
                        quiet
                        lowercase
                        disabled={saving}
                        onChange={(value) => void saveSettings({ linkRole: value as Role })}
                        className="-ms-1 font-medium"
                      />
                    </span>
                    <span className="flex items-center gap-1 text-[13px] leading-5">
                      <span className={MUTED}>Link works</span>
                      <Select
                        items={[
                          { value: "never", label: "for good" },
                          { value: "7", label: "7 days" },
                          { value: "30", label: "30 days" },
                        ]}
                        value={expiry}
                        disabled={saving}
                        onValueChange={(next) => {
                          if (next) void saveSettings({ expiry: next as Expiry })
                        }}
                      >
                        <SelectTrigger
                          aria-label="How long the link works"
                          variant="text"
                          size="small"
                          className="-ms-1 w-auto bg-transparent px-2 text-[13px] font-medium [&>[data-slot=select-trigger-icon]]:ms-1 [&>[data-slot=select-trigger-icon]]:size-3.5"
                        >
                          <SelectValue>
                            {expiry === "never" ? "for good" : `until ${shortDate(expiresOn ?? today)}`}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectPopup align="start" className="min-w-52">
                          <SelectItem value="never">For good</SelectItem>
                          <SelectItem value="7">7 days, until {shortDate(addDays(today, 7))}</SelectItem>
                          <SelectItem value="30">30 days, until {shortDate(addDays(today, 30))}</SelectItem>
                        </SelectPopup>
                      </Select>
                    </span>
                    <label className="ms-auto flex cursor-pointer items-center gap-2 text-[13px] leading-5 max-sm:ms-0">
                      <Switch
                        disabled={saving}
                        checked={download}
                        onCheckedChange={(value) => void saveSettings({ download: value })}
                      />
                      Allow download
                    </label>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* The link itself */}
          <div className="sticky bottom-0 flex items-center gap-3 border-t border-[var(--rule)] bg-[var(--hui-color-background-overlay)] px-4 py-3.5 sm:px-6">
            <span className={cn("flex min-w-0 flex-1 items-center gap-2", SECONDARY)} aria-live="polite">
              {saving ? (
                "Saving sharing settings…"
              ) : manual ? (
                <label className="flex min-w-0 flex-1 flex-col gap-1 text-[12px]">
                  Copy this link manually
                  <input
                    ref={manualLink}
                    readOnly
                    value={link}
                    onFocus={(event) => event.currentTarget.select()}
                    className="w-full min-w-0 rounded-md border border-[var(--hui-color-border-base-primary)] bg-transparent px-2 py-1.5 text-[13px] text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]"
                  />
                </label>
              ) : copied ? (
                <>
                  <CheckIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]"
                  />
                  <span className="[overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)]">
                    Copied.{" "}
                    <span className={MUTED}>
                      {access === "invited"
                        ? "Only people invited can open it."
                        : access === "org"
                          ? `Anyone at ${workspace.name.split(" ")[0]} can open it.`
                          : "Anyone with it can open it."}
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <LinkIcon aria-hidden="true" className="size-3.5 shrink-0" />
                  <span className="truncate">{link.replace(/^https?:\/\//, "")}</span>
                </>
              )}
            </span>
            <Button variant="accent" disabled={saving} onClick={copy} className="shrink-0 rounded-[10px]">
              {copied ? <CheckIcon aria-hidden="true" /> : <LinkIcon aria-hidden="true" />}
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
          <p className="sr-only" aria-live="polite">
            {status}
          </p>
        </DialogPopup>
      </Dialog>
    </div>
  )
}

export type { ShareDialogProps, SharePerson, Teammate, Role, Access, Expiry }
