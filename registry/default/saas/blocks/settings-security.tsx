"use client"

import * as React from "react"
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Laptop,
  LoaderCircle,
  Monitor,
  Smartphone,
} from "honestui/icons"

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
import { OTPField } from "@/registry/default/ui/otp-field"
import { Switch } from "@/registry/default/ui/switch"

interface Passkey {
  id: string
  name: string
  added: string
  /** Null when it has not been used yet. */
  lastUsed: string | null
}

interface Session {
  id: string
  device: string
  kind: "laptop" | "phone" | "desktop"
  location: string
  /** Plain words, such as "2 hours ago" or "Active now". */
  lastActive: string
  /** Days since this device was last seen. Two weeks or more reads as stale. */
  idleDays?: number
  /** Days ago this device signed in or was used, for the 30-day strip. Defaults to its last day seen. */
  seen?: number[]
  current?: boolean
}

const PASSKEYS: Passkey[] = [
  { id: "pk-mbp", name: "MacBook Pro, Touch ID", added: "12 Mar 2026", lastUsed: "Today" },
  { id: "pk-yubi", name: "YubiKey 5C", added: "4 Aug 2026", lastUsed: "3 weeks ago" },
]

const SESSIONS: Session[] = [
  {
    id: "s-chrome",
    device: "Chrome on macOS",
    kind: "laptop",
    location: "Lisbon, Portugal",
    lastActive: "Active now",
    idleDays: 0,
    seen: [0, 1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 28, 29],
    current: true,
  },
  {
    id: "s-iphone",
    device: "Recto for iPhone",
    kind: "phone",
    location: "Lisbon, Portugal",
    lastActive: "2 hours ago",
    idleDays: 0,
    seen: [0, 1, 2, 3, 5, 6, 8, 9, 12, 13, 15, 16, 19, 20, 22, 26, 27, 29],
  },
  {
    id: "s-windows",
    device: "Edge on Windows",
    kind: "desktop",
    location: "Porto, Portugal",
    lastActive: "yesterday",
    idleDays: 1,
    seen: [1, 8, 15, 22, 29],
  },
  { id: "s-ipad", device: "Safari on iPad", kind: "phone", location: "Madrid, Spain", lastActive: "Thursday", idleDays: 4, seen: [4, 5, 18, 19] },
  {
    id: "s-firefox",
    device: "Firefox on Ubuntu",
    kind: "laptop",
    location: "Berlin, Germany",
    lastActive: "23 days ago",
    idleDays: 23,
    seen: [23, 24, 25, 27],
  },
]

const RECOVERY_CODES = [
  "4f9k-2m7p", "h3xq-8vtn", "r6dw-1cja", "p0zs-5ken", "m8bv-3qyl",
  "t2gh-9wur", "c7ne-6pxd", "w5lj-0fio", "k1ya-4rsm", "e9tu-7bhv",
]

const SETUP_KEY = "JBSW Y3DP EHPK 3PXP"
const STALE_DAYS = 14

/** Surfaces for the posture panel, dialogs and the status bar, in both themes. */
const TOKENS =
  "[--wash:var(--hui-color-background-neutral-primary)] [--stage:var(--hui-color-background-neutral-primary)] [--raised:var(--hui-color-background-base-primary)] [--inset:var(--hui-color-background-neutral-primary)] [--rule:var(--hui-color-border-base-primary)] [--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] dark:[--stage:var(--hui-color-background-base-secondary)] dark:[--inset:var(--hui-color-background-neutral-secondary)] dark:[--raised:var(--hui-color-background-neutral-primary)] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)]"
const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const ACTIONS = "max-sm:[&>*]:w-full"

const SEEN_DAYS = 30

/**
 * Thirty days of a device, oldest on the left: a tick for every day it was
 * used. A device that went quiet shows the gap that made it stale.
 */
function SeenStrip({ session, stale }: { session: Session; stale: boolean }) {
  const seen = new Set(session.seen ?? [session.idleDays ?? 0])
  const used = [...seen].filter((day) => day < SEEN_DAYS).length
  return (
    <span className="relative flex w-[152px] shrink-0 items-center gap-[2px] max-sm:hidden">
      {Array.from({ length: SEEN_DAYS }, (_, index) => {
        const day = SEEN_DAYS - 1 - index
        const on = seen.has(day)
        return (
          <span
            aria-hidden="true"
            className={cn(
              "flex-1 rounded-full",
              on
                ? stale
                  ? "bg-[var(--caution)]"
                  : session.current
                    ? "bg-[var(--hui-color-foreground-base-primary)]"
                    : "bg-[var(--hui-color-foreground-base-secondary)]"
                : "bg-[var(--hui-color-border-base-primary)]",
              on ? "h-3" : "h-[3px]",
              stale && !on && day < (session.idleDays ?? 0) && "bg-[color-mix(in_oklch,var(--caution)_35%,transparent)]",
            )}
            key={day}
          />
        )
      })}
      <span className="sr-only">
        Used on {plural(used, "day")} of the last {SEEN_DAYS}
      </span>
    </span>
  )
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

type CheckId = "two-step" | "passkeys" | "recovery" | "devices"

interface SettingsSecurityProps {
  passkeys?: Passkey[]
  sessions?: Session[]
  /** Whether two-step sign-in starts on. */
  defaultTwoStep?: boolean
  workspaceName?: string
  /** Who takes over your documents if you leave or delete your account. */
  successor?: string
  /** How many documents you own, and how many are waiting on you, for the leave and delete warnings. */
  documentsOwned?: number
  documentsWaiting?: number
  /** Checks a code from the authenticator app. The example accepts any code but 000000. */
  onVerifyCode?: (code: string) => Promise<boolean> | boolean
  /** Registers a passkey with the browser. Return its name, or null if the person cancelled. */
  onAddPasskey?: () => Promise<string | null> | string | null
  onSignOut?: (sessionIds: string[]) => Promise<void> | void
  onLeaveWorkspace?: () => Promise<void> | void
  onDeleteAccount?: () => Promise<void> | void
  className?: string
}

export function SettingsSecurity({
  passkeys: initialPasskeys = PASSKEYS,
  sessions: initialSessions = SESSIONS,
  defaultTwoStep = false,
  workspaceName = "Harrow Legal",
  successor = "Lena Fischer",
  documentsOwned = 34,
  documentsWaiting = 3,
  onVerifyCode,
  onAddPasskey,
  onSignOut,
  onLeaveWorkspace,
  onDeleteAccount,
  className,
}: SettingsSecurityProps) {
  const titleId = React.useId()
  const id = React.useId()
  const [twoStep, setTwoStep] = React.useState(defaultTwoStep)
  const [codesSaved, setCodesSaved] = React.useState(defaultTwoStep)
  const [settingUp, setSettingUp] = React.useState(false)
  const [viewingCodes, setViewingCodes] = React.useState(false)
  const [turningOff, setTurningOff] = React.useState(false)
  const [passkeys, setPasskeys] = React.useState(initialPasskeys)
  const [addingPasskey, setAddingPasskey] = React.useState(false)
  const [sessions, setSessions] = React.useState(initialSessions)
  const [confirmOthers, setConfirmOthers] = React.useState(false)
  const [signingOut, setSigningOut] = React.useState<string[]>([])
  const [actionError, setActionError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)
  const [finished, setFinished] = React.useState<{ leave?: boolean; delete?: boolean }>({})

  React.useEffect(() => {
    if (!notice && !actionError) return
    const timer = window.setTimeout(() => {
      setNotice(null)
      setActionError(null)
    }, actionError ? 8000 : 4000)
    return () => window.clearTimeout(timer)
  }, [notice, actionError])

  const others = sessions.filter((session) => !session.current)
  const stale = others.filter((session) => (session.idleDays ?? 0) >= STALE_DAYS)

  const signOut = async (ids: string[]) => {
    if (!ids.length || signingOut.length) return
    setActionError(null)
    setSigningOut(ids)
    try {
      if (onSignOut) await onSignOut(ids)
      else await new Promise((resolve) => window.setTimeout(resolve, 600))
    } catch {
      setActionError("Couldn’t sign out those devices. Try again.")
      return
    } finally {
      setSigningOut([])
    }
    const names = sessions.filter((session) => ids.includes(session.id)).map((session) => session.device)
    setSessions((current) => current.filter((session) => !ids.includes(session.id)))
    setNotice(ids.length === 1 ? `Signed out of ${names[0]}.` : `Signed out of ${plural(ids.length, "device")}.`)
  }

  const addPasskey = async () => {
    if (addingPasskey) return
    setActionError(null)
    setAddingPasskey(true)
    let name: string | null
    try {
      name = onAddPasskey
        ? await onAddPasskey()
        : await new Promise<string>((resolve) => window.setTimeout(() => resolve("iPhone 16, Face ID"), 1400))
    } catch {
      setActionError("Couldn’t add that passkey. Try again.")
      return
    } finally {
      setAddingPasskey(false)
    }
    if (!name) return
    setPasskeys((current) => [...current, { id: `pk-${Date.now()}`, name, added: "Today", lastUsed: null }])
    setNotice(`Passkey added: ${name}.`)
  }

  const checks: { id: CheckId; label: string; ok: boolean; detail: string; waits?: boolean }[] = [
    {
      id: "two-step",
      label: "Two-step sign-in",
      ok: twoStep,
      detail: twoStep ? "On, with an authenticator app" : "Off. A password alone gets in.",
    },
    {
      id: "passkeys",
      label: "Passkeys",
      ok: passkeys.length > 0,
      detail: passkeys.length > 0 ? `${plural(passkeys.length, "passkey")}, used ${passkeys[0].lastUsed?.toLowerCase() ?? "not yet"}` : "None yet",
    },
    {
      id: "recovery",
      label: "Recovery codes",
      ok: twoStep && codesSaved,
      waits: !twoStep,
      detail: !twoStep ? "Come with two-step sign-in" : codesSaved ? "Saved, 10 left" : "Not saved yet",
    },
    {
      id: "devices",
      label: "Devices",
      ok: stale.length === 0,
      detail:
        stale.length === 0
          ? `${plural(sessions.length, "device")}, all seen lately`
          : `${stale[0].device} unseen for ${stale[0].idleDays} days`,
    },
  ]
  const protectedCount = checks.filter((check) => check.ok).length

  const next: { title: string; body: string; action: string; run: () => void; busy?: boolean } | null = !twoStep
    ? {
        title: "Turn on two-step sign-in",
        body: "Anyone with your password can sign in as you today. It takes a minute with an authenticator app.",
        action: "Set up two-step sign-in",
        run: () => setSettingUp(true),
      }
    : !codesSaved
      ? {
          title: "Save your recovery codes",
          body: "If you lose your phone, they're the only way back in without an admin.",
          action: "Show recovery codes",
          run: () => setViewingCodes(true),
        }
      : stale.length > 0
        ? {
            title: `Sign out of ${stale[0].device}`,
            body: `It was last seen in ${stale[0].location.split(",")[0]} ${stale[0].lastActive}. If it isn't yours any more, close it.`,
            action: "Sign out of it",
            run: () => void signOut([stale[0].id]),
            busy: signingOut.length > 0,
          }
        : passkeys.length === 0
          ? {
              title: "Add a passkey",
              body: "Sign in with your fingerprint or face instead of typing a password.",
              action: "Add passkey",
              run: () => void addPasskey(),
              busy: addingPasskey,
            }
          : null

  const jump = (check: CheckId) => {
    const target = document.getElementById(`${id}-${check}`)
    target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" })
    target?.focus({ preventScroll: true })
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        TOKENS,
        "mx-auto w-full max-w-[72rem] px-5 pt-8 pb-10 text-[var(--hui-color-foreground-base-primary)] sm:px-6 lg:px-10 lg:pt-14",
        className,
      )}
    >
      <header className="flex flex-col gap-1">
        <h2 className="text-[26px] leading-8 font-medium tracking-[-0.022em]" data-slot="page-title" id={titleId}>
          Security
        </h2>
        <p className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
          How you sign in to Recto, where you&apos;re signed in now, and the steps you can&apos;t take back.
        </p>
      </header>

      <div className="mt-8 grid items-start gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-14">
        <Posture checks={checks} count={protectedCount} next={next} onJump={jump} />

        <div className="flex min-w-0 flex-col gap-12">
          <Group title="Signing in">
            <Row
              control={
                twoStep ? (
                  <Switch
                    aria-labelledby={`${id}-two-step-label`}
                    checked
                    id={`${id}-two-step`}
                    onCheckedChange={(on) => {
                      if (!on) setTurningOff(true)
                    }}
                  />
                ) : (
                  <Button id={`${id}-two-step`} onClick={() => setSettingUp(true)} size="sm" variant="outline">
                    Set up
                  </Button>
                )
              }
              description={
                twoStep
                  ? "On. Signing in asks for a code from your authenticator app."
                  : "A six-digit code from your phone, asked for after your password."
              }
              inline
              label="Two-step sign-in"
              labelId={`${id}-two-step-label`}
            />
            <Row
              control={
                <Button
                  disabled={!twoStep}
                  id={`${id}-recovery`}
                  onClick={() => setViewingCodes(true)}
                  size="sm"
                  variant="outline"
                >
                  {codesSaved ? "Show codes" : "Save codes"}
                </Button>
              }
              description={
                !twoStep
                  ? "Ten single-use codes, made when you turn on two-step sign-in."
                  : codesSaved
                    ? "10 of 10 left. Each signs you in once if you lose your phone."
                    : "Not saved yet. Download or copy them somewhere apart from your phone."
              }
              inline
              label="Recovery codes"
            />
            <Row
              control={
                <Button
                  aria-busy={addingPasskey || undefined}
                  disabled={addingPasskey}
                  id={`${id}-passkeys`}
                  onClick={() => void addPasskey()}
                  size="sm"
                  variant="outline"
                >
                  {addingPasskey && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
                  {addingPasskey ? "Waiting for your device" : "Add passkey"}
                </Button>
              }
              description="Sign in with your fingerprint, face, or a security key instead of a password."
              inline
              label="Passkeys"
            >
              {passkeys.length > 0 && (
                <ul className="mt-3 flex flex-col">
                  {passkeys.map((passkey) => (
                    <li
                      className="group relative flex items-center gap-3 py-2.5 before:pointer-events-none before:absolute before:-inset-x-3 before:inset-y-0.5 before:rounded-[12px] before:bg-[var(--wash)] before:opacity-0 motion-safe:before:transition-opacity hover:before:opacity-100 [&>*]:relative"
                      key={passkey.id}
                    >
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="truncate text-sm leading-5">{passkey.name}</p>
                        <p className={cn(SECONDARY, "truncate")}>
                          Added {passkey.added}
                          {passkey.lastUsed ? `, used ${passkey.lastUsed.toLowerCase()}` : ", not used yet"}
                        </p>
                      </div>
                      <RemovePasskey
                        last={passkeys.length === 1 && !twoStep}
                        onRemove={() => {
                          setPasskeys((current) => current.filter((item) => item.id !== passkey.id))
                          setNotice(`Removed ${passkey.name}.`)
                        }}
                        value={passkey}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </Row>
          </Group>

          <Group title="Where you're signed in">
            <Row
              control={
                <Button
                  disabled={others.length === 0 || signingOut.length > 0}
                  id={`${id}-devices`}
                  onClick={() => setConfirmOthers(true)}
                  size="sm"
                  variant="outline"
                >
                  Sign out of the others
                </Button>
              }
              description={
                others.length === 0
                  ? "Only this device. Everywhere else is signed out."
                  : `This device and ${plural(others.length, "other")}. Sign out of any you don't recognise.`
              }
              label={plural(sessions.length, "device")}
            >
              <p aria-hidden="true" className={cn(SECONDARY, "mt-4 -mb-1 flex justify-end pe-[84px] text-[12px] max-sm:hidden")}>
                <span className="flex w-[152px] justify-between">
                  <span>30 days ago</span>
                  <span>Today</span>
                </span>
              </p>
              <ul className="mt-3 flex flex-col">
                {sessions.map((session) => {
                  const Icon = session.kind === "phone" ? Smartphone : session.kind === "desktop" ? Monitor : Laptop
                  const old = (session.idleDays ?? 0) >= STALE_DAYS
                  const busy = signingOut.includes(session.id)
                  return (
                    <li
                      className={cn(
                        "group relative flex items-center gap-3 py-2.5 before:pointer-events-none before:absolute before:-inset-x-3 before:inset-y-0.5 before:rounded-[12px] before:bg-[var(--wash)] before:opacity-0 motion-safe:before:transition-opacity hover:before:opacity-100",
                        busy && "opacity-55",
                      )}
                      key={session.id}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "relative flex size-8 shrink-0 items-center justify-center rounded-[8px]",
                          session.current
                            ? "bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary)]"
                            : "bg-[var(--wash)] text-[var(--hui-color-foreground-base-secondary)] group-hover:bg-[var(--raised)]",
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <div className="relative flex min-w-0 flex-1 flex-col">
                        <p className="flex flex-wrap items-center gap-x-2 text-sm leading-5">
                          <span className="truncate">{session.device}</span>
                          {session.current && (
                            <span className="text-[13px] leading-5 text-[var(--hui-color-foreground-accent-primary)]">
                              This device
                            </span>
                          )}
                        </p>
                        <p className={cn(SECONDARY, "tabular-nums")}>
                          {session.location.split(",")[0]}
                          <span className="max-sm:hidden">{session.location.slice(session.location.split(",")[0].length)}</span> ·{" "}
                          <span className={cn(old && "text-[var(--caution)]")}>
                            {session.lastActive === "Active now" ? "Active now" : `Last seen ${session.lastActive}`}
                          </span>
                        </p>
                      </div>
                      <SeenStrip session={session} stale={old} />
                      <span className="relative flex w-[72px] shrink-0 justify-end max-sm:w-auto">
                        {!session.current && (
                          <Button
                            aria-busy={busy || undefined}
                            aria-label={`Sign out of ${session.device} in ${session.location}`}
                            className="relative"
                            disabled={signingOut.length > 0}
                            onClick={() => void signOut([session.id])}
                            size="sm"
                            variant="link"
                          >
                            {busy ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : "Sign out"}
                          </Button>
                        )}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Row>
          </Group>

          <Group title="Leave or delete">
            <DangerRow
              action="Leave workspace"
              confirmWord="leave"
              consequences={[
                `You lose access to ${workspaceName}'s documents right away.`,
                `The ${plural(documentsWaiting, "approval")} waiting on you go to ${successor.split(" ")[0]}.`,
                "An admin can invite you back. Your history stays.",
              ]}
              description={
                finished.leave
                  ? `You've left ${workspaceName}.`
                  : `Your ${documentsOwned} documents stay in ${workspaceName}, owned by ${successor.split(" ")[0]}.`
              }
              done={finished.leave === true}
              onConfirm={async () => {
                await onLeaveWorkspace?.()
                setFinished((current) => ({ ...current, leave: true }))
                setNotice(`You've left ${workspaceName}.`)
              }}
              title={`Leave ${workspaceName}`}
            />
            <DangerRow
              action="Delete account"
              confirmWord="delete"
              consequences={[
                `Your profile, ${plural(passkeys.length, "passkey")}, and sign-in are removed from every workspace.`,
                `Documents you own move to ${successor.split(" ")[0]}; your approvals stay on the record.`,
                "This can't be undone, by you or by us.",
              ]}
              description={
                finished.delete
                  ? "Your account is scheduled for deletion. We emailed you a copy of your data."
                  : "Removes you from Recto everywhere. Approvals you gave stay on the record."
              }
              done={finished.delete === true}
              onConfirm={async () => {
                await onDeleteAccount?.()
                setFinished((current) => ({ ...current, delete: true }))
                setNotice("Your account is scheduled for deletion.")
              }}
              title="Delete your account"
            />
          </Group>
        </div>
      </div>

      <div aria-live="polite" className="pointer-events-none sticky bottom-5 z-10 mt-8 flex justify-center">
        {actionError ? (
          <p role="alert" className="max-w-[440px] rounded-[14px] bg-[var(--raised)] px-4 py-3 text-sm text-[var(--hui-color-foreground-danger-primary)] shadow-[var(--float)]">
            {actionError}
          </p>
        ) : notice && (
          <p
            className="pointer-events-auto flex min-h-11 max-w-[440px] items-center gap-2.5 rounded-[14px] bg-[var(--raised)] px-4 py-2 text-[13px] leading-5 shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
            role="status"
          >
            <Check aria-hidden="true" className="size-4 shrink-0 text-[var(--hui-color-foreground-success-primary)]" />
            {notice}
          </p>
        )}
      </div>

      <Dialog onOpenChange={setSettingUp} open={settingUp}>
        <DialogPopup className={cn(TOKENS, "w-[480px] [--hui-density-control-height:40px]")}>
          <TwoStepContent
            onCodesSaved={() => setCodesSaved(true)}
            onDone={() => {
              setTwoStep(true)
              setNotice("Two-step sign-in is on.")
            }}
            onVerifyCode={onVerifyCode}
          />
        </DialogPopup>
      </Dialog>

      <Dialog onOpenChange={setViewingCodes} open={viewingCodes}>
        <DialogPopup className={cn(TOKENS, "w-[440px]")}>
          <DialogHeader>
            <DialogTitle>Recovery codes</DialogTitle>
            <DialogDescription>Each signs you in once if you lose your phone. Keep them apart from it.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <RecoveryCodes onSaved={() => setCodesSaved(true)} />
          </DialogBody>
          <DialogFooter className={ACTIONS}>
            <DialogClose render={<Button />}>Done</DialogClose>
          </DialogFooter>
        </DialogPopup>
      </Dialog>

      <AlertDialog onOpenChange={setTurningOff} open={turningOff}>
        <AlertDialogPopup className={TOKENS}>
          <AlertDialogHeader>
            <AlertDialogTitle>Turn off two-step sign-in?</AlertDialogTitle>
            <AlertDialogDescription>
              Your password alone will sign you in again, and your recovery codes stop working.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className={ACTIONS}>
            <AlertDialogClose render={<Button variant="ghost" />}>Keep it on</AlertDialogClose>
            <AlertDialogClose
              onClick={() => {
                setTwoStep(false)
                setCodesSaved(false)
                setNotice("Two-step sign-in is off.")
              }}
              render={<Button variant="destructive" />}
            >
              Turn off
            </AlertDialogClose>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>

      <AlertDialog onOpenChange={setConfirmOthers} open={confirmOthers}>
        <AlertDialogPopup className={TOKENS}>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out of {plural(others.length, "other device")}?</AlertDialogTitle>
            <AlertDialogDescription>They&apos;ll need your password{twoStep ? " and a code" : ""} to get back in. This device stays signed in.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogBody>
            <ul className="flex flex-col gap-1 rounded-[12px] bg-[var(--wash)] px-3.5 py-2.5">
              {others.map((session) => (
                <li className="flex items-baseline justify-between gap-3 text-[13px] leading-6" key={session.id}>
                  <span className="truncate">{session.device}</span>
                  <span className="shrink-0 text-[var(--hui-color-foreground-base-secondary)]">{session.location.split(",")[0]}</span>
                </li>
              ))}
            </ul>
          </AlertDialogBody>
          <AlertDialogFooter className={ACTIONS}>
            <AlertDialogClose render={<Button variant="ghost" />}>Cancel</AlertDialogClose>
            <AlertDialogClose onClick={() => void signOut(others.map((session) => session.id))} render={<Button />}>
              Sign out of {others.length === 1 ? "it" : `all ${others.length}`}
            </AlertDialogClose>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </section>
  )
}

/** What's protected and what isn't, with the one thing worth doing next. */
function Posture({
  checks,
  count,
  next,
  onJump,
}: {
  checks: { id: CheckId; label: string; ok: boolean; detail: string; waits?: boolean }[]
  count: number
  next: { title: string; body: string; action: string; run: () => void; busy?: boolean } | null
  onJump: (check: CheckId) => void
}) {
  const headingId = React.useId()
  const verdict = count === checks.length ? "Well protected" : count === checks.length - 1 ? "Mostly protected" : "Needs work"
  return (
    <figure aria-labelledby={headingId} className="rounded-[18px] bg-[var(--stage)] p-3 lg:sticky lg:top-6 lg:order-2">
      <figcaption className="ps-2 pe-0.5 pb-2.5 text-[13px] leading-5 font-medium" id={headingId}>
        How your account is protected
      </figcaption>
      <div className="flex flex-col rounded-[12px] bg-[var(--raised)] p-4 shadow-[var(--card)]">
        <div aria-live="polite" className="flex items-baseline justify-between gap-3">
          <p className="text-[20px] leading-7 font-medium tracking-[-0.015em]">
            {verdict}
            <span className="sr-only">
              , {count} of {checks.length}
            </span>
          </p>
        </div>
        <div aria-hidden="true" className="mt-3 flex gap-1">
          {checks.map((check, index) => (
            <span
              className={cn(
                "h-1.5 flex-1 rounded-full motion-safe:transition-colors motion-safe:duration-300",
                index < count ? "bg-[var(--hui-color-foreground-base-primary)]" : "bg-[var(--inset)]",
              )}
              key={check.id}
            />
          ))}
        </div>
        <ul className="mt-4 -mx-2 flex flex-col">
          {checks.map((check) => (
            <li key={check.id}>
              <button
                className="group flex w-full items-start gap-3 rounded-[8px] px-2 py-2 text-start outline-none hover:bg-[var(--inset)] focus-visible:[outline:var(--hui-focus-ring)]"
                onClick={() => onJump(check.id)}
                type="button"
              >
                <Mark ok={check.ok} waits={check.waits} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[13px] leading-5 font-medium">
                    {check.label}
                    <span className="sr-only">{check.ok ? ", protected" : ", needs attention"}</span>
                  </span>
                  <span className={cn(SECONDARY, !check.ok && !check.waits && "text-[var(--caution)]")}>{check.detail}</span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="mt-0.5 size-3.5 shrink-0 text-[var(--hui-color-foreground-base-secondary)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div aria-live="polite" className="flex flex-col gap-1 px-2 pt-4 pb-1.5">
        {next ? (
          <>
            <p className="text-[13px] leading-5 font-medium">Next: {next.title.charAt(0).toLowerCase() + next.title.slice(1)}</p>
            <p className={cn(SECONDARY, "text-pretty")}>{next.body}</p>
            <Button
              aria-busy={next.busy || undefined}
              className="mt-3 w-full"
              disabled={next.busy}
              onClick={next.run}
            >
              {next.busy && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
              {next.action}
            </Button>
          </>
        ) : (
          <>
            <p className="text-[13px] leading-5 font-medium">Nothing to do</p>
            <p className={SECONDARY}>Everything that protects your account is on. We&apos;ll say here if that changes.</p>
          </>
        )}
      </div>
    </figure>
  )
}

/** Protected is a filled check; not yet is a dashed ring, like a draft. */
function Mark({ ok, waits = false, className }: { ok: boolean; waits?: boolean; className?: string }) {
  return ok ? (
    <svg aria-hidden="true" className={cn("mt-[3px] size-3.5 shrink-0", className)} fill="none" viewBox="0 0 14 14">
      <circle cx="7" cy="7" r="6.5" fill="var(--hui-color-background-success-emphasis)" />
      <path
        d="m4.4 7.2 1.8 1.8 3.5-3.7"
        stroke="var(--hui-color-foreground-success-emphasis)"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  ) : (
    <svg aria-hidden="true" className={cn("mt-[3px] size-3.5 shrink-0", className)} fill="none" viewBox="0 0 14 14">
      <circle
        cx="7"
        cy="7"
        r="5.75"
        stroke={waits ? "var(--hui-color-foreground-base-secondary)" : "var(--caution)"}
        strokeDasharray="2.2 1.8"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function RemovePasskey({ value, last, onRemove }: { value: Passkey; last: boolean; onRemove: () => void }) {
  const [open, setOpen] = React.useState(false)
  return (
    <AlertDialog onOpenChange={setOpen} open={open}>
      <Button aria-label={`Remove ${value.name}`} onClick={() => setOpen(true)} size="sm" variant="link">
        Remove
      </Button>
      <AlertDialogPopup className={TOKENS}>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {value.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {last
              ? "It's your only passkey, and two-step sign-in is off: after this, your password alone signs you in."
              : "You won't be able to sign in with it. Your other ways in stay as they are."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className={ACTIONS}>
          <AlertDialogClose render={<Button variant="ghost" />}>Keep it</AlertDialogClose>
          <AlertDialogClose onClick={onRemove} render={<Button variant="destructive" />}>
            Remove
          </AlertDialogClose>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  )
}

function TwoStepContent({
  onDone,
  onCodesSaved,
  onVerifyCode,
}: {
  onDone: () => void
  onCodesSaved: () => void
  onVerifyCode?: (code: string) => Promise<boolean> | boolean
}) {
  const id = React.useId()
  const [step, setStep] = React.useState<"scan" | "codes">("scan")
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [checking, setChecking] = React.useState(false)
  const codeRef = React.useRef("")
  const fieldRef = React.useRef<HTMLDivElement>(null)

  const verify = async () => {
    const value = codeRef.current
    if (checking) return
    if (value.length < 6) {
      setError("Enter all six digits.")
      return
    }
    setChecking(true)
    setError(null)
    let ok: boolean
    try {
      ok = onVerifyCode
        ? await onVerifyCode(value)
        : await new Promise<boolean>((resolve) => window.setTimeout(() => resolve(value !== "000000"), 700))
    } catch {
      setError("Couldn’t check that code. Try again.")
      return
    } finally {
      setChecking(false)
    }
    if (!ok) {
      setError("That code doesn't match. Codes change every 30 seconds, so try the one showing now.")
      setCode("")
      codeRef.current = ""
      window.requestAnimationFrame(() => fieldRef.current?.querySelector("input")?.focus())
      return
    }
    setStep("codes")
    onDone()
  }

  if (step === "codes") {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Two-step sign-in is on</DialogTitle>
          <DialogDescription>Save these recovery codes somewhere apart from your phone. Each signs you in once.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <RecoveryCodes onSaved={onCodesSaved} />
        </DialogBody>
        <DialogFooter className={ACTIONS}>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </>
    )
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void verify()
      }}
    >
      <DialogHeader>
        <DialogTitle>Set up two-step sign-in</DialogTitle>
        <DialogDescription>Use an authenticator app such as 1Password, Authy, or Google Authenticator.</DialogDescription>
      </DialogHeader>
      <DialogBody className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-5 sm:flex-row">
          <QrPattern className="size-36 shrink-0 max-sm:self-center" seed={SETUP_KEY} />
          <div className="flex flex-col gap-3">
            <p className="text-sm leading-[22px]">Scan this code with the app.</p>
            <div className="flex flex-col gap-1">
              <p className={SECONDARY}>Can&apos;t scan it? Enter this key instead:</p>
              <code className="font-mono text-[13px] leading-5 tracking-wide select-all">{SETUP_KEY}</code>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm leading-[22px]" htmlFor={`${id}-code`}>
            Then enter the six-digit code it shows.
          </label>
          <div ref={fieldRef}>
            <OTPField
              aria-describedby={error ? `${id}-error` : undefined}
              aria-invalid={error ? true : undefined}
              autoSubmit
              disabled={checking}
              id={`${id}-code`}
              length={6}
              onValueChange={(nextValue) => {
                codeRef.current = nextValue
                setCode(nextValue)
                if (error) setError(null)
              }}
              value={code}
            />
          </div>
          <p
            aria-live="polite"
            className={cn(
              "min-h-5 text-[13px] leading-5",
              error ? "text-[var(--hui-color-foreground-danger-primary)]" : "text-[var(--hui-color-foreground-base-secondary)]",
            )}
            id={`${id}-error`}
          >
            {error ?? ""}
          </p>
        </div>
      </DialogBody>
      <DialogFooter className={ACTIONS}>
        <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
        <Button aria-busy={checking || undefined} disabled={checking} type="submit">
          {checking && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
          {checking ? "Checking" : "Turn on"}
        </Button>
      </DialogFooter>
    </form>
  )
}

function RecoveryCodes({ codes = RECOVERY_CODES, onSaved }: { codes?: string[]; onSaved: () => void }) {
  const [saved, setSaved] = React.useState<"copied" | "downloaded" | null>(null)
  const text = codes.join("\n")
  return (
    <div className="flex flex-col gap-4">
      <ol
        aria-label="Recovery codes"
        className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-[12px] bg-[var(--wash)] px-5 py-4"
      >
        {codes.map((code) => (
          <li className="font-mono text-[13px] leading-6 tabular-nums" key={code}>
            {code}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          onClick={() => {
            const url = URL.createObjectURL(new Blob([`Recto recovery codes\n\n${text}\n`], { type: "text/plain" }))
            const link = document.createElement("a")
            link.href = url
            link.download = "recto-recovery-codes.txt"
            link.click()
            window.setTimeout(() => URL.revokeObjectURL(url), 1000)
            setSaved("downloaded")
            onSaved()
          }}
          size="sm"
          variant="outline"
        >
          <Download aria-hidden="true" />
          Download
        </Button>
        <Button
          onClick={() => {
            void navigator.clipboard?.writeText(text).then(
              () => {
                setSaved("copied")
                onSaved()
              },
              () => undefined,
            )
          }}
          size="sm"
          variant="outline"
        >
          {saved === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {saved === "copied" ? "Copied" : "Copy"}
        </Button>
        <span aria-live="polite" className={SECONDARY}>
          {saved === "copied" ? "Copied. Paste them into your password manager." : saved === "downloaded" ? "Saved as recto-recovery-codes.txt" : ""}
        </span>
      </div>
    </div>
  )
}

function qrCells(seed: string, size: number) {
  const cells: [number, number][] = []
  let hash = 2166136261
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      hash ^= hash << 13
      hash ^= hash >>> 17
      hash ^= hash << 5
      if (inFinder(x, y)) continue
      if ((hash >>> 0) / 4294967296 > 0.52) cells.push([x, y])
    }
  }
  return cells
}

/** A QR stand-in: a deterministic grid of cells with the three corner markers. */
function QrPattern({ seed, className }: { seed: string; className?: string }) {
  const size = 25
  const cells = React.useMemo(() => qrCells(seed, size), [seed])
  const finders = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]
  return (
    <svg
      aria-label="Setup code for your authenticator app"
      className={cn("rounded-[10px] bg-white p-2.5 text-black outline-[0.5px] outline-[var(--rule)]", className)}
      role="img"
      shapeRendering="crispEdges"
      viewBox={`0 0 ${size} ${size}`}
    >
      {cells.map(([x, y]) => (
        <rect fill="currentColor" height="1" key={`${x}-${y}`} width="1" x={x} y={y} />
      ))}
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect fill="none" height="6" stroke="currentColor" width="6" x={x + 0.5} y={y + 0.5} />
          <rect fill="currentColor" height="3" width="3" x={x + 2} y={y + 2} />
        </g>
      ))}
    </svg>
  )
}

/** An irreversible step: plain words in the row, the consequences and a typed word in the dialog. */
function DangerRow({
  title,
  description,
  consequences,
  action,
  confirmWord,
  done,
  onConfirm,
}: {
  title: string
  description: string
  consequences: string[]
  action: string
  confirmWord: string
  done: boolean
  onConfirm: () => Promise<void>
}) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const [typed, setTyped] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const matches = typed.trim().toLowerCase() === confirmWord

  return (
    <Row
      control={
        done ? (
          <span className={cn(SECONDARY, "inline-flex items-center gap-1.5")}>
            <Check aria-hidden="true" className="size-3.5" />
            Done
          </span>
        ) : (
          <AlertDialog
            onOpenChange={(nextOpen) => {
              if (busy) return
              setOpen(nextOpen)
              if (nextOpen) {
                setFailed(false)
                setTyped("")
                setBusy(false)
              }
            }}
            open={open}
          >
            <Button
              className="text-[var(--hui-color-foreground-danger-primary)]"
              onClick={() => { setTyped(""); setFailed(false); setOpen(true) }}
              size="sm"
              variant="outline"
            >
              {action}
            </Button>
            <AlertDialogPopup className={cn(TOKENS, "w-[440px] [--hui-density-control-height:40px]")}>
              <form
                onSubmit={async (event) => {
                  event.preventDefault()
                  if (!matches || busy) return
                  setBusy(true)
                  setFailed(false)
                  try {
                    await onConfirm()
                    setOpen(false)
                  } catch {
                    setFailed(true)
                  } finally {
                    setBusy(false)
                  }
                }}
              >
                <AlertDialogHeader>
                  <AlertDialogTitle>{title}?</AlertDialogTitle>
                  <AlertDialogDescription>Read what happens first.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogBody className="flex flex-col gap-4">
                  <ul className="flex flex-col gap-2 rounded-[12px] bg-[var(--wash)] px-3.5 py-3">
                    {consequences.map((line) => (
                      <li className="flex gap-2.5 text-[13px] leading-5" key={line}>
                        <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--hui-color-foreground-danger-primary)]" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col gap-2">
                    <label className="text-[13px] leading-5 font-medium" htmlFor={`${id}-confirm`}>
                      Type <span className="font-mono">{confirmWord}</span> to confirm
                    </label>
                    <Input
                      autoComplete="off"
                      autoFocus
                      disabled={busy}
                      id={`${id}-confirm`}
                      onChange={(event) => setTyped(event.target.value)}
                      placeholder={confirmWord}
                      spellCheck={false}
                      value={typed}
                    />
                  </div>
                  {failed && <p role="alert" className="text-sm text-[var(--hui-color-foreground-danger-primary)]">Couldn’t complete this request. Try again.</p>}
                </AlertDialogBody>
                <AlertDialogFooter className={ACTIONS}>
                  <AlertDialogClose render={<Button disabled={busy} variant="ghost" />}>Cancel</AlertDialogClose>
                  <Button aria-busy={busy || undefined} disabled={!matches || busy} type="submit" variant="destructive">
                    {busy && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
                    {action}
                  </Button>
                </AlertDialogFooter>
              </form>
            </AlertDialogPopup>
          </AlertDialog>
        )
      }
      description={description}
      label={title}
    />
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const headingId = React.useId()
  return (
    <section aria-labelledby={headingId} className="flex flex-col">
      <h3 className="pb-3 text-[15px] leading-6 font-medium tracking-[-0.01em]" data-slot="section-heading" id={headingId}>
        {title}
      </h3>
      <div className="border-t-[0.5px] border-[var(--rule)] [&>*+*]:border-t-[0.5px] [&>*+*]:border-[var(--rule)]">
        {children}
      </div>
    </section>
  )
}

/** One setting: what it is on the left, its control on the right. */
function Row({
  label,
  description,
  control,
  labelId,
  inline = false,
  children,
}: {
  label: string
  description?: React.ReactNode
  control: React.ReactNode
  labelId?: string
  inline?: boolean
  children?: React.ReactNode
}) {
  return (
    <div className="relative py-5">
      <div className={cn("flex items-center justify-between gap-x-8 gap-y-3", inline ? "max-sm:items-start" : "flex-wrap")}>
        <div className={cn("flex flex-1 flex-col gap-0.5", inline ? "min-w-0" : "min-w-[min(100%,15rem)]")}>
          <span className="flex items-center gap-2 text-sm leading-5 font-medium tracking-[-0.006em]" id={labelId}>
            {label}
          </span>
          {description && <p className={cn("max-w-[46ch] text-pretty", SECONDARY)}>{description}</p>}
        </div>
        <div className={cn("flex min-w-0 shrink-0 items-center", !inline && "max-sm:w-full", inline && "max-sm:pt-0.5")}>
          {control}
        </div>
      </div>
      {children}
    </div>
  )
}

export type { SettingsSecurityProps, Passkey, Session }
