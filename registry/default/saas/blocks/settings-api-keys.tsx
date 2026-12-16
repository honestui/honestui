"use client"

import * as React from "react"
import { Check, Copy, KeyRound, LoaderCircle, Plus, RotateCw, Search, TriangleAlert } from "honestui/icons"

import {
  PAGE,
  PAGE_TITLE,
  PANEL,
  WorkspaceBar,
  type PageNavigation,
} from "@/registry/default/blocks/components/saas-page"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from "@/registry/default/ui/alert-dialog"
import { Button } from "@/registry/default/ui/button"
import { Checkbox } from "@/registry/default/ui/checkbox"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/registry/default/ui/dialog"
import { Input } from "@/registry/default/ui/input"
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/registry/default/ui/select"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

type Scope = "read" | "write" | "admin"
type Environment = "live" | "test"

interface ApiCall {
  method: "GET" | "POST" | "PATCH" | "DELETE"
  path: string
  status: number
  /** Plain words, such as "2 h ago". */
  when: string
}

interface ApiKey {
  id: string
  name: string
  environment: Environment
  /** The part of the key that stays visible, such as rk_live_4f2a. */
  prefix: string
  scopes: Scope[]
  createdBy: string
  createdAt: string
  /** Plain words, such as "2 hours ago". Null when the key was never used. */
  lastUsed: string | null
  /** Where the last call came from, such as "Frankfurt, 34.89.120.4". */
  lastFrom?: string
  /** A date, or null when it never expires. */
  expires: string | null
  /** Days until it expires, to flag keys that run out soon. */
  expiresInDays?: number | null
  /** Requests per day for the last 14 days, oldest first. */
  activity: number[]
  /** The most recent calls, newest first. */
  calls?: ApiCall[]
  revoked?: { at: string; by: string }
  /** When a rotated key's old secret stops working. */
  retiring?: string
}

const SCOPES: { id: Scope; label: string; description: string }[] = [
  { id: "read", label: "Read", description: "See documents, comments, and approvals." },
  { id: "write", label: "Write", description: "Create documents and send them for approval." },
  { id: "admin", label: "Admin", description: "Manage members, approval rules, and other keys." },
]

const EXPIRY = [
  { value: "30", label: "In 30 days", date: "6 January 2027" },
  { value: "90", label: "In 90 days", date: "7 March 2027" },
  { value: "365", label: "In a year", date: "7 December 2027" },
  { value: "never", label: "Never", date: null },
]

const OVERLAP = [
  { value: "0", label: "Stop now", until: null },
  { value: "1", label: "1 hour", until: "today at 10:41" },
  { value: "24", label: "24 hours", until: "tomorrow at 09:41" },
  { value: "168", label: "7 days", until: "Monday 14 December" },
]

/** The 14 days the activity covers, oldest first: Tuesday 24 November to today. */
const DAYS = Array.from({ length: 14 }, (_, index) => new Date(Date.UTC(2026, 10, 24 + index)))

const KEYS: ApiKey[] = [
  {
    id: "key-contract-sync",
    name: "Contract sync",
    environment: "live",
    prefix: "rk_live_4f2a",
    scopes: ["read", "write"],
    createdBy: "Jonas Weck",
    createdAt: "3 Nov 2026",
    lastUsed: "2 hours ago",
    lastFrom: "Frankfurt, 34.89.120.4",
    expires: "3 Feb 2027",
    expiresInDays: 58,
    activity: [96, 101, 88, 93, 8, 3, 110, 97, 104, 99, 91, 6, 2, 64],
    calls: [
      { method: "GET", path: "/v1/documents?stage=in_review", status: 200, when: "2 h ago" },
      { method: "POST", path: "/v1/documents/doc_8f2c/approvals", status: 201, when: "2 h ago" },
      { method: "PATCH", path: "/v1/documents/doc_71ab", status: 409, when: "3 h ago" },
    ],
  },
  {
    id: "key-salesforce",
    name: "Salesforce bridge",
    environment: "live",
    prefix: "rk_live_e03b",
    scopes: ["read"],
    createdBy: "Sam Okafor",
    createdAt: "20 Aug 2026",
    lastUsed: "35 minutes ago",
    lastFrom: "Dublin, 52.18.44.9",
    expires: "20 Feb 2027",
    expiresInDays: 75,
    activity: [40, 44, 39, 41, 0, 0, 47, 52, 45, 43, 38, 0, 0, 21],
    calls: [
      { method: "GET", path: "/v1/documents/doc_3c90", status: 200, when: "35 min ago" },
      { method: "GET", path: "/v1/approvals?document=doc_3c90", status: 200, when: "35 min ago" },
      { method: "GET", path: "/v1/documents?owner=sam", status: 200, when: "1 h ago" },
    ],
  },
  {
    id: "key-billing-export",
    name: "Billing export",
    environment: "live",
    prefix: "rk_live_9c1e",
    scopes: ["read"],
    createdBy: "Tomás Aller",
    createdAt: "14 Oct 2026",
    lastUsed: "Yesterday at 23:00",
    lastFrom: "Lisbon, 188.81.2.17",
    expires: null,
    activity: [31, 30, 31, 30, 30, 31, 31, 30, 31, 30, 31, 30, 31, 0],
    calls: [
      { method: "GET", path: "/v1/approvals?since=2026-12-06", status: 200, when: "Yesterday" },
      { method: "GET", path: "/v1/approvals?since=2026-12-05", status: 200, when: "Saturday" },
    ],
  },
  {
    id: "key-zapier",
    name: "Zapier: new NDAs",
    environment: "live",
    prefix: "rk_live_b7d0",
    scopes: ["read", "write"],
    createdBy: "Priya Nair",
    createdAt: "2 Sep 2026",
    lastUsed: "12 days ago",
    lastFrom: "Virginia, 3.92.17.140",
    expires: "2 Mar 2027",
    expiresInDays: 85,
    activity: [3, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    calls: [{ method: "POST", path: "/v1/documents", status: 201, when: "25 Nov" }],
  },
  {
    id: "key-local",
    name: "Ines's laptop",
    environment: "test",
    prefix: "rk_test_5d17",
    scopes: ["read", "write"],
    createdBy: "Ines Duarte",
    createdAt: "1 Dec 2026",
    lastUsed: "3 hours ago",
    lastFrom: "Lisbon, 188.81.2.17",
    expires: "1 Mar 2027",
    expiresInDays: 84,
    activity: [0, 0, 0, 0, 0, 0, 0, 12, 30, 18, 9, 0, 0, 25],
    calls: [
      { method: "POST", path: "/v1/documents", status: 201, when: "3 h ago" },
      { method: "POST", path: "/v1/documents", status: 422, when: "3 h ago" },
    ],
  },
  {
    id: "key-staging",
    name: "Staging tests",
    environment: "test",
    prefix: "rk_test_02aa",
    scopes: ["read", "write", "admin"],
    createdBy: "Ines Duarte",
    createdAt: "28 Nov 2026",
    lastUsed: null,
    expires: "28 Dec 2026",
    expiresInDays: 21,
    activity: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    id: "key-crm",
    name: "Old CRM import",
    environment: "live",
    prefix: "rk_live_61f3",
    scopes: ["read"],
    createdBy: "Sam Okafor",
    createdAt: "9 Mar 2026",
    lastUsed: "19 Nov 2026",
    expires: null,
    activity: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    revoked: { at: "19 Nov 2026", by: "Ines Duarte" },
  },
  {
    id: "key-relay",
    name: "Webhook relay",
    environment: "live",
    prefix: "rk_live_aa40",
    scopes: ["read", "write"],
    createdBy: "Jonas Weck",
    createdAt: "11 May 2026",
    lastUsed: "2 Oct 2026",
    expires: null,
    activity: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    revoked: { at: "2 Oct 2026", by: "Jonas Weck" },
  },
]

/** Surfaces for the detail panel, dialogs and the status bar, in both themes. */
const TOKENS =
  "[--wash:var(--hui-color-background-neutral-primary)] [--stage:var(--hui-color-background-neutral-primary)] [--raised:var(--hui-color-background-base-primary)] [--inset:var(--hui-color-background-neutral-primary)] [--rule:var(--hui-color-border-base-primary)] [--caution:#a85400] [--bar-fill:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_26%,transparent)] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:[--stage:var(--hui-color-background-base-secondary)] dark:[--inset:var(--hui-color-background-neutral-secondary)] dark:[--raised:var(--hui-color-background-neutral-primary)] dark:[--caution:#ffb454] dark:[--bar-fill:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_34%,transparent)] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)]"
const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const DANGER = "text-[13px] leading-5 text-[var(--hui-color-foreground-danger-primary)]"
const ACTIONS = "max-sm:[&>*]:w-full"

function plural(count: number, word: string) {
  return `${count.toLocaleString("en-GB")} ${word}${count === 1 ? "" : "s"}`
}

function total(key: ApiKey) {
  return key.activity.reduce((sum, value) => sum + value, 0)
}

function scopeWords(scopes: Scope[]) {
  if (scopes.includes("admin")) return "Full access, including other keys"
  if (scopes.includes("write")) return "Reads and writes documents"
  return "Reads documents"
}

function dayLabel(date: Date, short = false) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: short ? undefined : "short",
    day: "numeric",
    month: "short",
  }).format(date)
}

function makeSecret(environment: Environment) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789"
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  const body = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("")
  return `rk_${environment}_${body}`
}

/** What needs a second look on a key, if anything. */
function concern(key: ApiKey) {
  if (key.revoked) return null
  if (key.retiring) return `Old secret stops ${key.retiring}`
  if (key.expiresInDays != null && key.expiresInDays <= 30) {
    if (key.expiresInDays <= 0) return key.expiresInDays === 0 ? "Expires today" : "Expired"
    return `Expires in ${plural(key.expiresInDays, "day")}`
  }
  if (key.lastUsed === null) return null
  const idle = key.activity.slice(-10).every((value) => value === 0)
  if (idle) return `Unused for ${key.lastUsed.replace(" ago", "")}`
  return null
}

interface CreateInput {
  name: string
  environment: Environment
  scopes: Scope[]
  expiresInDays: number | null
}

interface SettingsApiKeysProps {
  keys?: ApiKey[]
  /** Who is signed in. New, rotated and revoked keys are credited to them. */
  currentUser?: string
  /** Makes a key. Return the full secret: the page shows it once. */
  onCreate?: (input: CreateInput) => Promise<string> | string
  /** Makes a new secret for a key. Return it; the old one keeps working for `overlapHours`. */
  onRotate?: (key: ApiKey, overlapHours: number) => Promise<string> | string
  onRevoke?: (key: ApiKey) => Promise<void> | void
  navigation?: PageNavigation
  className?: string
}

export function SettingsApiKeys({
  keys: initialKeys = KEYS,
  currentUser = "Ines Duarte",
  onCreate,
  onRotate,
  onRevoke,
  navigation,
  className,
}: SettingsApiKeysProps) {
  const titleId = React.useId()
  const [keys, setKeys] = React.useState(initialKeys)
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialKeys.find((key) => !key.revoked)?.id ?? null
  )
  const [creating, setCreating] = React.useState(false)
  const [rotating, setRotating] = React.useState<ApiKey | null>(null)
  const [revoking, setRevoking] = React.useState<ApiKey | null>(null)
  const [freshId, setFreshId] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  /** Set while a new secret is on screen and not copied: closing asks first. */
  const guard = React.useRef<(() => void) | null>(null)
  const pending = React.useRef(false)
  const closeGuarded = (close: () => void) => (open: boolean) => {
    if (open || pending.current) return
    if (guard.current) guard.current()
    else close()
  }

  React.useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 4000)
    return () => window.clearTimeout(timer)
  }, [notice])

  React.useEffect(() => {
    if (!freshId) return
    const timer = window.setTimeout(() => setFreshId(null), 2400)
    return () => window.clearTimeout(timer)
  }, [freshId])

  const working = keys.filter((key) => !key.revoked)
  const [query, setQuery] = React.useState("")
  const [attention, setAttention] = React.useState(false)
  const visible = keys.filter((key) => {
    const fields = [key.name, key.environment, key.createdBy, key.prefix, ...key.scopes].join(" ").toLowerCase()
    return (
      (!attention || concern(key)) &&
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((word) => fields.includes(word))
    )
  })
  const groups = [
    { title: "Live", keys: visible.filter((key) => !key.revoked && key.environment === "live") },
    { title: "Test", keys: visible.filter((key) => !key.revoked && key.environment === "test") },
    { title: "Revoked", keys: visible.filter((key) => key.revoked) },
  ]
  const selected = visible.find((key) => key.id === selectedId) ?? visible[0]
  const requests = working.reduce((sum, key) => sum + total(key), 0)
  const flagged = working.filter((key) => concern(key)).length

  const create = async (input: CreateInput) => {
    pending.current = true
    try {
      const secret = onCreate
        ? await onCreate(input)
        : await new Promise<string>((resolve) =>
            window.setTimeout(() => resolve(makeSecret(input.environment)), 500)
          )
      if (!secret.trim()) throw new Error("Expected a non-empty secret")
      const key: ApiKey = {
        id: `key-${Date.now()}`,
        name: input.name,
        environment: input.environment,
        prefix: secret.slice(0, 12),
        scopes: input.scopes,
        createdBy: currentUser,
        createdAt: "7 Dec 2026",
        lastUsed: null,
        expires:
          input.expiresInDays === null
            ? null
            : (EXPIRY.find((option) => option.value === String(input.expiresInDays))?.date ?? null),
        expiresInDays: input.expiresInDays,
        activity: Array(14).fill(0),
      }
      setKeys((current) => [key, ...current])
      setSelectedId(key.id)
      setQuery("")
      setAttention(false)
      setFreshId(key.id)
      return secret
    } finally {
      pending.current = false
    }
  }

  const rotate = async (key: ApiKey, overlap: number) => {
    pending.current = true
    try {
      const secret = onRotate
        ? await onRotate(key, overlap)
        : await new Promise<string>((resolve) =>
            window.setTimeout(() => resolve(makeSecret(key.environment)), 500)
          )
      if (!secret.trim()) throw new Error("Expected a non-empty secret")
      const until = OVERLAP.find((option) => option.value === String(overlap))?.until ?? null
      setKeys((current) =>
        current.map((item) =>
          item.id === key.id ? { ...item, prefix: secret.slice(0, 12), retiring: until ?? undefined } : item
        )
      )
      return secret
    } finally {
      pending.current = false
    }
  }

  const revoke = async (key: ApiKey) => {
    pending.current = true
    try {
      if (onRevoke) await onRevoke(key)
      else await new Promise((resolve) => window.setTimeout(resolve, 500))
      setKeys((current) =>
        current.map((item) =>
          item.id === key.id
            ? { ...item, retiring: undefined, revoked: { at: "7 Dec 2026", by: currentUser } }
            : item
        )
      )
      setRevoking(null)
      setNotice(`${key.name} is revoked. Calls with it now get 401.`)
    } finally {
      pending.current = false
    }
  }

  const detail = (key: ApiKey) => (
    <KeyDetail key={key.id} onRevoke={() => setRevoking(key)} onRotate={() => setRotating(key)} value={key} />
  )

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
          <h2 className={PAGE_TITLE} data-slot="page-title" id={titleId}>
            API keys
          </h2>
          <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
            {plural(working.length, "active key")} · {requests.toLocaleString("en-GB")} requests in the last 14
            days
          </p>
        </div>
        <Button variant="accent" onClick={() => setCreating(true)}>
          <Plus aria-hidden="true" />
          Create key
        </Button>
      </header>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:gap-6">
        <aside aria-label="Selected key" className="max-lg:hidden lg:sticky lg:top-6 lg:order-2">
          {selected ? (
            detail(selected)
          ) : (
            <p className={cn(SECONDARY, "rounded-[18px] bg-[var(--stage)] px-5 py-8 text-center")}>
              Choose a key to see its activity.
            </p>
          )}
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="relative min-w-0 flex-1 basis-48 sm:max-w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 z-10 size-4 -translate-y-1/2 text-[var(--hui-color-foreground-base-secondary)]"
              />
              <Input
                type="search"
                placeholder="Search keys"
                aria-label="Search keys"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="ps-9"
              />
            </label>
            <Button
              variant={attention ? "accent" : "outline"}
              aria-pressed={attention}
              onClick={() => setAttention(!attention)}
            >
              <TriangleAlert aria-hidden="true" className={cn(!attention && "text-[var(--caution)]")} />
              Needs review
              <span className="tabular-nums">{flagged}</span>
            </Button>
          </div>
          {!visible.length && (
            <div className={cn(PANEL, "flex flex-col items-center gap-3 py-14")}>
              <p className="text-sm">{keys.length ? "No keys match this filter." : "No keys yet."}</p>
              {keys.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setAttention(false)
                    setQuery("")
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          )}
          {groups.map((group) =>
            group.keys.length === 0 ? null : (
              <Group count={group.keys.length} key={group.title} title={group.title}>
                {group.keys.map((key) => (
                  <KeyRow
                    detail={detail(key)}
                    fresh={freshId === key.id}
                    key={key.id}
                    onSelect={() => setSelectedId(key.id)}
                    selected={selected?.id === key.id}
                    value={key}
                  />
                ))}
              </Group>
            )
          )}
        </div>
      </div>

      <div aria-live="polite" className="pointer-events-none sticky bottom-5 z-10 mt-8 flex justify-center">
        {notice && (
          <p
            className="pointer-events-auto flex min-h-11 max-w-[440px] items-center gap-2.5 rounded-[14px] bg-[var(--raised)] px-4 py-2 text-[13px] leading-5 shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
            role="status"
          >
            <Check
              aria-hidden="true"
              className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]"
            />
            {notice}
          </p>
        )}
      </div>

      <Dialog onOpenChange={closeGuarded(() => setCreating(false))} open={creating}>
        <DialogPopup className={cn(TOKENS, "w-[480px] [--hui-density-control-height:40px]")}>
          <CreateKey
            currentUser={currentUser}
            guardRef={guard}
            existing={working.map((key) => key.name.toLowerCase())}
            onClose={() => setCreating(false)}
            onCreate={create}
          />
        </DialogPopup>
      </Dialog>

      <Dialog onOpenChange={closeGuarded(() => setRotating(null))} open={rotating !== null}>
        <DialogPopup className={cn(TOKENS, "w-[480px]")}>
          {rotating && (
            <RotateKey guardRef={guard} onClose={() => setRotating(null)} onRotate={rotate} value={rotating} />
          )}
        </DialogPopup>
      </Dialog>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open && !pending.current) setRevoking(null)
        }}
        open={revoking !== null}
      >
        <AlertDialogPopup className={cn(TOKENS, "w-[440px] [--hui-density-control-height:40px]")}>
          {revoking && <RevokeForm key={revoking.id} onConfirm={revoke} value={revoking} />}
        </AlertDialogPopup>
      </AlertDialog>
    </section>
  )
}

function Group({
  title,
  count,
  note,
  children,
}: {
  title: string
  count: number
  note?: string
  children: React.ReactNode
}) {
  const headingId = React.useId()
  return (
    <section aria-labelledby={headingId} className={cn(PANEL, "flex flex-col overflow-hidden")}>
      <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-4 py-3">
        <h3
          className="text-[15px] leading-6 font-medium tracking-[-0.01em]"
          data-slot="section-heading"
          id={headingId}
        >
          <span
            aria-hidden="true"
            className={cn(
              "me-2 inline-block size-2 rounded-full align-middle",
              title === "Live" ? "bg-emerald-500" : title === "Test" ? "bg-amber-500" : "bg-zinc-400"
            )}
          />
          {title}{" "}
          <span className="font-normal text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
            {count}
          </span>
        </h3>
        {note && <p className={cn(SECONDARY, "text-end max-sm:hidden")}>{note}</p>}
      </div>
      <ul className="divide-y divide-[var(--line)]">{children}</ul>
    </section>
  )
}

function ScopeChips({ scopes }: { scopes: Scope[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {SCOPES.filter((scope) => scopes.includes(scope.id)).map((scope) => (
        <span
          className={cn(
            "inline-flex h-5 items-center rounded-[6px] bg-[color-mix(in_oklch,var(--hui-color-foreground-base-primary)_6%,transparent)] px-1.5 text-[13px] leading-5",
            scope.id === "admin" ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]"
          )}
          key={scope.id}
        >
          {scope.label}
        </span>
      ))}
    </span>
  )
}

/** Fourteen days of requests as small bars. */
function Spark({ values, active }: { values: number[]; active: boolean }) {
  const max = Math.max(...values, 1)
  return (
    <svg aria-hidden="true" className="h-6 w-[90px] shrink-0" viewBox="0 0 90 24">
      {values.map((value, index) => {
        const h = value === 0 ? 1.5 : Math.max(3, (value / max) * 22)
        return (
          <rect
            fill={
              value === 0
                ? "var(--hui-color-border-base-secondary)"
                : active && index === values.length - 1
                  ? "var(--hui-color-background-accent-emphasis)"
                  : active
                    ? "color-mix(in oklch, var(--hui-color-background-accent-emphasis) 55%, transparent)"
                    : "var(--bar-fill)"
            }
            height={h}
            key={index}
            rx="1"
            width="4.5"
            x={index * 6.4}
            y={24 - h}
          />
        )
      })}
    </svg>
  )
}

function KeyRow({
  value: key,
  selected,
  fresh,
  onSelect,
  detail,
}: {
  value: ApiKey
  selected: boolean
  fresh: boolean
  onSelect: () => void
  detail: React.ReactNode
}) {
  const flag = concern(key)
  const count = total(key)
  return (
    <li className="relative">
      <div
        className={cn(
          "group relative cursor-pointer px-3 transition-colors sm:px-4",
          selected || fresh
            ? "bg-[var(--soft-blue)] shadow-[inset_3px_0_0_var(--ink-blue)]"
            : "hover:bg-[var(--neutral)]"
        )}
      >
        <div className="flex items-center gap-3.5 py-4">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-[11px] border border-[var(--line)] bg-[var(--surface)] max-sm:hidden",
              selected && "text-[var(--ink-blue)]"
            )}
          >
            <KeyRound className="size-[17px]" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <button
              aria-pressed={selected}
              className={cn(
                "w-fit max-w-full truncate rounded-[6px] text-start text-sm leading-5 font-medium tracking-[-0.006em] outline-none after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2",
                key.revoked && "text-[var(--hui-color-foreground-base-secondary)]"
              )}
              onClick={onSelect}
              type="button"
            >
              {key.name}
            </button>
            <p className={cn(SECONDARY, "flex flex-wrap items-center gap-x-2.5 gap-y-1")}>
              <code className="font-mono text-[13px]">{key.prefix}…</code>
              {key.revoked ? (
                <span>
                  Revoked {key.revoked.at} by {key.revoked.by.split(" ")[0]}
                </span>
              ) : (
                <ScopeChips scopes={key.scopes} />
              )}
              {flag && <span className="text-[var(--caution)]">{flag}</span>}
            </p>
          </div>
          {!key.revoked && (
            <div className="relative flex shrink-0 items-center gap-4 max-sm:hidden">
              <Spark active={selected} values={key.activity} />
              <span className="flex w-28 flex-col items-end text-[13px] leading-5 tabular-nums">
                {count > 0 ? (
                  plural(count, "request")
                ) : (
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">No requests</span>
                )}
                <span className="truncate text-[var(--hui-color-foreground-base-secondary)]">
                  {key.lastUsed ?? "Never used"}
                </span>
              </span>
            </div>
          )}
        </div>
        {!key.revoked && (
          <div className="relative -mt-1 flex items-center gap-3 pb-4 sm:hidden">
            <Spark active={selected} values={key.activity} />
            <span className={cn(SECONDARY, "tabular-nums")}>
              {count > 0 ? `${plural(count, "request")}, ${key.lastUsed}` : "Never used"}
            </span>
          </div>
        )}
      </div>
      {selected && <div className="relative p-2 lg:hidden">{detail}</div>}
    </li>
  )
}

/** One key up close: its two weeks, what it can do, its last calls, and what you can do to it. */
function KeyDetail({
  value: key,
  onRotate,
  onRevoke,
}: {
  value: ApiKey
  onRotate: () => void
  onRevoke: () => void
}) {
  const headingId = React.useId()
  const [day, setDay] = React.useState<number | null>(null)
  const max = Math.max(...key.activity, 1)
  const count = total(key)
  const shown = day ?? null
  const flag = concern(key)

  return (
    <figure
      aria-labelledby={headingId}
      className="flex min-w-0 flex-col rounded-[16px] border border-[var(--line)] bg-[var(--neutral)] p-2 sm:p-3"
    >
      <figcaption className="flex items-center gap-3 ps-2 pe-1 pt-1 pb-3">
        <KeyRound aria-hidden="true" className="size-5 shrink-0 text-[var(--ink-blue)]" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm leading-5 font-medium" id={headingId}>
            {key.name}
          </span>
          <span className={cn(SECONDARY, "truncate")}>
            {key.environment === "live" ? "Live" : "Test"} ·{" "}
            <code className="font-mono text-[13px]">{key.prefix}…</code>
          </span>
        </div>
      </figcaption>

      <div className="flex min-w-0 flex-col gap-4 rounded-[12px] bg-[var(--raised)] p-3 shadow-[var(--card)] sm:p-4">
        <div className="flex flex-col gap-3">
          <p
            aria-live="polite"
            className="flex items-baseline justify-between gap-3 text-[13px] leading-5 tabular-nums"
          >
            {shown === null ? (
              <>
                <span>
                  <span className="text-[26px] leading-8 font-semibold tracking-tight">
                    {count.toLocaleString("en-GB")}
                  </span>{" "}
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">requests, 14 days</span>
                </span>
              </>
            ) : (
              <>
                <span>
                  <span className="text-[26px] leading-8 font-semibold tracking-tight">
                    {key.activity[shown].toLocaleString("en-GB")}
                  </span>{" "}
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">
                    {shown === 13 ? "today so far" : `on ${dayLabel(DAYS[shown])}`}
                  </span>
                </span>
              </>
            )}
          </p>
          <div
            aria-label={`Requests per day. Use the arrow keys to read each day.`}
            className="flex h-20 items-end justify-between gap-1 rounded-[6px] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4"
            onBlur={() => setDay(null)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault()
                const step = event.key === "ArrowRight" ? 1 : -1
                setDay((current) => Math.min(13, Math.max(0, (current ?? (step > 0 ? -1 : 14)) + step)))
              } else if (event.key === "Home") setDay(0)
              else if (event.key === "End") setDay(13)
            }}
            onPointerLeave={() => setDay(null)}
            role="group"
            tabIndex={0}
          >
            {key.activity.map((value, index) => (
              <span
                className="flex h-full flex-1 items-end justify-center"
                key={index}
                onPointerEnter={() => setDay(index)}
              >
                <span
                  className={cn(
                    "w-full max-w-3.5 rounded-t-[3px] rounded-b-[1px] motion-safe:transition-colors",
                    value === 0
                      ? "bg-[var(--hui-color-border-base-secondary)]"
                      : shown === index
                        ? "bg-[var(--hui-color-background-accent-emphasis)]"
                        : "bg-linear-to-t from-[#a5c3ff] to-[#477dff] dark:from-[#294d96] dark:to-[#699bff]"
                  )}
                  style={{ height: value === 0 ? 2 : `${Math.max(6, (value / max) * 100)}%` }}
                />
              </span>
            ))}
          </div>
          <div aria-hidden="true" className={cn(SECONDARY, "flex justify-between tabular-nums")}>
            <span>{dayLabel(DAYS[0], true)}</span>
            <span>Today</span>
          </div>
        </div>

        <dl className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 border-t-[0.5px] border-[var(--rule)] pt-4 text-[13px] leading-5">
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Scopes</dt>
          <dd className="flex flex-col gap-1.5">
            <ScopeChips scopes={key.scopes} />
          </dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Creator</dt>
          <dd className="flex min-w-0 items-center gap-2">
            <span className="truncate">
              {key.createdBy.split(" ")[0]}, {key.createdAt}
            </span>
          </dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">
            {key.revoked ? "Revoked" : "Expires"}
          </dt>
          <dd
            className={cn(
              key.expiresInDays != null && key.expiresInDays <= 30 && !key.revoked && "text-[var(--caution)]"
            )}
          >
            {key.revoked ? `${key.revoked.at} by ${key.revoked.by.split(" ")[0]}` : (key.expires ?? "Never")}
          </dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Last call</dt>
          <dd className="min-w-0">
            {key.lastUsed ?? "Never used"}
            {key.lastFrom && (
              <span className="block truncate text-[var(--hui-color-foreground-base-secondary)]">
                {key.lastFrom}
              </span>
            )}
          </dd>
        </dl>

        {key.calls && key.calls.length > 0 && (
          <div className="flex flex-col gap-1 border-t-[0.5px] border-[var(--rule)] pt-3.5">
            <p className={SECONDARY}>Recent calls</p>
            <ul className="flex flex-col">
              {key.calls.map((call, index) => (
                <li
                  className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-2 gap-y-0.5 py-1.5 font-mono text-[12px] leading-5"
                  key={index}
                >
                  <span className="font-medium">{call.method}</span>
                  <span
                    className={cn(
                      "shrink-0 tabular-nums",
                      call.status >= 400
                        ? "rounded-md bg-amber-500/10 px-1.5 text-amber-800 dark:text-amber-200"
                        : "rounded-md bg-emerald-500/10 px-1.5 text-emerald-800 dark:text-emerald-200"
                    )}
                  >
                    {call.status}
                  </span>
                  <span className="text-end font-sans text-[var(--hui-color-foreground-base-secondary)]">
                    {call.when}
                  </span>
                  <span className="col-span-full min-w-0 select-text [overflow-wrap:anywhere]">
                    {call.path.split("/").map((part, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && (
                          <>
                            <wbr />/
                          </>
                        )}
                        {part}
                      </React.Fragment>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {!key.revoked && (
        <div className="flex flex-wrap items-center gap-2 px-1 pt-3">
          <Button className="flex-1" onClick={onRotate} size="sm" variant="outline">
            <RotateCw aria-hidden="true" />
            Rotate
          </Button>
          <Button
            className="flex-1 text-[var(--hui-color-foreground-danger-primary)]"
            onClick={onRevoke}
            size="sm"
            variant="outline"
          >
            Revoke
          </Button>
        </div>
      )}
      {flag && !key.revoked && <p className={cn(SECONDARY, "px-2 pt-3 text-[var(--caution)]")}>{flag}</p>}
    </figure>
  )
}

/** The secret, once: copy it, or say you're leaving without it. */
function Reveal({
  secret,
  title,
  description,
  onClose,
  guardRef,
}: {
  secret: string
  title: string
  description: React.ReactNode
  onClose: () => void
  guardRef: React.MutableRefObject<(() => void) | null>
}) {
  const secretRef = React.useRef<HTMLElement>(null)
  const [copied, setCopied] = React.useState(false)
  const [leaving, setLeaving] = React.useState(false)
  const [manual, setManual] = React.useState(false)

  React.useEffect(() => {
    guardRef.current = copied ? null : () => setLeaving(true)
    return () => {
      guardRef.current = null
    }
  }, [copied, guardRef])

  const leave = () => {
    guardRef.current = null
    onClose()
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret)
      setCopied(true)
      setManual(false)
      setLeaving(false)
    } catch {
      const range = document.createRange()
      if (secretRef.current) {
        range.selectNodeContents(secretRef.current)
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
      }
      setManual(true)
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-4">
        <div
          className={cn(
            "flex flex-col gap-3 rounded-[12px] bg-[var(--wash)] p-3 ps-3.5 motion-safe:transition-shadow",
            copied &&
              "shadow-[inset_0_0_0_1px_var(--hui-color-border-success-emphasis,var(--hui-color-foreground-success-primary))]"
          )}
        >
          <code
            aria-label="Your new key"
            className="font-mono text-[13px] leading-5 break-all select-all"
            ref={secretRef}
          >
            {secret}
          </code>
          <div className="flex items-center justify-between gap-3">
            <span aria-live="polite" className={SECONDARY}>
              {copied ? (
                <span className="inline-flex items-center gap-1.5 text-[var(--hui-color-foreground-success-primary)]">
                  <Check aria-hidden="true" className="size-3.5" />
                  Copied to your clipboard
                </span>
              ) : manual ? (
                "Selected. Press ⌘C or Ctrl+C to copy."
              ) : (
                `${secret.length} characters`
              )}
            </span>
            <Button autoFocus onClick={() => void copy()} size="sm" variant={copied ? "outline" : "default"}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copied ? "Copy again" : "Copy key"}
            </Button>
          </div>
        </div>
        <p className="flex gap-2.5 text-[13px] leading-5">
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--caution)]" />
          <span>
            You won&apos;t see this again. Put it in your secrets manager now; afterwards Recto shows only{" "}
            <code className="font-mono text-[13px]">{secret.slice(0, 12)}…</code>
          </span>
        </p>
      </DialogBody>
      <DialogFooter className={cn(ACTIONS, leaving && "items-center")}>
        {leaving ? (
          <>
            <p className={cn(DANGER, "me-auto max-sm:w-full")} role="alert">
              Not copied. Once this closes the key is gone.
            </p>
            <Button onClick={leave} variant="ghost">
              Close anyway
            </Button>
            <Button onClick={() => void copy()}>Copy key</Button>
          </>
        ) : (
          <Button onClick={() => (copied ? leave() : setLeaving(true))} variant={copied ? "default" : "ghost"}>
            Done
          </Button>
        )}
      </DialogFooter>
    </>
  )
}

function CreateKey({
  onCreate,
  onClose,
  existing,
  currentUser,
  guardRef,
}: {
  guardRef: React.MutableRefObject<(() => void) | null>
  onCreate: (input: CreateInput) => Promise<string>
  onClose: () => void
  existing: string[]
  currentUser: string
}) {
  const id = React.useId()
  const [name, setName] = React.useState("")
  const [environment, setEnvironment] = React.useState<Environment>("live")
  const [scopes, setScopes] = React.useState<Scope[]>(["read"])
  const [expiry, setExpiry] = React.useState("90")
  const [tried, setTried] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [secret, setSecret] = React.useState<string | null>(null)

  const trimmed = name.trim()
  const nameProblem =
    trimmed === ""
      ? "Name the key after the tool that will use it."
      : existing.includes(trimmed.toLowerCase())
        ? "A working key already has this name."
        : null
  const scopeProblem = scopes.length === 0 ? "Choose at least one." : null
  const effective: Scope[] = scopes.includes("admin") ? ["read", "write", "admin"] : scopes

  if (secret) {
    return (
      <Reveal
        description={
          <>
            {trimmed}, {environment === "live" ? "live" : "test"}. {scopeWords(effective)}.
          </>
        }
        guardRef={guardRef}
        onClose={onClose}
        secret={secret}
        title="Copy your new key"
      />
    )
  }

  return (
    <form
      noValidate
      onSubmit={async (event) => {
        event.preventDefault()
        setTried(true)
        if (nameProblem || scopeProblem || busy) return
        setBusy(true)
        setFailed(false)
        try {
          const value = await onCreate({
            name: trimmed,
            environment,
            scopes: effective,
            expiresInDays: expiry === "never" ? null : Number(expiry),
          })
          setSecret(value)
        } catch {
          setFailed(true)
        } finally {
          setBusy(false)
        }
      }}
    >
      <DialogHeader>
        <DialogTitle>Create an API key</DialogTitle>
        <DialogDescription>
          It acts for Harrow Legal and is listed as made by {currentUser.split(" ")[0]}.
        </DialogDescription>
      </DialogHeader>
      <DialogBody inert={busy || undefined} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-[13px] leading-4 font-medium" htmlFor={`${id}-name`}>
            Name
          </label>
          <Input
            aria-describedby={tried && nameProblem ? `${id}-name-error` : `${id}-name-hint`}
            aria-invalid={tried && nameProblem ? true : undefined}
            autoComplete="off"
            autoFocus
            id={`${id}-name`}
            maxLength={40}
            onChange={(event) => setName(event.target.value)}
            placeholder="Contract sync"
            value={name}
          />
          {tried && nameProblem ? (
            <p className={DANGER} id={`${id}-name-error`}>
              {nameProblem}
            </p>
          ) : (
            <p className={SECONDARY} id={`${id}-name-hint`}>
              People see this name in the activity log.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] leading-4 font-medium" id={`${id}-env`}>
            Environment
          </span>
          <ToggleGroup
            aria-describedby={`${id}-env-hint`}
            aria-labelledby={`${id}-env`}
            className="w-full border-0 bg-[var(--wash)] shadow-none [&>*]:flex-1"
            onValueChange={(next: string[]) => {
              if (next[0]) setEnvironment(next[0] as Environment)
            }}
            value={[environment]}
          >
            <Toggle value="live">Live</Toggle>
            <Toggle value="test">Test</Toggle>
          </ToggleGroup>
          <p className={SECONDARY} id={`${id}-env-hint`}>
            {environment === "live"
              ? "Works on real documents. Starts with rk_live_."
              : "Works on the sandbox copy. Starts with rk_test_."}
          </p>
        </div>

        <fieldset
          aria-describedby={tried && scopeProblem ? `${id}-scope-error` : undefined}
          className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0"
        >
          <legend className="mb-3 p-0 text-[13px] leading-4 font-medium">What it can do</legend>
          {SCOPES.map((scope) => {
            const implied = scope.id !== "admin" && scopes.includes("admin")
            return (
              <label className="flex cursor-pointer items-start gap-3" key={scope.id}>
                <Checkbox
                  checked={effective.includes(scope.id)}
                  className="mt-0.5"
                  disabled={implied}
                  onCheckedChange={(checked) =>
                    setScopes((current) =>
                      checked ? [...current, scope.id] : current.filter((item) => item !== scope.id)
                    )
                  }
                />
                <span className="flex flex-col">
                  <span className="text-sm leading-5">{scope.label}</span>
                  <span className={SECONDARY}>{implied ? "Included with Admin." : scope.description}</span>
                </span>
              </label>
            )
          })}
          {tried && scopeProblem && (
            <p className={DANGER} id={`${id}-scope-error`}>
              {scopeProblem}
            </p>
          )}
        </fieldset>

        <div className="flex items-center justify-between gap-4 max-sm:flex-col max-sm:items-stretch">
          <div className="flex flex-col">
            <span className="text-[13px] leading-5 font-medium" id={`${id}-expiry`}>
              Expires
            </span>
            <span className={SECONDARY}>
              {expiry === "never"
                ? "Works until someone revokes it."
                : `Stops on ${EXPIRY.find((option) => option.value === expiry)?.date}.`}
            </span>
          </div>
          <Select
            items={EXPIRY}
            onValueChange={(next) => {
              if (typeof next === "string") setExpiry(next)
            }}
            value={expiry}
          >
            <SelectTrigger aria-labelledby={`${id}-expiry`} className="w-40 max-sm:w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {EXPIRY.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
      </DialogBody>
      {failed && (
        <p role="alert" className="px-6 pb-3 text-sm text-[var(--hui-color-foreground-danger-primary)]">
          Couldn’t create the key. Check the details and try again.
        </p>
      )}
      <DialogFooter className={ACTIONS}>
        <DialogClose render={<Button disabled={busy} variant="ghost" />}>Cancel</DialogClose>
        <Button aria-busy={busy || undefined} disabled={busy} type="submit">
          {busy && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
          Create key
        </Button>
      </DialogFooter>
    </form>
  )
}

function RotateKey({
  value: key,
  onRotate,
  onClose,
  guardRef,
}: {
  guardRef: React.MutableRefObject<(() => void) | null>
  value: ApiKey
  onRotate: (key: ApiKey, overlap: number) => Promise<string>
  onClose: () => void
}) {
  const id = React.useId()
  const [overlap, setOverlap] = React.useState("24")
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [secret, setSecret] = React.useState<string | null>(null)
  const option = OVERLAP.find((item) => item.value === overlap)

  if (secret) {
    return (
      <Reveal
        description={
          option?.until
            ? `The old secret, ${key.prefix}…, keeps working until ${option.until}. Swap it in before then.`
            : `The old secret stopped working just now.`
        }
        guardRef={guardRef}
        onClose={onClose}
        secret={secret}
        title={`New secret for ${key.name}`}
      />
    )
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        if (busy) return
        setBusy(true)
        setFailed(false)
        try {
          setSecret(await onRotate(key, Number(overlap)))
        } catch {
          setFailed(true)
        } finally {
          setBusy(false)
        }
      }}
    >
      <DialogHeader>
        <DialogTitle>Rotate {key.name}</DialogTitle>
        <DialogDescription>
          Recto makes a new secret with the same name and scopes. Give your tools time to switch.
        </DialogDescription>
      </DialogHeader>
      <DialogBody inert={busy || undefined} className="flex flex-col gap-2">
        <span className="text-[13px] leading-4 font-medium" id={`${id}-overlap`}>
          The old secret keeps working for
        </span>
        <ToggleGroup
          aria-labelledby={`${id}-overlap`}
          className="w-full border-0 bg-[var(--wash)] shadow-none [&>*]:flex-1 [&>*]:px-1"
          onValueChange={(next: string[]) => {
            if (next[0]) setOverlap(next[0])
          }}
          value={[overlap]}
        >
          {OVERLAP.map((item) => (
            <Toggle key={item.value} value={item.value}>
              {item.label}
            </Toggle>
          ))}
        </ToggleGroup>
        <p className={cn(SECONDARY, option?.until ? undefined : "text-[var(--caution)]")}>
          {option?.until
            ? `Until ${option.until}. Both secrets work in the meantime.`
            : `Anything still using ${key.prefix}… fails at once.`}
        </p>
      </DialogBody>
      {failed && (
        <p role="alert" className="px-6 pb-3 text-sm text-[var(--hui-color-foreground-danger-primary)]">
          Couldn’t rotate the key. Check the details and try again.
        </p>
      )}
      <DialogFooter className={ACTIONS}>
        <DialogClose render={<Button disabled={busy} variant="ghost" />}>Cancel</DialogClose>
        <Button aria-busy={busy || undefined} disabled={busy} type="submit">
          {busy && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
          Rotate key
        </Button>
      </DialogFooter>
    </form>
  )
}

function RevokeForm({ value: key, onConfirm }: { value: ApiKey; onConfirm: (key: ApiKey) => Promise<void> }) {
  const id = React.useId()
  const [typed, setTyped] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const matches = typed.trim() === key.name
  const count = total(key)

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        if (!matches || busy) return
        setBusy(true)
        setFailed(false)
        try {
          await onConfirm(key)
        } catch {
          setFailed(true)
        } finally {
          setBusy(false)
        }
      }}
    >
      <AlertDialogHeader>
        <AlertDialogTitle>Revoke {key.name}?</AlertDialogTitle>
        <AlertDialogDescription>
          Anything using <code className="font-mono text-[13px]">{key.prefix}…</code> stops working at once. You
          can&apos;t undo this.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogBody inert={busy || undefined} className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-[12px] bg-[var(--wash)] px-3.5 py-3">
          <Spark active={false} values={key.activity} />
          <p className="min-w-0 text-[13px] leading-5 tabular-nums">
            {count > 0 ? `${plural(count, "request")} in 14 days` : "No requests in 14 days"}
            <span className="block text-[var(--hui-color-foreground-base-secondary)]">
              {key.lastUsed ? `Last used ${key.lastUsed.toLowerCase()}` : "Never used"}
            </span>
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-[13px] leading-5 font-medium" htmlFor={`${id}-confirm`}>
            Type <span className="font-mono">{key.name}</span> to confirm
          </label>
          <Input
            autoComplete="off"
            autoFocus
            id={`${id}-confirm`}
            onChange={(event) => setTyped(event.target.value)}
            placeholder={key.name}
            spellCheck={false}
            value={typed}
          />
        </div>
      </AlertDialogBody>
      {failed && (
        <p role="alert" className="px-6 pb-3 text-sm text-[var(--hui-color-foreground-danger-primary)]">
          Couldn’t revoke the key. Check the details and try again.
        </p>
      )}
      <AlertDialogFooter className={ACTIONS}>
        <AlertDialogClose render={<Button disabled={busy} variant="ghost" />}>Keep key</AlertDialogClose>
        <Button aria-busy={busy || undefined} disabled={!matches || busy} type="submit" variant="destructive">
          {busy && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
          Revoke key
        </Button>
      </AlertDialogFooter>
    </form>
  )
}

export type { SettingsApiKeysProps, ApiKey, ApiCall, Scope, Environment, CreateInput }
