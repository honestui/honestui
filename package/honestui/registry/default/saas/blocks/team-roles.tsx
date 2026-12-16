"use client"

import * as React from "react"
import {
  Check as CheckIcon,
  CopyPlus as CopyPlusIcon,
  Minus as MinusIcon,
  Search,
  Trash2 as TrashIcon,
  Undo2 as UndoIcon,
  X as XIcon,
} from "honestui/icons"
import { motion, useReducedMotion } from "motion/react"

import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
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
import { Input } from "@/registry/default/ui/input"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/registry/default/ui/select"
import { Switch } from "@/registry/default/ui/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

/* --------------------------------------------------------------- Types */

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

interface Permission {
  id: string
  /** The permission as a full sentence, for the list. */
  sentence: string
  /** The same thing as a short verb phrase, for the summary: "change who approves". */
  phrase: string
  /** How much power it gives, so the summary can lead with what matters. Higher is more. */
  weight: number
}

interface PermissionArea {
  area: string
  permissions: Permission[]
}

interface RolePerson {
  name: string
  color?: AvatarColor
}

interface Role {
  id: string
  name: string
  /** Built-in roles can be read and duplicated, not edited. */
  builtIn: boolean
  /** The people who hold the role. */
  people: RolePerson[]
  /** The ids of the permissions the role grants. */
  grants: string[]
  /** For a custom role, the role it was copied from. */
  basedOn?: string
}

interface TeamRolesProps {
  areas?: PermissionArea[]
  roles?: Role[]
  /** The role shown first. */
  defaultRoleId?: string
  /** The role it is compared with first. */
  defaultCompareId?: string
  /** Called whenever a custom role is created, renamed, changed or deleted. */
  onRolesChange?: (roles: Role[]) => void | Promise<void>
  navigation?: PageNavigation
  className?: string
}

/* ---------------------------------------------------------------- Data */

const AREAS: PermissionArea[] = [
  {
    area: "Documents",
    permissions: [
      {
        id: "doc.read",
        sentence: "Open and read every document in the workspace",
        phrase: "read every document",
        weight: 1,
      },
      {
        id: "doc.create",
        sentence: "Create documents and upload new versions",
        phrase: "create documents",
        weight: 3,
      },
      {
        id: "doc.edit",
        sentence: "Edit documents that someone else owns",
        phrase: "edit other people's documents",
        weight: 5,
      },
      {
        id: "doc.delete",
        sentence: "Delete documents and their history",
        phrase: "delete documents",
        weight: 8,
      },
    ],
  },
  {
    area: "Approvals",
    permissions: [
      {
        id: "ap.respond",
        sentence: "Approve or ask for changes when they're asked to",
        phrase: "approve when asked",
        weight: 2,
      },
      {
        id: "ap.any",
        sentence: "Sign off any document, even when they aren't asked",
        phrase: "sign off anything",
        weight: 6,
      },
      {
        id: "ap.sign",
        sentence: "Send approved documents out for signature",
        phrase: "send documents for signature",
        weight: 7,
      },
      { id: "ap.rules", sentence: "Change who has to approve what", phrase: "change who approves", weight: 9 },
    ],
  },
  {
    area: "People",
    permissions: [
      { id: "m.see", sentence: "See who is in the workspace", phrase: "see who's here", weight: 1 },
      { id: "m.invite", sentence: "Invite people to the workspace", phrase: "invite people", weight: 4 },
      { id: "m.manage", sentence: "Change people's roles and remove them", phrase: "manage people", weight: 8 },
    ],
  },
  {
    area: "Billing",
    permissions: [
      { id: "b.see", sentence: "See the plan and download invoices", phrase: "see invoices", weight: 3 },
      {
        id: "b.change",
        sentence: "Change the plan, the seats and the card",
        phrase: "change the plan or the card",
        weight: 10,
      },
    ],
  },
]

const ALL = AREAS.flatMap((area) => area.permissions.map((permission) => permission.id))

const ROLES: Role[] = [
  { id: "owner", name: "Owner", builtIn: true, people: [{ name: "Ines Duarte", color: "iris" }], grants: ALL },
  {
    id: "admin",
    name: "Admin",
    builtIn: true,
    people: [{ name: "Lena Fischer", color: "grass" }],
    grants: ALL.filter((id) => id !== "b.change"),
  },
  {
    id: "approver",
    name: "Approver",
    builtIn: true,
    people: [
      { name: "Tomás Aller", color: "gold" },
      { name: "Sam Okafor", color: "sky" },
    ],
    grants: ["doc.read", "doc.create", "ap.respond", "ap.any", "ap.sign", "m.see"],
  },
  {
    id: "member",
    name: "Member",
    builtIn: true,
    people: [
      { name: "Priya Nair", color: "pink" },
      { name: "Jonas Weck", color: "cyan" },
      { name: "Mara Osei", color: "purple" },
    ],
    grants: ["doc.read", "doc.create", "ap.respond", "m.see"],
  },
  { id: "guest", name: "Guest", builtIn: true, people: [], grants: ["ap.respond"] },
]

/* ------------------------------------------------------------- Helpers */

/** Page-scoped colors, the same set the other Recto blocks use. */
const TOKENS =
  "[--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--rule:rgb(0_0_0/0.08)] [--rule-strong:rgb(0_0_0/0.22)] [--wash:#f5f5f6] [--tab:#ffffff] [--mark-off:rgb(0_0_0/0.06)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--hui-color-background-base-primary))] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--wash:#1e1e20] dark:[--tab:#1e1e20] dark:[--mark-off:rgb(255_255_255/0.08)] dark:[--bar:#2b2b2e] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_17%,var(--hui-color-background-base-primary))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"

const BAR_BUTTON =
  "text-[var(--bar-ink)] not-disabled:hover:bg-[var(--bar-hover)] not-disabled:active:bg-[var(--bar-hover)] [&_svg]:text-[var(--bar-dim)]"

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
}

function list(words: string[]) {
  if (words.length <= 1) return words.join("")
  return `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
}

function pluralRole(name: string) {
  return /s$/i.test(name) ? name : `${name}s`
}

function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`
}

/** What a role can and can't do, in one sentence that leads with what matters. */
function describe(role: Role, areas: PermissionArea[]) {
  const all = areas.flatMap((area) =>
    area.permissions.map((permission) => ({ ...permission, area: area.area }))
  )
  const granted = all
    .filter((permission) => role.grants.includes(permission.id))
    .sort((a, b) => b.weight - a.weight)
  const denied = all
    .filter((permission) => !role.grants.includes(permission.id))
    .sort((a, b) => a.weight - b.weight)
  const who = pluralRole(role.name)
  if (granted.length === 0) return `${who} can't do anything yet. Turn on what they need below.`
  if (denied.length === 0) return `${who} can do everything, including ${granted[0].phrase}.`
  if (granted.length === 1) return `${who} can only ${granted[0].phrase}.`
  const lead = granted.slice(0, 2).reverse()
  // The thing they can't do, from the same area as what they can do best.
  const near =
    denied.find((permission) => permission.area === granted[0].area) ??
    denied.find((permission) => permission.weight >= 4) ??
    denied[0]
  return `${who} can ${list(lead.map((permission) => permission.phrase))}, but can't ${near.phrase}.`
}

/* -------------------------------------------------------------- Pieces */

function People({ people, size = "3", ring }: { people: RolePerson[]; size?: "2" | "3"; ring: string }) {
  if (!people.length) return null
  return (
    <span aria-hidden="true" className="flex items-center -space-x-0.5">
      {people.slice(0, 4).map((person) => (
        <Avatar
          key={person.name}
          color={person.color ?? "neutral"}
          size={size}
          className="shadow-[0_0_0_2px_var(--ring-bg)] [--fallback-font-size:10px]"
          style={{ "--ring-bg": ring } as React.CSSProperties}
        >
          <AvatarFallback>{initials(person.name)}</AvatarFallback>
          <BlockPortrait name={person.name} />
        </Avatar>
      ))}
    </span>
  )
}

/** Allowed is a filled mark; not allowed is a faint dash. A difference wears the accent. */
function Mark({ on, differs, label }: { on: boolean; differs: boolean; label: string }) {
  return (
    <span className="inline-flex items-center">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[22px] items-center justify-center rounded-full motion-safe:transition-colors motion-safe:duration-200 [&_svg]:size-3 [&_svg]:[stroke-width:2]",
          on
            ? differs
              ? "bg-[var(--hui-color-background-accent-emphasis)] text-[var(--hui-color-foreground-accent-emphasis)]"
              : "bg-[var(--hui-color-foreground-base-primary)] text-[var(--hui-color-background-base-primary)]"
            : "bg-[var(--mark-off)] text-[var(--hui-color-foreground-base-secondary)]"
        )}
      >
        {on ? <CheckIcon /> : <MinusIcon />}
      </span>
      <span className="sr-only">
        {label}: {on ? "allowed" : "not allowed"}
      </span>
    </span>
  )
}

interface Notice {
  text: string
  previous?: { roles: Role[]; selectedId: string; compareId: string }
}

/* ---------------------------------------------------------------- Block */

export function TeamRoles({
  areas = AREAS,
  roles: initialRoles = ROLES,
  defaultRoleId = "approver",
  defaultCompareId = "member",
  onRolesChange,
  navigation,
  className,
}: TeamRolesProps) {
  const titleId = React.useId()
  const nameId = React.useId()
  const reduceMotion = useReducedMotion()
  const [roles, setRoles] = React.useState(initialRoles)
  const [selectedId, setSelectedId] = React.useState(defaultRoleId)
  const [compareId, setCompareId] = React.useState(defaultCompareId)
  const [query, setQuery] = React.useState("")
  const [view, setView] = React.useState<"all" | "different">("all")
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const [editingName, setEditingName] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState(false)
  const nameInput = React.useRef<HTMLInputElement>(null)

  const role = roles.find((item) => item.id === selectedId) ?? roles[0]
  React.useEffect(() => {
    if (editingName) {
      nameInput.current?.focus()
      nameInput.current?.select()
    }
  }, [editingName])

  React.useEffect(() => {
    if (!notice || saving || saveError) return
    const timer = window.setTimeout(() => setNotice(null), 7000)
    return () => window.clearTimeout(timer)
  }, [notice, saving, saveError])

  if (!role) {
    return (
      <p className={cn("p-6 text-sm text-[var(--hui-color-foreground-base-secondary)]", className)}>
        No roles to compare.
      </p>
    )
  }

  const fallbackOther = roles.find((item) => item.id !== role.id) ?? role
  const other = roles.find((item) => item.id === compareId && item.id !== role.id) ?? fallbackOther
  const total = areas.reduce((sum, area) => sum + area.permissions.length, 0)
  const differs = (id: string) => role.grants.includes(id) !== other.grants.includes(id)
  const filter = query.trim().toLowerCase()
  const matches = (area: string, sentence: string) =>
    !filter || `${area} ${sentence}`.toLowerCase().includes(filter)
  const filtered = areas.map((area) => ({
    ...area,
    permissions: area.permissions.filter((item) => matches(area.area, item.sentence)),
  }))
  const matchCount = filtered.reduce((sum, area) => sum + area.permissions.length, 0)
  const differenceCount = filtered.reduce(
    (sum, area) => sum + area.permissions.filter((permission) => differs(permission.id)).length,
    0
  )

  const trimmed = draft.trim()
  const nameError = !trimmed
    ? "Enter a role name."
    : roles.some((item) => item.id !== role.id && item.name.toLowerCase() === trimmed.toLowerCase())
      ? "A role already has this name."
      : null

  async function commit(next: Role[], text: string, undoable = true) {
    if (saving) return false
    setSaveError(false)
    setSaving(true)
    try {
      await onRolesChange?.(next)
      setRoles(next)
      setNotice({ text, previous: undoable ? { roles, selectedId, compareId } : undefined })
      return true
    } catch {
      setSaveError(true)
      return false
    } finally {
      setSaving(false)
    }
  }

  function choose(id: string) {
    setSelectedId(id)
    setEditingName(false)
    if (id === compareId) {
      // Never compare a role with itself: fall back to its source or a neighbour.
      const picked = roles.find((item) => item.id === id)
      const next = picked?.basedOn ?? roles.find((item) => item.id !== id)?.id
      if (next) setCompareId(next)
    }
  }

  async function duplicate() {
    const base = role.name.replace(/ copy( \d+)?$/, "")
    let name = `${base} copy`
    let n = 2
    while (roles.some((item) => item.name === name)) name = `${base} copy ${n++}`
    const copy: Role = {
      id: `custom-${Date.now()}`,
      name,
      builtIn: false,
      people: [],
      grants: [...role.grants],
      basedOn: role.id,
    }
    if (!(await commit([...roles, copy], `Copied ${role.name}.`))) return
    setDraft(name)
    setSelectedId(copy.id)
    setCompareId(role.id)
    setEditingName(true)
  }

  function toggle(id: string, on: boolean) {
    commit(
      roles.map((item) =>
        item.id === role.id
          ? { ...item, grants: on ? [...item.grants, id] : item.grants.filter((grant) => grant !== id) }
          : item
      ),
      `Updated permissions for ${role.name}.`
    )
  }

  async function rename(event: React.FormEvent) {
    event.preventDefault()
    if (nameError || saving) return
    if (
      trimmed === role.name ||
      (await commit(
        roles.map((item) => (item.id === role.id ? { ...item, name: trimmed } : item)),
        `Renamed ${role.name} to ${trimmed}.`
      ))
    )
      setEditingName(false)
  }

  async function remove() {
    if (role.people.length || roles.length < 2) return
    const next = roles
      .filter((item) => item.id !== role.id)
      .map((item) => (item.basedOn === role.id ? { ...item, basedOn: role.basedOn } : item))
    if (!(await commit(next, `Deleted “${role.name}”.`))) return
    const selected = next.find((item) => item.id === role.basedOn) ?? next[0]
    setSelectedId(selected.id)
    setCompareId(next.find((item) => item.id !== selected.id)?.id ?? selected.id)
    setEditingName(false)
  }

  async function undo() {
    if (!notice?.previous) return
    const previous = notice.previous
    if (!(await commit(previous.roles, "Undone.", false))) return
    setSelectedId(previous.selectedId)
    setCompareId(previous.compareId)
    setEditingName(false)
  }

  const based = role.basedOn ? roles.find((item) => item.id === role.basedOn) : undefined

  function table(onlyDifferences: boolean) {
    const groups = filtered
      .map((area) => ({
        ...area,
        rows: area.permissions.filter((permission) => !onlyDifferences || differs(permission.id)),
        differ: area.permissions.filter((permission) => differs(permission.id)).length,
      }))
      .filter((area) => area.rows.length > 0)

    if (groups.length === 0 && filter) {
      return (
        <div className={cn(PANEL, "flex flex-col items-center gap-3 px-5 py-14 text-center text-sm")}>
          <p>
            {onlyDifferences ? "No differences" : "No permissions"} match “{query.trim()}”.
          </p>
          <Button variant="outline" size="sm" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      )
    }
    if (groups.length === 0) {
      return (
        <div className="flex flex-col items-center gap-1 py-16 text-center">
          <p className="text-sm leading-5 font-medium">No differences</p>
          <p className={SECONDARY}>
            {role.name} and {other.name} allow exactly the same things.
          </p>
        </div>
      )
    }

    return (
      <table
        aria-label={`${role.name} compared with ${other.name}`}
        className={cn(
          PANEL,
          "w-full table-fixed border-separate border-spacing-0 overflow-hidden max-sm:block"
        )}
      >
        <colgroup className="max-sm:hidden">
          <col />
          <col className="w-[4.25rem] sm:w-40" />
          <col className="w-[4.25rem] sm:w-40" />
        </colgroup>
        <thead className="max-sm:sr-only">
          <tr>
            <th scope="col" className={cn("px-3 py-3 text-start font-normal", SECONDARY)}>
              <span className="max-sm:sr-only">Permission</span>
            </th>
            {[role, other].map((item, index) => (
              <th key={index} scope="col" className="py-3 pe-2 text-start font-normal">
                <span className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                  <span
                    className={cn(
                      "truncate text-[13px] leading-5",
                      index === 0
                        ? "font-medium text-[var(--hui-color-foreground-base-primary)]"
                        : "text-[var(--hui-color-foreground-base-secondary)]"
                    )}
                  >
                    {item.name}
                  </span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((area) => (
          <tbody key={area.area} className="max-sm:block">
            <tr className="max-sm:block">
              <th scope="rowgroup" colSpan={3} className="p-0 text-start font-normal max-sm:block">
                <span className="flex min-h-9 flex-wrap items-center gap-x-2 bg-[var(--neutral)] px-3 py-1.5 text-[13px] leading-5">
                  <span className="font-medium">{area.area}</span>
                  <span className="tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                    {area.differ === 0
                      ? "the same"
                      : `${area.differ} ${area.differ === 1 ? "difference" : "differences"}`}
                  </span>
                </span>
              </th>
            </tr>
            {area.rows.map((permission) => {
              const different = differs(permission.id)
              const on = role.grants.includes(permission.id)
              const cell = cn(
                "py-2.5 align-middle motion-safe:transition-colors motion-safe:duration-200",
                different ? "bg-[var(--picked)]" : "bg-transparent"
              )
              return (
                <tr key={permission.id} className="max-sm:mb-1 max-sm:grid max-sm:grid-cols-2">
                  <th
                    scope="row"
                    className={cn(cell, "ps-3 pe-4 text-start font-normal max-sm:col-span-2 max-sm:pb-0")}
                  >
                    <span
                      className={cn(
                        "block text-sm leading-5 text-pretty [overflow-wrap:anywhere]",
                        different || on
                          ? "text-[var(--hui-color-foreground-base-primary)]"
                          : "text-[var(--hui-color-foreground-base-secondary)]"
                      )}
                    >
                      {permission.sentence}
                    </span>
                  </th>
                  <td className={cn(cell, "max-sm:ps-3 max-sm:pe-1 max-sm:flex max-sm:items-center")}>
                    <label className="flex min-w-0 items-center gap-2">
                      {role.builtIn ? (
                        <Mark on={on} differs={different} label={role.name} />
                      ) : (
                        <Switch
                          aria-label={`${role.name}: ${permission.sentence}`}
                          disabled={saving || editingName}
                          checked={on}
                          onCheckedChange={(checked) => toggle(permission.id, checked)}
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={cn(SECONDARY, "min-w-0 [overflow-wrap:anywhere] sm:hidden")}
                      >
                        {role.name}
                      </span>
                    </label>
                  </td>
                  <td className={cn(cell, "max-sm:ps-1 max-sm:pe-3 max-sm:flex max-sm:items-center")}>
                    <div className="flex items-center gap-2">
                      <Mark on={other.grants.includes(permission.id)} differs={different} label={other.name} />
                      <span
                        aria-hidden="true"
                        className={cn(SECONDARY, "min-w-0 [overflow-wrap:anywhere] sm:hidden")}
                      >
                        {other.name}
                      </span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        ))}
      </table>
    )
  }

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, "@container/roles", className)}>
      <WorkspaceBar navigation={navigation} />
      <header className="flex flex-col gap-1">
        <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
          Roles
        </h2>
        <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
          Compare permissions or duplicate a role to customize access.
        </p>
      </header>

      {/* The roles choose what the comparison shows. */}
      <div
        role="group"
        aria-label="Role"
        className="mt-6 grid gap-2 @min-[42rem]/roles:grid-cols-5 @min-[51rem]/roles:gap-3"
      >
        {roles.map((item) => {
          const selected = item.id === role.id
          const count = item.grants.length
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              disabled={saving}
              onClick={() => choose(item.id)}
              className="group relative grid min-w-0 cursor-pointer grid-cols-[minmax(0,1fr)_minmax(0,0.75fr)_auto] items-center gap-2 rounded-[15px] border border-[var(--line)] bg-[var(--surface)] p-3 text-left shadow-xs outline-none hover:border-[var(--ink-blue)] focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:border-[var(--hui-color-background-accent-emphasis)] @min-[42rem]/roles:flex @min-[42rem]/roles:flex-col @min-[42rem]/roles:items-stretch @min-[42rem]/roles:gap-3 @min-[51rem]/roles:p-4"
            >
              {selected ? (
                <motion.span
                  aria-hidden="true"
                  layoutId={reduceMotion ? undefined : `${titleId}-role`}
                  className="absolute inset-0 rounded-[inherit] bg-[var(--soft-blue)] ring-1 ring-[var(--hui-color-background-accent-emphasis)]"
                  transition={{ type: "spring", bounce: 0.12, duration: 0.45 }}
                />
              ) : null}
              <span className="relative flex min-w-0 items-center gap-1.5 text-sm leading-5 font-medium tracking-[-0.006em]">
                <RoleIcon role={item.id} />
                <span className="truncate" title={item.name}>
                  {item.name}
                </span>
                <span className="sr-only">{item.builtIn ? ", built in" : ", custom"}</span>
              </span>
              <span className="relative flex h-6 min-w-0 items-center @max-[24rem]/roles:[&>span]:-space-x-2">
                {item.people.length ? (
                  <People
                    people={item.people}
                    ring={selected ? "var(--soft-blue)" : "var(--hui-color-background-base-primary)"}
                  />
                ) : (
                  <span className={cn(SECONDARY, "truncate")}>No one yet</span>
                )}
                <span className="sr-only">
                  {item.people.length ? `, held by ${list(item.people.map((person) => person.name))}` : ""}
                </span>
              </span>
              <span className="relative flex items-center gap-2 @min-[23rem]/roles:w-24 @min-[30rem]/roles:w-36 @min-[42rem]/roles:w-auto">
                <span
                  aria-hidden="true"
                  className="hidden h-1 flex-1 gap-px @min-[23rem]/roles:flex overflow-hidden rounded-full"
                >
                  <span
                    className={cn(
                      "rounded-full motion-safe:transition-[flex-grow] motion-safe:duration-300",
                      selected
                        ? "bg-[var(--hui-color-background-accent-emphasis)]"
                        : "bg-[var(--hui-color-foreground-base-secondary)]"
                    )}
                    style={{ flexGrow: count }}
                  />
                  <span className="rounded-full bg-[var(--mark-off)]" style={{ flexGrow: total - count }} />
                </span>
                <span className="shrink-0 text-[13px] leading-5 tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                  {count} of {total}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* The chosen role, said plainly, then compared line by line. */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <div className={cn(PANEL, "flex flex-col gap-3 p-4 sm:p-5 lg:sticky lg:top-6 lg:self-start")}>
          <div className="flex min-h-9 items-center gap-2">
            {role.builtIn || !editingName ? (
              <h3
                data-slot="section-title"
                className="min-w-0 truncate text-xl leading-7 font-medium tracking-[-0.015em]"
              >
                {role.name}
              </h3>
            ) : (
              <form onSubmit={rename} className="flex w-full min-w-0 flex-col gap-2">
                <label htmlFor={nameId} className="text-sm font-medium">
                  Role name
                </label>
                <Input
                  ref={nameInput}
                  id={nameId}
                  disabled={saving}
                  value={draft}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? `${nameId}-error` : undefined}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setEditingName(false)
                  }}
                  className="h-9 text-base font-medium"
                />
                {nameError && (
                  <p
                    id={`${nameId}-error`}
                    className="m-0 text-sm text-[var(--hui-color-foreground-danger-primary)]"
                  >
                    {nameError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" size="sm" disabled={saving || Boolean(nameError)}>
                    Save name
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={saving}
                    onClick={() => setEditingName(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
            {!role.builtIn && !editingName && (
              <Button
                variant="link"
                size="sm"
                disabled={saving}
                onClick={() => {
                  setDraft(role.name)
                  setEditingName(true)
                }}
                className="shrink-0"
              >
                Rename
              </Button>
            )}
          </div>

          <p
            aria-live="polite"
            className="text-sm leading-[22px] text-pretty text-[var(--hui-color-foreground-base-secondary)]"
          >
            {describe(role, areas)}
          </p>
          {!role.builtIn && (
            <p className={cn("text-pretty", SECONDARY)}>
              Based on {based?.name ?? "a built-in role"}.{role.people.length ? "" : " Assign it from Members."}
            </p>
          )}

          {role.people.length > 0 && (
            <div className="flex flex-col gap-2.5 border-y border-[var(--line)] py-4">
              {role.people.map((person) => (
                <div key={person.name} className="flex items-center gap-2 text-[13px] font-medium">
                  <People people={[person]} ring="var(--surface)" />
                  {person.name}
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {role.builtIn ? (
              <Button
                variant="accent"
                className="max-w-full max-sm:px-3"
                disabled={saving || editingName}
                onClick={duplicate}
              >
                <CopyPlusIcon aria-hidden="true" />
                Duplicate to customize
              </Button>
            ) : (
              <>
                <Button variant="outline" disabled={saving || editingName} onClick={duplicate}>
                  <CopyPlusIcon aria-hidden="true" />
                  Duplicate
                </Button>
                <Button
                  variant="link"
                  disabled={saving || editingName || role.people.length > 0 || roles.length === 1}
                  onClick={remove}
                  className="text-[var(--hui-color-foreground-danger-primary)]"
                >
                  <TrashIcon aria-hidden="true" />
                  Delete role
                </Button>
              </>
            )}
          </div>
          {!role.builtIn && role.people.length > 0 && (
            <p className="m-0 text-sm text-[var(--hui-color-foreground-base-secondary)]">
              Reassign everyone in Members before deleting this role.
            </p>
          )}
          {saving && (
            <p role="status" className="m-0 text-sm">
              Saving changes…
            </p>
          )}
          {saveError && (
            <p role="alert" className="m-0 text-sm text-[var(--hui-color-foreground-danger-primary)]">
              Couldn’t save changes. Try again.
            </p>
          )}
        </div>

        <Tabs value={view} onValueChange={(value) => setView(value as "all" | "different")} className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <TabsList
              aria-label="Show"
              className="w-auto max-w-full gap-0.5 bg-[var(--neutral)] p-1"
              indicatorClassName="rounded-[8px] bg-[var(--tab)] shadow-[var(--card)]"
            >
              <TabsTab value="all" className="h-8 flex-none gap-1.5 rounded-[8px] px-2.5 text-[13px] leading-5">
                All
                <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                  {matchCount}
                </span>
              </TabsTab>
              <TabsTab
                value="different"
                className="h-8 flex-none gap-1.5 rounded-[8px] px-2.5 text-[13px] leading-5"
              >
                Differences
                <span
                  className={cn(
                    "font-normal tabular-nums",
                    differenceCount > 0
                      ? "text-[var(--hui-color-foreground-accent-primary)]"
                      : "text-[var(--hui-color-foreground-base-secondary)]"
                  )}
                >
                  {differenceCount}
                </span>
              </TabsTab>
            </TabsList>

            <div className="flex min-w-0 flex-wrap items-center gap-2 max-sm:w-full">
              <label className="relative flex min-w-0 flex-1 items-center">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3 z-10 size-4 text-[var(--hui-color-foreground-base-secondary)]"
                />
                <Input
                  type="search"
                  aria-label="Search permissions"
                  placeholder="Find permission"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="min-w-0 ps-9 text-[13px] sm:w-48"
                />
              </label>
              <Select
                items={roles
                  .filter((item) => item.id !== role.id)
                  .map((item) => ({ value: item.id, label: item.name }))}
                value={other.id}
                onValueChange={(next) => next && setCompareId(String(next))}
              >
                <SelectTrigger
                  aria-label="Compare with"
                  variant="outline"
                  className="h-9 w-auto max-w-full gap-1.5 px-2.5 text-[13px]"
                >
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">vs.</span>
                  <SelectValue>{other.name}</SelectValue>
                </SelectTrigger>
                <SelectPopup align="end" className="min-w-44">
                  {roles
                    .filter((item) => item.id !== role.id)
                    .map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                </SelectPopup>
              </Select>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {plural(differenceCount, "difference")} between {role.name} and {other.name}.
          </p>
          <TabsPanel value="all" tabIndex={-1} className="mt-1 focus-visible:[outline:none]">
            {view === "all" && table(false)}
          </TabsPanel>
          <TabsPanel value="different" tabIndex={-1} className="mt-1 focus-visible:[outline:none]">
            {view === "different" && table(true)}
          </TabsPanel>
        </Tabs>
      </div>

      <p aria-live="polite" className="sr-only">
        {notice?.text ?? ""}
      </p>
      <div className="pointer-events-none sticky bottom-4 z-20 mt-6 flex justify-center sm:bottom-6">
        {notice && (
          <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-200">
            <span className="min-w-0 py-1.5 pe-2 text-[13px] leading-5">{notice.text}</span>
            {notice.previous && (
              <Button variant="link" size="sm" className={BAR_BUTTON} disabled={saving} onClick={undo}>
                <UndoIcon aria-hidden="true" />
                Undo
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

export type { TeamRolesProps, Role, RolePerson, Permission, PermissionArea }
