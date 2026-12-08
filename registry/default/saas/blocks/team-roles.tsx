"use client"

import * as React from "react"
import {
  Check as CheckIcon,
  CopyPlus as CopyPlusIcon,
  Lock as LockIcon,
  Minus as MinusIcon,
  Trash2 as TrashIcon,
  Undo2 as UndoIcon,
  X as XIcon,
} from "honestui/icons"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select"
import { Switch } from "@/registry/default/ui/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

/* --------------------------------------------------------------- Types */

type AvatarColor = "neutral" | "indigo" | "orange" | "mint" | "sky" | "cyan" | "iris" | "purple" | "pink" | "gold" | "grass"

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
  onRolesChange?: (roles: Role[]) => void
  className?: string
}

/* ---------------------------------------------------------------- Data */

const AREAS: PermissionArea[] = [
  {
    area: "Documents",
    permissions: [
      { id: "doc.read", sentence: "Open and read every document in the workspace", phrase: "read every document", weight: 1 },
      { id: "doc.create", sentence: "Create documents and upload new versions", phrase: "create documents", weight: 3 },
      { id: "doc.edit", sentence: "Edit documents that someone else owns", phrase: "edit other people's documents", weight: 5 },
      { id: "doc.delete", sentence: "Delete documents and their history", phrase: "delete documents", weight: 8 },
    ],
  },
  {
    area: "Approvals",
    permissions: [
      { id: "ap.respond", sentence: "Approve or ask for changes when they're asked to", phrase: "approve when asked", weight: 2 },
      { id: "ap.any", sentence: "Sign off any document, even when they aren't asked", phrase: "sign off anything", weight: 6 },
      { id: "ap.sign", sentence: "Send approved documents out for signature", phrase: "send documents for signature", weight: 7 },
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
      { id: "b.change", sentence: "Change the plan, the seats and the card", phrase: "change the plan or the card", weight: 10 },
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
  "[--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--rule:rgb(0_0_0/0.08)] [--rule-strong:rgb(0_0_0/0.22)] [--wash:#f5f5f6] [--tab:#ffffff] [--mark-off:rgb(0_0_0/0.06)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] [--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_8%,var(--hui-color-background-base-primary))] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--wash:#1e1e20] dark:[--tab:#1e1e20] dark:[--mark-off:rgb(255_255_255/0.08)] dark:[--bar:#2b2b2e] dark:[--picked:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_17%,var(--hui-color-background-base-primary))]"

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
  const all = areas.flatMap((area) => area.permissions.map((permission) => ({ ...permission, area: area.area })))
  const granted = all.filter((permission) => role.grants.includes(permission.id)).sort((a, b) => b.weight - a.weight)
  const denied = all.filter((permission) => !role.grants.includes(permission.id)).sort((a, b) => a.weight - b.weight)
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

/** How the role differs from the one it's compared with. */
function contrast(role: Role, other: Role, areas: PermissionArea[]) {
  const all = areas.flatMap((area) => area.permissions)
  const more = all.filter((permission) => role.grants.includes(permission.id) && !other.grants.includes(permission.id))
  const less = all.filter((permission) => !role.grants.includes(permission.id) && other.grants.includes(permission.id))
  const them = pluralRole(other.name)
  if (!more.length && !less.length) return `The same permissions as ${them}.`
  const parts: string[] = []
  if (more.length) parts.push(`can also ${list(more.map((permission) => permission.phrase))}`)
  if (less.length) parts.push(`can't ${list(less.map((permission) => permission.phrase))}`)
  return `Compared with ${them}, they ${parts.join(", but ")}.`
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
          className="shadow-[0_0_0_2px_var(--ring-bg)]"
          style={{ "--ring-bg": ring } as React.CSSProperties}
        >
          <AvatarFallback>{initials(person.name)}</AvatarFallback>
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
  className,
}: TeamRolesProps) {
  const titleId = React.useId()
  const nameId = React.useId()
  const reduceMotion = useReducedMotion()
  const [roles, setRoles] = React.useState(initialRoles)
  const [selectedId, setSelectedId] = React.useState(defaultRoleId)
  const [compareId, setCompareId] = React.useState(defaultCompareId)
  const [view, setView] = React.useState<"all" | "different">("all")
  const [notice, setNotice] = React.useState<Notice | null>(null)
  const [editingName, setEditingName] = React.useState(false)
  const nameInput = React.useRef<HTMLInputElement>(null)

  const role = roles.find((item) => item.id === selectedId) ?? roles[0]
  const fallbackOther = roles.find((item) => item.id !== role.id) ?? role
  const other = roles.find((item) => item.id === compareId && item.id !== role.id) ?? fallbackOther
  const total = areas.reduce((sum, area) => sum + area.permissions.length, 0)
  const differs = (id: string) => role.grants.includes(id) !== other.grants.includes(id)
  const differenceCount = areas.reduce(
    (sum, area) => sum + area.permissions.filter((permission) => differs(permission.id)).length,
    0
  )

  React.useEffect(() => {
    if (editingName) {
      nameInput.current?.focus()
      nameInput.current?.select()
    }
  }, [editingName])

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 7000)
    return () => window.clearTimeout(timer)
  }, [notice])

  function commit(next: Role[], text?: string) {
    if (text) setNotice({ text, previous: { roles, selectedId, compareId } })
    setRoles(next)
    onRolesChange?.(next)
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

  function duplicate() {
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
    commit([...roles, copy], `Copied ${role.name}. Change what it allows, then give it to people in Members.`)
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
      )
    )
  }

  function rename(name: string) {
    commit(roles.map((item) => (item.id === role.id ? { ...item, name } : item)))
  }

  function remove() {
    const next = roles.filter((item) => item.id !== role.id)
    commit(next, `Deleted “${role.name}”.`)
    setSelectedId(role.basedOn ?? next[0].id)
    setCompareId(defaultCompareId === (role.basedOn ?? next[0].id) ? next[0].id : defaultCompareId)
    setEditingName(false)
  }

  function undo() {
    if (!notice?.previous) return
    setRoles(notice.previous.roles)
    setSelectedId(notice.previous.selectedId)
    setCompareId(notice.previous.compareId)
    onRolesChange?.(notice.previous.roles)
    setEditingName(false)
    setNotice({ text: "Undone." })
  }

  const based = role.basedOn ? roles.find((item) => item.id === role.basedOn) : undefined

  function table(onlyDifferences: boolean) {
    const groups = areas
      .map((area) => ({
        ...area,
        rows: area.permissions.filter((permission) => !onlyDifferences || differs(permission.id)),
        differ: area.permissions.filter((permission) => differs(permission.id)).length,
      }))
      .filter((area) => area.rows.length > 0)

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
      <table aria-label={`${role.name} compared with ${other.name}`} className="w-full table-fixed border-separate border-spacing-0">
        <colgroup>
          <col />
          <col className="w-[4.25rem] sm:w-40" />
          <col className="w-[4.25rem] sm:w-40" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className={cn("pb-2 text-start font-normal", SECONDARY)}>
              <span className="max-sm:sr-only">Permission</span>
            </th>
            {[role, other].map((item, index) => (
              <th key={item.id} scope="col" className="pb-2 text-start font-normal">
                <span className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                  <People people={item.people} size="2" ring="var(--hui-color-background-base-primary)" />
                  <span
                    className={cn(
                      "truncate text-[13px] leading-5",
                      index === 0 ? "font-medium text-[var(--hui-color-foreground-base-primary)]" : "text-[var(--hui-color-foreground-base-secondary)]"
                    )}
                  >
                    {item.name}
                  </span>
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((area, index) => (
          <tbody key={area.area}>
            <tr>
              <th scope="rowgroup" colSpan={3} className={cn("px-0 pb-1 text-start font-normal", index === 0 ? "pt-1" : "pt-5")}>
                <span className="flex h-9 items-center gap-2 rounded-[10px] bg-[var(--wash)] px-3 text-[13px] leading-5">
                  <span className="font-medium">{area.area}</span>
                  <span className="tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                    {area.differ === 0 ? "the same" : `${area.differ} ${area.differ === 1 ? "difference" : "differences"}`}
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
                <tr key={permission.id}>
                  <th scope="row" className={cn(cell, "rounded-s-[10px] ps-3 pe-4 text-start font-normal")}>
                    <span
                      className={cn(
                        "block text-sm leading-5 text-pretty",
                        different || on
                          ? "text-[var(--hui-color-foreground-base-primary)]"
                          : "text-[var(--hui-color-foreground-base-secondary)]"
                      )}
                    >
                      {permission.sentence}
                    </span>
                  </th>
                  <td className={cell}>
                    {role.builtIn ? (
                      <Mark on={on} differs={different} label={role.name} />
                    ) : (
                      <span className="flex items-center">
                        <Switch
                        aria-label={`${role.name}: ${permission.sentence}`}
                        checked={on}
                        onCheckedChange={(checked) => toggle(permission.id, checked)}
                      />
                      </span>
                    )}
                  </td>
                  <td className={cn(cell, "rounded-e-[10px]")}>
                    <Mark on={other.grants.includes(permission.id)} differs={different} label={other.name} />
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
    <section
      aria-labelledby={titleId}
      className={cn(
        TOKENS,
        "relative mx-auto w-full max-w-[72rem] px-4 pt-6 pb-10 text-[var(--hui-color-foreground-base-primary)] sm:px-6 lg:px-10 lg:pt-14",
        className
      )}
    >
      <header className="flex flex-col gap-1">
        <h2 id={titleId} data-slot="page-title" className="text-[26px] leading-8 font-medium tracking-[-0.022em]">
          Roles
        </h2>
        <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
          What each role in Harrow Legal can do, in plain words. Built-in roles are fixed; duplicate one to make your own.
        </p>
      </header>

      {/* The roles choose what the comparison shows. */}
      <div
        role="group"
        aria-label="Role"
        className="-mx-2 mt-8 grid grid-cols-2 gap-1 sm:-mx-3 sm:grid-cols-3 lg:mt-10 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none"
      >
        {roles.map((item) => {
          const selected = item.id === role.id
          const count = item.grants.length
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected}
              onClick={() => choose(item.id)}
              className="group relative flex min-w-0 cursor-pointer flex-col gap-2.5 rounded-[var(--hui-radius-4)] px-3 py-3.5 text-left outline-none focus-visible:[outline:var(--hui-focus-ring)] sm:px-4 sm:py-4"
            >
              {selected ? (
                <motion.span
                  aria-hidden="true"
                  layoutId={reduceMotion ? undefined : `${titleId}-role`}
                  className="absolute inset-0 rounded-[inherit] bg-[var(--wash)]"
                  transition={{ type: "spring", bounce: 0.12, duration: 0.45 }}
                />
              ) : null}
              <span className="relative flex items-center gap-1.5 text-sm leading-5 font-medium tracking-[-0.006em]">
                <span className="truncate">{item.name}</span>
                {item.builtIn ? (
                  <LockIcon aria-label="Built in" className="size-3 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
                ) : (
                  <span className="sr-only">, custom</span>
                )}
              </span>
              <span className="relative flex h-6 items-center">
                {item.people.length ? (
                  <People people={item.people} ring={selected ? "var(--wash)" : "var(--hui-color-background-base-primary)"} />
                ) : (
                  <span className={SECONDARY}>No one yet</span>
                )}
                <span className="sr-only">
                  {item.people.length ? `, held by ${list(item.people.map((person) => person.name))}` : ""}
                </span>
              </span>
              <span className="relative flex items-center gap-2">
                <span aria-hidden="true" className="flex h-1 flex-1 gap-px overflow-hidden rounded-full">
                  <span
                    className={cn(
                      "rounded-full motion-safe:transition-[flex-grow] motion-safe:duration-300",
                      selected ? "bg-[var(--hui-color-foreground-base-primary)]" : "bg-[var(--hui-color-foreground-base-secondary)]"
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
      <div className="mt-8 grid gap-x-12 gap-y-8 lg:mt-10 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          <div className="flex min-h-9 items-center gap-2">
            {role.builtIn || !editingName ? (
              <h3 data-slot="section-title" className="min-w-0 truncate text-xl leading-7 font-medium tracking-[-0.015em]">
                {role.name}
              </h3>
            ) : (
              <>
                <label htmlFor={nameId} className="sr-only">
                  Role name
                </label>
                <Input
                  ref={nameInput}
                  id={nameId}
                  value={role.name}
                  onChange={(event) => rename(event.target.value)}
                  onBlur={() => {
                    if (!role.name.trim()) rename(`${based?.name ?? "Custom"} copy`)
                    setEditingName(false)
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur()
                  }}
                  className="h-9 text-base font-medium"
                />
              </>
            )}
            {!role.builtIn && !editingName && (
              <Button variant="link" size="sm" onClick={() => setEditingName(true)} className="shrink-0">
                Rename
              </Button>
            )}
          </div>

          <p aria-live="polite" className="text-[17px] leading-[26px] font-medium tracking-[-0.012em] text-pretty">
            {describe(role, areas)}
          </p>
          <p className={cn("text-pretty", SECONDARY)}>
            {contrast(role, other, areas)}{" "}
            {role.builtIn
              ? `${role.people.length ? `${list(role.people.map((person) => person.name.split(" ")[0]))} ${role.people.length === 1 ? "has" : "have"} this role.` : "No one has this role yet."}`
              : `Based on ${based?.name ?? "a built-in role"}. ${role.people.length ? "" : "No one has it yet; give it to people in Members."}`}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {role.builtIn ? (
              <Button variant="outline" onClick={duplicate}>
                <CopyPlusIcon aria-hidden="true" />
                Duplicate to customize
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={duplicate}>
                  <CopyPlusIcon aria-hidden="true" />
                  Duplicate
                </Button>
                <Button variant="link" onClick={remove} className="text-[var(--hui-color-foreground-danger-primary)]">
                  <TrashIcon aria-hidden="true" />
                  Delete role
                </Button>
              </>
            )}
          </div>
        </div>

        <Tabs value={view} onValueChange={(value) => setView(value as "all" | "different")} className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <TabsList
              aria-label="Show"
              className="w-auto gap-0.5 rounded-none bg-transparent p-0 shadow-none"
              indicatorClassName="rounded-[9px] bg-[var(--tab)] shadow-[var(--card)]"
            >
              <TabsTab value="all" className="h-8 flex-none gap-1.5 rounded-[9px] px-2.5 text-[13px] leading-5">
                Everything
                <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">{total}</span>
              </TabsTab>
              <TabsTab value="different" className="h-8 flex-none gap-1.5 rounded-[9px] px-2.5 text-[13px] leading-5">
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

            <Select
              items={roles.filter((item) => item.id !== role.id).map((item) => ({ value: item.id, label: item.name }))}
              value={other.id}
              onValueChange={(next) => next && setCompareId(String(next))}
            >
              <SelectTrigger
                aria-label="Compare with"
                variant="text"
                size="small"
                className="-me-2 w-auto gap-1 bg-transparent px-2 text-[13px] max-sm:-ms-2 [&>[data-slot=select-trigger-icon]]:ms-1 [&>[data-slot=select-trigger-icon]]:size-3.5"
              >
                <span className="text-[var(--hui-color-foreground-base-secondary)]">Compared with</span>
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
          <p className="sr-only" aria-live="polite">
            {plural(differenceCount, "difference")} between {role.name} and {other.name}.
          </p>
          <TabsPanel value="all" tabIndex={-1} className="mt-4 focus-visible:[outline:none]">
            {view === "all" && table(false)}
          </TabsPanel>
          <TabsPanel value="different" tabIndex={-1} className="mt-4 focus-visible:[outline:none]">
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
              <Button variant="link" size="sm" className={BAR_BUTTON} onClick={undo}>
                <UndoIcon aria-hidden="true" />
                Undo
              </Button>
            )}
            <Button variant="link" size="icon-sm" aria-label="Dismiss" className={BAR_BUTTON} onClick={() => setNotice(null)}>
              <XIcon aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}

export type { TeamRolesProps, Role, RolePerson, Permission, PermissionArea }
